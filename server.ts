import express, { type NextFunction, type Request as ExpressRequest, type Response as ExpressResponse } from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  ActivityHandling,
  EndSensitivity,
  LiveServerMessage,
  Modality,
  StartSensitivity,
} from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';
import {
  activeCalls,
  buildAgronomistVoiceInstruction,
  getGeminiClient,
  handleApiRequest,
} from './server/apiApp.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const apiRouter = express.Router();
apiRouter.use(express.json({ limit: '16mb' }));
apiRouter.use((err: unknown, _req: ExpressRequest, res: ExpressResponse, next: NextFunction) => {
  if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }
  next(err);
});
apiRouter.all('*', async (req: ExpressRequest, res: ExpressResponse) => {
  const query: Record<string, string | undefined> = {};
  for (const [key, val] of Object.entries(req.query)) {
    if (typeof val === 'string') query[key] = val;
    else if (Array.isArray(val) && typeof val[0] === 'string') query[key] = val[0];
  }
  const headers: Record<string, string | undefined> = {};
  for (const [key, val] of Object.entries(req.headers)) {
    if (typeof val === 'string') headers[key.toLowerCase()] = val;
    else if (Array.isArray(val) && typeof val[0] === 'string') headers[key.toLowerCase()] = val[0];
  }
  const output = await handleApiRequest({
    method: req.method,
    path: req.path,
    query,
    headers,
    body: req.body,
    isServerless: false,
  });
  res.setHeader('Cache-Control', 'no-store');
  res.status(output.status).json(output.body);
});
app.use('/api', apiRouter);

async function startServer() {
  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    try {
      const reqUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      if (reqUrl.pathname === '/api/live-agronomist') {
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit('connection', ws, request, reqUrl);
        });
      } else {
        socket.destroy();
      }
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs: WebSocket, _request: http.IncomingMessage, reqUrl: URL) => {
    const callId = reqUrl.searchParams.get('callId') || '';
    const savedSession = callId ? activeCalls.get(callId) : undefined;
    const langParam = reqUrl.searchParams.get('lang') || savedSession?.language || 'en';
    const language: 'en' | 'ur' = langParam === 'ur' ? 'ur' : 'en';
    const cropFocus = reqUrl.searchParams.get('crop') || savedSession?.cropFocus || 'General Agronomy';

    const ai = getGeminiClient('v1beta');
    if (!ai) {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(
          JSON.stringify({
            type: 'error',
            message: 'GEMINI_API_KEY is not configured on the server.',
          })
        );
        clientWs.close(1011, 'AI not configured');
      }
      return;
    }

    let liveSession: Awaited<ReturnType<typeof ai.live.connect>> | null = null;
    let isClosed = false;
    let readySent = false;
    let readyFallbackTimer: NodeJS.Timeout | null = null;
    let pingTimer: NodeJS.Timeout | null = null;

    const sendToClient = (payload: Record<string, unknown>) => {
      if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
        try {
          clientWs.send(JSON.stringify(payload));
        } catch {
          // ignore send errors on closing socket
        }
      }
    };

    const cleanup = () => {
      if (isClosed) return;
      isClosed = true;
      if (readyFallbackTimer) {
        clearTimeout(readyFallbackTimer);
        readyFallbackTimer = null;
      }
      if (pingTimer) {
        clearInterval(pingTimer);
        pingTimer = null;
      }
      if (callId) activeCalls.delete(callId);
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // ignore close errors
        }
        liveSession = null;
      }
    };

    const sendReadyOnce = () => {
      if (!readySent && !isClosed && clientWs.readyState === WebSocket.OPEN) {
        readySent = true;
        if (readyFallbackTimer) {
          clearTimeout(readyFallbackTimer);
          readyFallbackTimer = null;
        }
        sendToClient({ type: 'ready', callId, language, cropFocus });
      }
    };

    pingTimer = setInterval(() => {
      if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
        try {
          clientWs.ping();
        } catch {
          // ignore ping errors
        }
      }
    }, 25000);

    clientWs.on('message', (raw) => {
      if (!liveSession || isClosed) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          data?: string;
          text?: string;
        };
        if (msg.type === 'audio' && msg.data) {
          liveSession.sendRealtimeInput({
            audio: { data: msg.data, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (msg.type === 'audioStreamEnd') {
          liveSession.sendRealtimeInput({
            audioStreamEnd: true,
          });
        } else if (msg.type === 'text' && msg.text && msg.text.trim()) {
          liveSession.sendRealtimeInput({
            text: msg.text.trim(),
          });
        } else if (msg.type === 'end') {
          cleanup();
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close(1000, 'Call ended by user');
          }
        }
      } catch {
        // ignore malformed frames
      }
    });

    clientWs.on('close', cleanup);
    clientWs.on('error', cleanup);

    try {
      liveSession = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          realtimeInputConfig: {
            automaticActivityDetection: {
              disabled: false,
              startOfSpeechSensitivity: StartSensitivity.START_SENSITIVITY_LOW,
              endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_HIGH,
              prefixPaddingMs: 250,
              silenceDurationMs: 450,
            },
            activityHandling: ActivityHandling.START_OF_ACTIVITY_INTERRUPTS,
          },
          systemInstruction: buildAgronomistVoiceInstruction(language, cropFocus),
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (isClosed || clientWs.readyState !== WebSocket.OPEN) return;

            if (message.setupComplete) {
              sendReadyOnce();
            }

            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendToClient({
                type: 'inputTranscript',
                text: content.inputTranscription.text,
              });
            }
            if (content?.outputTranscription?.text) {
              sendToClient({
                type: 'outputTranscript',
                text: content.outputTranscription.text,
              });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendToClient({
                  type: 'audio',
                  data: part.inlineData.data,
                });
              }
            }
            if (content?.interrupted) {
              sendToClient({ type: 'interrupted' });
            }
            if (content?.turnComplete) {
              sendToClient({ type: 'turnComplete' });
            }
          },
          onerror: (err: unknown) => {
            const rawMsg =
              err && typeof err === 'object' && 'message' in err
                ? String((err as { message: unknown }).message)
                : 'Live Agronomist session encountered an error.';
            const friendlyMsg =
              /PERMISSION_DENIED|API_KEY_INVALID|403/i.test(rawMsg)
                ? 'Live AI voice service rejected the API key. Please check GEMINI_API_KEY in Settings > Secrets.'
                : rawMsg;
            sendToClient({ type: 'error', message: friendlyMsg });
            cleanup();
          },
          onclose: () => {
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              sendToClient({ type: 'closed' });
              try {
                clientWs.close();
              } catch {
                // ignore
              }
            }
            cleanup();
          },
        },
      });
      readyFallbackTimer = setTimeout(() => {
        sendReadyOnce();
      }, 1500);
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : 'Unable to connect to Gemini Live Agronomist.';
      const msg =
        /PERMISSION_DENIED|API_KEY_INVALID|403/i.test(rawMsg)
          ? 'Live AI voice service rejected the API key. Please check GEMINI_API_KEY in Settings > Secrets.'
          : rawMsg;
      sendToClient({ type: 'error', message: msg });
      if (clientWs.readyState === WebSocket.OPEN) {
        try {
          clientWs.close(1011, 'Live session failed');
        } catch {
          // ignore
        }
      }
      cleanup();
      return;
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ZARAA server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();

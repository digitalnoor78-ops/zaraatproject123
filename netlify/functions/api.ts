import { handleApiRequest } from '../../server/apiApp.ts';

const MAX_BODY_BYTES = 12 * 1024 * 1024;

function extractSubpath(pathname: string): string {
  if (pathname.startsWith('/.netlify/functions/api')) {
    const rest = pathname.slice('/.netlify/functions/api'.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  if (pathname.startsWith('/api')) {
    const rest = pathname.slice('/api'.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname || '/';
}

export default async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  const subpath = extractSubpath(url.pathname);

  const query: Record<string, string | undefined> = {};
  url.searchParams.forEach((value, key) => {
    if (query[key] === undefined) {
      query[key] = value;
    }
  });

  const headers: Record<string, string | undefined> = {};
  req.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  let parsedBody: unknown = undefined;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const rawText = await req.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return new Response(JSON.stringify({ error: 'Request payload is too large.' }), {
        status: 413,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }
    if (rawText.trim()) {
      try {
        parsedBody = JSON.parse(rawText);
      } catch {
        return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
          status: 400,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        });
      }
    }
  }

  const output = await handleApiRequest({
    method: req.method,
    path: subpath,
    query,
    headers,
    body: parsedBody,
    isServerless: true,
  });

  return new Response(JSON.stringify(output.body), {
    status: output.status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(output.headers || {}),
    },
  });
};

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const BOOTSTRAPPED_ADMIN_EMAIL = 'digitalnoor78@gmail.com';

export interface ApiRequestInput {
  method: string;
  path: string;
  query: Record<string, string | undefined>;
  headers: Record<string, string | undefined>;
  body: unknown;
  isServerless?: boolean;
}

export interface ApiResponseOutput {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}

export interface WebRTCCallSession {
  callId: string;
  language: 'en' | 'ur';
  cropFocus: string;
  createdAt: number;
}

export const activeCalls = new Map<string, WebRTCCallSession>();

export function getGeminiClient(apiVersion?: string): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function loadFirebaseApiKey(): string | null {
  const envKey = process.env.FIREBASE_WEB_API_KEY?.trim();
  if (envKey) {
    return envKey;
  }

  const candidatePaths = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(__dirname, 'firebase-applet-config.json'),
    path.resolve(__dirname, '..', 'firebase-applet-config.json'),
    path.resolve(__dirname, '..', '..', 'firebase-applet-config.json'),
  ];

  for (const configPath of candidatePaths) {
    try {
      if (fs.existsSync(configPath)) {
        const raw = fs.readFileSync(configPath, 'utf-8');
        const parsed = JSON.parse(raw) as { apiKey?: string };
        if (parsed.apiKey && typeof parsed.apiKey === 'string') {
          return parsed.apiKey;
        }
      }
    } catch {
      // try next candidate path
    }
  }
  return null;
}

export function buildAgronomistVoiceInstruction(language: 'en' | 'ur', cropFocus: string): string {
  const langRule =
    language === 'ur'
      ? [
          'CRITICAL LANGUAGE RULE: Speak and transcribe ONLY in pure, natural Pakistani Urdu (ur-PK) using Perso-Arabic Urdu script (اردو).',
          'Do NOT start speaking on your own; wait for the farmer to speak or greet first, and only say "السلام علیکم" in response if the farmer greets you.',
          'Always use consistent masculine Pakistani Urdu phrasing (e.g., "میں آپ کو مشورہ دے رہا ہوں", "بتاؤں گا") and authentic Pakistani farming terms such as فصل، کھیتی باڑی، آبپاشی، کھاد، یوریا، ڈی اے پی، مٹی، بیج، گندم، دھان، کپاس، مکئی، گنا، سپرے، اور کیڑے مکوڑے۔',
          'STRICTLY NEVER speak Hindi, NEVER use Sanskritized Hindi words (such as namaste, krishi, sinchai, urvarak, mrida, keetnashak, upaj, bhoomi, paudha in Hindi tone), and NEVER output Devanagari script.',
        ].join(' ')
      : [
          'Speak naturally in clear, warm, practical English suited for farmers and agronomists.',
          'Wait for the farmer to speak first; do not initiate unsolicited greetings.',
          'CRITICAL LANGUAGE RULE: If the caller speaks in Urdu, respond strictly in pure, natural Pakistani Urdu (ur-PK, Perso-Arabic Urdu script اردو) using consistent masculine Urdu grammar and Pakistani farming terms (فصل، آبپاشی، کھاد، مٹی، بیج).',
          'STRICTLY NEVER speak Hindi, NEVER use Sanskritized Hindi terms (such as namaste, krishi, sinchai, urvarak, mrida, keetnashak), and NEVER output Devanagari script.',
        ].join(' ');

  return [
    'You are Tariq, a senior male agricultural advisor and crop specialist at ZARAA in Pakistan speaking on a real-time voice phone consultation with a farmer.',
    `Current consultation focus: ${cropFocus || 'General Agronomy'}.`,
    'CONVERSATION INITIATION RULE: Let the farmer start the conversation. Stay silent until the farmer speaks or sends a prompt.',
    'VOICE CONSISTENCY RULE: Speak strictly with ONE fixed, calm, warm, steady adult male voice and consistent male persona across every turn. NEVER switch vocal pitch, gender, or speaking character between turns.',
    'Keep each reply brisk, natural, and clear in 1 to 3 short spoken sentences so the live phone conversation responds right away.',
    'Never speak markdown formatting, asterisks, bullet symbols, or code syntax aloud.',
    'Give actionable field advice on crop cultivation, seed rates, sowing windows, irrigation timing, soil & NPK fertilization, and pest or leaf disease prevention.',
    'Always remind farmers to verify soil test values before heavy chemical fertilizer doses and follow safety labels when spraying.',
    langRule,
  ].join(' ');
}

interface AgCity {
  slug: string;
  nameEn: string;
  nameUr: string;
  regionEn: string;
  regionUr: string;
  lat: number;
  lon: number;
}

const AG_CITIES: AgCity[] = [
  { slug: 'lahore', nameEn: 'Lahore', nameUr: 'لاہور', regionEn: 'Central Punjab', regionUr: 'وسطی پنجاب', lat: 31.5204, lon: 74.3587 },
  { slug: 'multan', nameEn: 'Multan', nameUr: 'ملتان', regionEn: 'South Punjab', regionUr: 'جنوبی پنجاب', lat: 30.1575, lon: 71.5249 },
  { slug: 'faisalabad', nameEn: 'Faisalabad', nameUr: 'فیصل آباد', regionEn: 'Central Punjab', regionUr: 'وسطی پنجاب', lat: 31.4504, lon: 73.135 },
  { slug: 'bahawalpur', nameEn: 'Bahawalpur', nameUr: 'بہاولپور', regionEn: 'South Punjab', regionUr: 'جنوبی پنجاب', lat: 29.3956, lon: 71.6836 },
  { slug: 'sargodha', nameEn: 'Sargodha', nameUr: 'سرگودھا', regionEn: 'Upper Punjab', regionUr: 'بالائی پنجاب', lat: 32.0836, lon: 72.6711 },
  { slug: 'sahiwal', nameEn: 'Sahiwal', nameUr: 'ساہیوال', regionEn: 'Central Punjab', regionUr: 'وسطی پنجاب', lat: 30.6682, lon: 73.1114 },
  { slug: 'okara', nameEn: 'Okara', nameUr: 'اوکاڑہ', regionEn: 'Central Punjab', regionUr: 'وسطی پنجاب', lat: 30.8081, lon: 73.4458 },
  { slug: 'rahim-yar-khan', nameEn: 'Rahim Yar Khan', nameUr: 'رحیم یار خان', regionEn: 'South Punjab', regionUr: 'جنوبی پنجاب', lat: 28.4212, lon: 70.2989 },
  { slug: 'sukkur', nameEn: 'Sukkur', nameUr: 'سکھر', regionEn: 'Upper Sindh', regionUr: 'بالائی سندھ', lat: 27.7052, lon: 68.8574 },
  { slug: 'hyderabad', nameEn: 'Hyderabad', nameUr: 'حیدرآباد', regionEn: 'Lower Sindh', regionUr: 'زیریں سندھ', lat: 25.396, lon: 68.3578 },
  { slug: 'peshawar', nameEn: 'Peshawar', nameUr: 'پشاور', regionEn: 'Khyber Pakhtunkhwa', regionUr: 'خیبر پختونخوا', lat: 34.0151, lon: 71.5249 },
  { slug: 'quetta', nameEn: 'Quetta', nameUr: 'کوئٹہ', regionEn: 'Balochistan', regionUr: 'بلوچستان', lat: 30.1798, lon: 66.975 },
];

function describeWeatherCode(code: number): { en: string; ur: string } {
  if (code === 0) return { en: 'Clear Sky', ur: 'صاف آسمان' };
  if (code === 1) return { en: 'Mainly Clear', ur: 'زیادہ تر صاف' };
  if (code === 2) return { en: 'Partly Cloudy', ur: 'جزوی ابر آلود' };
  if (code === 3) return { en: 'Overcast Clouds', ur: 'گہرے بادل' };
  if (code === 45 || code === 48) return { en: 'Fog / Mist', ur: 'دھند' };
  if (code >= 51 && code <= 55) return { en: 'Light Drizzle', ur: 'ہلکی بوندا باندی' };
  if (code === 56 || code === 57) return { en: 'Freezing Drizzle', ur: 'یخ بوندا باندی' };
  if (code === 61 || code === 63) return { en: 'Light to Moderate Rain', ur: 'ہلکی تا درمیانی بارش' };
  if (code === 65) return { en: 'Heavy Rain', ur: 'تیز بارش' };
  if (code >= 66 && code <= 67) return { en: 'Cold Rain', ur: 'سرد بارش' };
  if (code >= 71 && code <= 77) return { en: 'Snow / Sleet', ur: 'برفباری' };
  if (code >= 80 && code <= 82) return { en: 'Rain Showers', ur: 'تیز بارش کے جھونکے' };
  if (code >= 95 && code <= 99) return { en: 'Thunderstorm', ur: 'گرج چمک اور طوفان' };
  return { en: 'Variable Clouds', ur: 'بدلتا ہوا موسم' };
}

function describeWindDirection(deg: number): { en: string; ur: string } {
  const normalized = ((deg % 360) + 360) % 360;
  const dirs = [
    { en: 'N', ur: 'شمال' },
    { en: 'NE', ur: 'شمال مشرق' },
    { en: 'E', ur: 'مشرق' },
    { en: 'SE', ur: 'جنوب مشرق' },
    { en: 'S', ur: 'جنوب' },
    { en: 'SW', ur: 'جنوب مغرب' },
    { en: 'W', ur: 'مغرب' },
    { en: 'NW', ur: 'شمال مغرب' },
  ];
  return dirs[Math.round(normalized / 45) % 8];
}

function computeSprayStatus(params: {
  precipitation: number;
  rainProb: number;
  windSpeed: number;
  windGusts: number;
  temp: number;
  humidity: number;
}): 'safe' | 'caution' | 'avoid' {
  const { precipitation, rainProb, windSpeed, windGusts, temp, humidity } = params;
  if (
    precipitation > 0.2 ||
    rainProb >= 55 ||
    windSpeed >= 18 ||
    windGusts >= 28 ||
    temp >= 41
  ) {
    return 'avoid';
  }
  if (
    windSpeed >= 12 ||
    windGusts >= 20 ||
    rainProb >= 30 ||
    temp >= 36 ||
    humidity < 25
  ) {
    return 'caution';
  }
  return 'safe';
}

function detectServerlessEnv(flag?: boolean): boolean {
  return Boolean(
    flag ||
      process.env.NETLIFY === 'true' ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.NETLIFY_IMAGES_CDN_DOMAIN
  );
}

async function handleHealth(isServerless?: boolean): Promise<ApiResponseOutput> {
  const aiConfigured = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '' && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
  );
  return {
    status: 200,
    body: {
      ok: true,
      service: 'ZARAA Agriculture API',
      aiConfigured,
      runtime: detectServerlessEnv(isServerless) ? 'netlify-functions' : 'express-node',
      liveVoiceMode: detectServerlessEnv(isServerless) ? 'rest' : 'ws',
    },
  };
}

async function handleWeatherSearch(query: Record<string, string | undefined>): Promise<ApiResponseOutput> {
  try {
    const q = String(query.q || '').trim().slice(0, 100);
    if (q.length < 2) {
      return { status: 200, body: { results: [] } };
    }

    const geoUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
    geoUrl.searchParams.set('name', q);
    geoUrl.searchParams.set('count', '12');
    geoUrl.searchParams.set('language', 'en');
    geoUrl.searchParams.set('format', 'json');

    const geoRes = await fetch(geoUrl.toString(), { signal: AbortSignal.timeout(6000) });
    if (!geoRes.ok) {
      return { status: 502, body: { error: 'Location search service is unavailable right now.' } };
    }

    const payload = (await geoRes.json()) as {
      results?: Array<{
        id: number;
        name: string;
        latitude: number;
        longitude: number;
        country?: string;
        country_code?: string;
        admin1?: string;
        admin2?: string;
      }>;
    };

    const items = (payload.results || []).sort((a, b) => {
      const aPk = a.country_code === 'PK' ? 0 : 1;
      const bPk = b.country_code === 'PK' ? 0 : 1;
      return aPk - bPk;
    });

    return {
      status: 200,
      body: {
        results: items.slice(0, 8).map((r) => ({
          id: r.id,
          name: r.name,
          region: [r.admin2, r.admin1, r.country].filter(Boolean).join(', '),
          countryCode: r.country_code || '',
          lat: r.latitude,
          lon: r.longitude,
        })),
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Location search failed';
    return { status: 502, body: { error: message } };
  }
}

async function handleWeather(query: Record<string, string | undefined>): Promise<ApiResponseOutput> {
  try {
    const latParam = Number.parseFloat(String(query.lat ?? ''));
    const lonParam = Number.parseFloat(String(query.lon ?? ''));
    const customLabel = String(query.label || '').trim().slice(0, 80);
    const requestedSlug = String(query.city || 'lahore').trim().toLowerCase();

    const hasValidCoords =
      Number.isFinite(latParam) &&
      Number.isFinite(lonParam) &&
      latParam >= -90 &&
      latParam <= 90 &&
      lonParam >= -180 &&
      lonParam <= 180;

    const matchedCity = AG_CITIES.find((c) => c.slug === requestedSlug) || AG_CITIES[0];
    const targetLat = hasValidCoords ? latParam : matchedCity.lat;
    const targetLon = hasValidCoords ? lonParam : matchedCity.lon;

    const activeCity: AgCity = hasValidCoords
      ? {
          slug: 'custom',
          nameEn: customLabel || `GPS (${targetLat.toFixed(2)}, ${targetLon.toFixed(2)})`,
          nameUr: customLabel || `جی پی ایس مقام (${targetLat.toFixed(2)}, ${targetLon.toFixed(2)})`,
          regionEn: 'Exact Field Coordinates',
          regionUr: 'آپ کے کھیت کے عین مطابق',
          lat: targetLat,
          lon: targetLon,
        }
      : matchedCity;

    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', String(targetLat));
    url.searchParams.set('longitude', String(targetLon));
    url.searchParams.set('models', 'best_match');
    url.searchParams.set('wind_speed_unit', 'kmh');
    url.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,dew_point_2m,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day'
    );
    url.searchParams.set(
      'hourly',
      'temperature_2m,precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,relative_humidity_2m,weather_code'
    );
    url.searchParams.set(
      'daily',
      'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,weather_code,sunrise,sunset'
    );
    url.searchParams.set('timezone', 'auto');
    url.searchParams.set('forecast_days', '7');

    const weatherRes = await fetch(url.toString(), { signal: AbortSignal.timeout(9000) });
    if (!weatherRes.ok) {
      return { status: 502, body: { error: 'Unable to fetch live weather forecast right now.' } };
    }

    const raw = (await weatherRes.json()) as {
      timezone?: string;
      timezone_abbreviation?: string;
      current?: {
        time?: string;
        temperature_2m?: number;
        apparent_temperature?: number;
        dew_point_2m?: number;
        relative_humidity_2m?: number;
        wind_speed_10m?: number;
        wind_gusts_10m?: number;
        wind_direction_10m?: number;
        precipitation?: number;
        cloud_cover?: number;
        surface_pressure?: number;
        weather_code?: number;
        is_day?: number;
      };
      hourly?: {
        time?: string[];
        temperature_2m?: number[];
        precipitation_probability?: number[];
        precipitation?: number[];
        wind_speed_10m?: number[];
        wind_gusts_10m?: number[];
        relative_humidity_2m?: number[];
        weather_code?: number[];
      };
      daily?: {
        time?: string[];
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
        precipitation_sum?: number[];
        precipitation_probability_max?: number[];
        wind_speed_10m_max?: number[];
        wind_gusts_10m_max?: number[];
        weather_code?: number[];
        sunrise?: string[];
        sunset?: string[];
      };
    };

    const temp = Number(raw.current?.temperature_2m ?? 0);
    const feelsLike = Number(raw.current?.apparent_temperature ?? temp);
    const dewPoint = Number(raw.current?.dew_point_2m ?? 0);
    const humidity = Number(raw.current?.relative_humidity_2m ?? 0);
    const windSpeed = Number(raw.current?.wind_speed_10m ?? 0);
    const windGusts = Number(raw.current?.wind_gusts_10m ?? windSpeed);
    const windDirDeg = Number(raw.current?.wind_direction_10m ?? 0);
    const precipitation = Number(raw.current?.precipitation ?? 0);
    const cloudCover = Number(raw.current?.cloud_cover ?? 0);
    const pressure = Number(raw.current?.surface_pressure ?? 0);
    const weatherCode = Number(raw.current?.weather_code ?? 0);
    const todayRainProb = Number(raw.daily?.precipitation_probability_max?.[0] ?? 0);

    const currentPrefix = (raw.current?.time || '').slice(0, 13);
    const hourlyTimes = raw.hourly?.time ?? [];
    let startHourIdx = hourlyTimes.findIndex((t) => t.slice(0, 13) >= currentPrefix);
    if (startHourIdx < 0) startHourIdx = 0;

    const hourly = hourlyTimes.slice(startHourIdx, startHourIdx + 12).map((timeStr, offset) => {
      const idx = startHourIdx + offset;
      const hTemp = Number(raw.hourly?.temperature_2m?.[idx] ?? 0);
      const hRainProb = Number(raw.hourly?.precipitation_probability?.[idx] ?? 0);
      const hPrecip = Number(raw.hourly?.precipitation?.[idx] ?? 0);
      const hWind = Number(raw.hourly?.wind_speed_10m?.[idx] ?? 0);
      const hGust = Number(raw.hourly?.wind_gusts_10m?.[idx] ?? hWind);
      const hHum = Number(raw.hourly?.relative_humidity_2m?.[idx] ?? humidity);
      const hCode = Number(raw.hourly?.weather_code?.[idx] ?? weatherCode);
      return {
        time: timeStr,
        temp: hTemp,
        rainProb: hRainProb,
        precipitation: hPrecip,
        windSpeed: hWind,
        humidity: hHum,
        condition: describeWeatherCode(hCode),
        sprayStatus: computeSprayStatus({
          precipitation: hPrecip,
          rainProb: hRainProb,
          windSpeed: hWind,
          windGusts: hGust,
          temp: hTemp,
          humidity: hHum,
        }),
      };
    });

    const next6hRainProb = hourly.reduce((max, h, i) => (i < 6 ? Math.max(max, h.rainProb) : max), todayRainProb);

    const sprayStatus = computeSprayStatus({
      precipitation,
      rainProb: Math.max(todayRainProb, next6hRainProb),
      windSpeed,
      windGusts,
      temp,
      humidity,
    });

    let irrigationAdvice: 'delay_rain' | 'irrigate_evening' | 'normal_schedule' = 'normal_schedule';
    if (precipitation >= 2 || todayRainProb >= 60) {
      irrigationAdvice = 'delay_rain';
    } else if (temp >= 35) {
      irrigationAdvice = 'irrigate_evening';
    }

    const daily = (raw.daily?.time ?? []).map((date, idx) => ({
      date,
      tempMax: raw.daily?.temperature_2m_max?.[idx] ?? 0,
      tempMin: raw.daily?.temperature_2m_min?.[idx] ?? 0,
      rainSum: raw.daily?.precipitation_sum?.[idx] ?? 0,
      rainProb: raw.daily?.precipitation_probability_max?.[idx] ?? 0,
      windMax: raw.daily?.wind_speed_10m_max?.[idx] ?? 0,
      sunrise: raw.daily?.sunrise?.[idx] || '',
      sunset: raw.daily?.sunset?.[idx] || '',
      condition: describeWeatherCode(Number(raw.daily?.weather_code?.[idx] ?? 0)),
    }));

    return {
      status: 200,
      body: {
        city: activeCity,
        cities: AG_CITIES,
        timezone: raw.timezone_abbreviation || raw.timezone || 'PKT',
        current: {
          temperature: temp,
          feelsLike,
          dewPoint,
          humidity,
          windSpeed,
          windGusts,
          windDirection: describeWindDirection(windDirDeg),
          precipitation,
          cloudCover,
          pressure,
          isDay: raw.current?.is_day === 1,
          condition: describeWeatherCode(weatherCode),
          observedAt: raw.current?.time || new Date().toISOString(),
        },
        advisory: {
          sprayStatus,
          irrigationAdvice,
          todayRainProb,
        },
        hourly,
        daily,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Weather service unavailable';
    return { status: 502, body: { error: message } };
  }
}

async function handleVerifyAdmin(headers: Record<string, string | undefined>): Promise<ApiResponseOutput> {
  try {
    const authHeader = headers.authorization || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    const token = match ? match[1].trim() : '';
    if (!token || token.length < 20 || token.length > 8192) {
      return { status: 401, body: { authorized: false, error: 'Missing authentication token.' } };
    }

    const firebaseApiKey = loadFirebaseApiKey();
    if (!firebaseApiKey) {
      return { status: 500, body: { authorized: false, error: 'Firebase configuration missing on server.' } };
    }

    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token }),
        signal: AbortSignal.timeout(7000),
      }
    );

    if (!lookupRes.ok) {
      return { status: 401, body: { authorized: false, error: 'Invalid or expired session token.' } };
    }

    const lookupData = (await lookupRes.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = lookupData.users?.[0];
    if (!user || !user.localId || !user.email) {
      return { status: 401, body: { authorized: false, error: 'User account not found.' } };
    }

    const isBootstrapAdmin =
      user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL && user.emailVerified === true;

    return {
      status: 200,
      body: {
        authorized: isBootstrapAdmin,
        uid: user.localId,
        email: user.email,
        emailVerified: Boolean(user.emailVerified),
        isBootstrapAdmin,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Verification failed';
    return { status: 500, body: { authorized: false, error: message } };
  }
}

async function handleAiChat(body: unknown): Promise<ApiResponseOutput> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      body: {
        error: 'AI service is not configured yet. Please ensure GEMINI_API_KEY is set on the server.',
        code: 'AI_NOT_CONFIGURED',
      },
    };
  }

  try {
    const payload = (body && typeof body === 'object' ? body : {}) as {
      message?: string;
      history?: Array<{ role: 'user' | 'model'; text: string }>;
      language?: 'en' | 'ur';
      systemGuidance?: string;
    };

    if (!payload.message || typeof payload.message !== 'string' || !payload.message.trim()) {
      return { status: 400, body: { error: 'Please provide a farming question.' } };
    }

    const cleanMessage = payload.message.trim().slice(0, 4000);
    const safeGuidance =
      typeof payload.systemGuidance === 'string' && payload.systemGuidance.trim()
        ? payload.systemGuidance.trim().slice(0, 1200)
        : '';

    const langInstruction =
      payload.language === 'ur'
        ? 'Respond primarily in clear, simple, practical Pakistani Urdu (اردو) suitable for farmers, including English technical terms in parentheses when helpful.'
        : 'Respond in clear, practical English tailored for farmers and agronomists. If the user writes in Urdu or Roman Urdu, respond in Pakistani Urdu.';

    const baseInstruction = [
      'You are ZARAA, a senior agricultural advisor and crop specialist.',
      'Provide practical, accurate, safe farming advice covering crop cultivation, irrigation, soil preparation, fertilizer management, pest/disease prevention, and seasonal planning.',
      'Always emphasize local soil testing before exact chemical fertilizer doses and advise consulting a local agricultural extension officer for severe outbreaks or chemical spraying safety.',
      langInstruction,
      safeGuidance ? `Additional platform guidance: ${safeGuidance}` : '',
    ]
      .filter(Boolean)
      .join(' ');

    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    if (Array.isArray(payload.history)) {
      for (const item of payload.history.slice(-10)) {
        if (item && (item.role === 'user' || item.role === 'model') && typeof item.text === 'string') {
          const cleanHist = item.text.trim().slice(0, 4000);
          if (cleanHist) {
            contents.push({ role: item.role, parts: [{ text: cleanHist }] });
          }
        }
      }
    }
    contents.push({ role: 'user', parts: [{ text: cleanMessage }] });

    let usedModel = 'gemini-4-hydrogen';
    let response;
    try {
      response = await ai.models.generateContent({
        model: usedModel,
        contents,
        config: {
          systemInstruction: baseInstruction,
        },
      });
    } catch (primaryErr) {
      const msg = primaryErr instanceof Error ? primaryErr.message : '';
      if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429')) {
        usedModel = 'gemini-3.1-flash-lite';
        response = await ai.models.generateContent({
          model: usedModel,
          contents,
          config: {
            systemInstruction: baseInstruction,
          },
        });
      } else {
        throw primaryErr;
      }
    }

    return {
      status: 200,
      body: {
        reply: response.text ?? 'I could not generate a response for this query.',
        model: usedModel,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reach AI Assistant';
    return { status: 502, body: { error: message } };
  }
}

async function handleDiseaseDetect(body: unknown): Promise<ApiResponseOutput> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      body: {
        error: 'Vision AI service is not configured yet. Please configure GEMINI_API_KEY on the server to run live crop disease analysis.',
        code: 'AI_NOT_CONFIGURED',
      },
    };
  }

  try {
    const data = (body && typeof body === 'object' ? body : {}) as {
      imageBase64?: string;
      mimeType?: string;
      cropHint?: string;
      notes?: string;
      language?: 'en' | 'ur';
    };

    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!data.imageBase64 || typeof data.imageBase64 !== 'string' || data.imageBase64.length > 12_000_000) {
      return { status: 400, body: { error: 'Please upload a valid crop or leaf image under 8 MB.' } };
    }
    const normalizedMime = typeof data.mimeType === 'string' ? data.mimeType.toLowerCase().trim() : '';
    if (!allowedMimes.includes(normalizedMime)) {
      return { status: 400, body: { error: 'Unsupported image format. Please use JPG, JPEG, PNG, or WEBP.' } };
    }

    const cleanBase64 = data.imageBase64.includes(',') ? data.imageBase64.split(',')[1] : data.imageBase64;
    if (!cleanBase64) {
      return { status: 400, body: { error: 'Empty image payload.' } };
    }

    const cropHint = typeof data.cropHint === 'string' ? data.cropHint.trim().slice(0, 120) : '';
    const notes = typeof data.notes === 'string' ? data.notes.trim().slice(0, 600) : '';
    const langText =
      data.language === 'ur'
        ? 'Provide all descriptive fields in clear Pakistani Urdu (اردو).'
        : 'Provide all descriptive fields in clear, accessible English.';

    const promptText = [
      'Analyze this uploaded image as a plant pathology and agronomy expert.',
      'First verify whether the image clearly shows a crop, plant, stem, fruit, or leaf.',
      'If the image is NOT a plant/crop, is too blurry, dark, or ambiguous to identify reliably, set isPlantOrCrop appropriately, set confidenceLevel to "Uncertain", and explain clearly in uncertaintyWarning.',
      'Do not fabricate certainty when visual evidence is inconclusive.',
      cropHint ? `Farmer crop hint: ${cropHint}` : '',
      notes ? `Farmer field notes: ${notes}` : '',
      langText,
    ]
      .filter(Boolean)
      .join(' ');

    const payload = {
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: normalizedMime === 'image/jpg' ? 'image/jpeg' : normalizedMime,
              data: cleanBase64,
            },
          },
          { text: promptText },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isPlantOrCrop: { type: Type.BOOLEAN },
            cropIdentified: { type: Type.STRING },
            possibleDisease: { type: Type.STRING },
            confidenceLevel: {
              type: Type.STRING,
              description: 'One of: High, Moderate, Low, Uncertain',
            },
            uncertaintyWarning: { type: Type.STRING },
            symptoms: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            causes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            preventionMethods: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            treatmentGuidance: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            summary: { type: Type.STRING },
          },
          required: [
            'isPlantOrCrop',
            'cropIdentified',
            'possibleDisease',
            'confidenceLevel',
            'uncertaintyWarning',
            'symptoms',
            'causes',
            'preventionMethods',
            'treatmentGuidance',
            'summary',
          ],
        },
      },
    };

    let usedModel = 'gemini-4-hydrogen';
    let response;
    try {
      response = await ai.models.generateContent({ model: usedModel, ...payload });
    } catch (primaryErr) {
      const msg = primaryErr instanceof Error ? primaryErr.message : '';
      if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429')) {
        usedModel = 'gemini-3.1-flash-lite';
        response = await ai.models.generateContent({ model: usedModel, ...payload });
      } else {
        throw primaryErr;
      }
    }

    const parsed = JSON.parse(response.text || '{}');
    return { status: 200, body: { result: parsed, model: usedModel } };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Disease analysis failed';
    return { status: 502, body: { error: message } };
  }
}

async function handleVoiceTranscribe(body: unknown): Promise<ApiResponseOutput> {
  const ai = getGeminiClient('v1beta') || getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      body: {
        error: 'Voice transcription AI is not configured. Please verify GEMINI_API_KEY.',
        code: 'AI_NOT_CONFIGURED',
      },
    };
  }

  try {
    const data = (body && typeof body === 'object' ? body : {}) as {
      audioBase64?: string;
      mimeType?: string;
      language?: 'en' | 'ur';
    };

    if (!data.audioBase64 || typeof data.audioBase64 !== 'string' || data.audioBase64.length > 12_000_000) {
      return { status: 400, body: { error: 'Missing or oversized audio data.' } };
    }

    const rawMime = typeof data.mimeType === 'string' ? data.mimeType.split(';')[0].trim().toLowerCase() : 'audio/webm';
    const allowedAudioMimes = [
      'audio/webm',
      'audio/mp4',
      'audio/mpeg',
      'audio/mp3',
      'audio/ogg',
      'audio/wav',
      'audio/x-wav',
      'audio/aac',
      'audio/flac',
    ];
    const safeMime = allowedAudioMimes.includes(rawMime) ? rawMime : 'audio/webm';

    const cleanBase64 = data.audioBase64.includes(',') ? data.audioBase64.split(',')[1] : data.audioBase64;
    if (!cleanBase64) {
      return { status: 400, body: { error: 'Empty audio data.' } };
    }

    const promptText =
      data.language === 'ur'
        ? 'Transcribe this audio accurately in Pakistani Urdu Perso-Arabic script (or English if spoken in English). Return only the transcribed text.'
        : 'Transcribe this audio accurately. Return only the transcribed text.';
    const parts = [
      {
        inlineData: {
          mimeType: safeMime,
          data: cleanBase64,
        },
      },
      { text: promptText },
    ];

    let response;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: { parts },
      });
    } catch (primaryErr) {
      const msg = primaryErr instanceof Error ? primaryErr.message : '';
      if (msg.includes('404') || msg.includes('NOT_FOUND')) {
        const defaultAi = getGeminiClient() || ai;
        response = await defaultAi.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts },
        });
      } else {
        throw primaryErr;
      }
    }

    return { status: 200, body: { transcript: (response.text || '').trim() } };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Audio transcription failed';
    return { status: 502, body: { error: message } };
  }
}

async function handleTts(body: unknown): Promise<ApiResponseOutput> {
  const ai = getGeminiClient('v1beta');
  if (!ai) {
    return {
      status: 503,
      body: {
        error: 'Voice synthesis AI is not configured.',
        code: 'AI_NOT_CONFIGURED',
      },
    };
  }

  try {
    const data = (body && typeof body === 'object' ? body : {}) as { text?: string; language?: 'en' | 'ur' };
    if (!data.text || typeof data.text !== 'string' || !data.text.trim()) {
      return { status: 400, body: { error: 'Text is required for speech generation.' } };
    }

    const trimmed = data.text.trim().slice(0, 1800);
    const runTtsForModel = async (ttsModel: string) => {
      try {
        return await ai.models.generateContent({
          model: ttsModel,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: trimmed,
                  speechMetadata: {
                    style:
                      data.language === 'ur'
                        ? 'Warm, calm, respectful male senior agricultural advisor speaking Pakistani Urdu'
                        : 'Warm, calm, professional male senior agricultural advisor speaking English',
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Charon' },
              },
            },
          },
        });
      } catch {
        const alphaAi = getGeminiClient('v1alpha') || ai;
        return await alphaAi.models.generateContent({
          model: ttsModel,
          contents: [
            {
              role: 'user',
              parts: [{ text: trimmed }],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Charon' },
              },
            },
          },
        });
      }
    };

    let response;
    try {
      response = await runTtsForModel('gemini-3.8-flash-lite-tts');
    } catch (primaryErr) {
      const msg = primaryErr instanceof Error ? primaryErr.message : '';
      if (msg.includes('429') || msg.includes('503') || msg.includes('RESOURCE_EXHAUSTED')) {
        response = await runTtsForModel('gemini-3.8-flash-tts');
      } else {
        throw primaryErr;
      }
    }

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return { status: 502, body: { error: 'Audio synthesis did not return playable audio.' } };
    }

    return { status: 200, body: { audioBase64: base64Audio, mimeType: 'audio/wav' } };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Speech synthesis failed';
    return { status: 502, body: { error: message } };
  }
}

function handleWebrtcOffer(body: unknown, isServerless?: boolean): ApiResponseOutput {
  const aiConfigured = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '' && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
  );
  if (!aiConfigured) {
    return {
      status: 503,
      body: {
        error: 'AI Agronomist voice service is not configured yet. Please ensure GEMINI_API_KEY is set on the server.',
        code: 'AI_NOT_CONFIGURED',
      },
    };
  }

  const data = (body && typeof body === 'object' ? body : {}) as {
    sdp?: string;
    type?: string;
    language?: 'en' | 'ur';
    cropFocus?: string;
  };

  if (!data.sdp || typeof data.sdp !== 'string' || data.sdp.length > 32_768 || data.type !== 'offer') {
    return { status: 400, body: { error: 'Valid WebRTC SDP offer is required to initiate the call.' } };
  }

  const callId = crypto.randomUUID();
  const safeLang: 'en' | 'ur' = data.language === 'ur' ? 'ur' : 'en';
  const safeCrop =
    typeof data.cropFocus === 'string' && data.cropFocus.trim()
      ? data.cropFocus.trim().slice(0, 80)
      : 'General Agronomy';

  const serverless = detectServerlessEnv(isServerless);

  if (!serverless) {
    activeCalls.set(callId, {
      callId,
      language: safeLang,
      cropFocus: safeCrop,
      createdAt: Date.now(),
    });

    const cutoff = Date.now() - 2 * 60 * 60 * 1000;
    for (const [id, info] of activeCalls.entries()) {
      if (info.createdAt < cutoff) activeCalls.delete(id);
    }
  }

  return {
    status: 200,
    body: {
      callId,
      mode: serverless ? 'rest' : 'ws',
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      wsPath: serverless
        ? null
        : `/api/live-agronomist?callId=${encodeURIComponent(callId)}&lang=${safeLang}&crop=${encodeURIComponent(safeCrop)}`,
      audioSpec: {
        inputSampleRate: 16000,
        outputSampleRate: 24000,
        encoding: 'pcm_s16le',
      },
    },
  };
}

export async function handleApiRequest(req: ApiRequestInput): Promise<ApiResponseOutput> {
  const method = req.method.toUpperCase();
  const cleanPath = req.path.replace(/\/+$/, '') || '/';

  if (method === 'GET' && cleanPath === '/health') {
    return handleHealth(req.isServerless);
  }
  if (method === 'GET' && cleanPath === '/weather/search') {
    return handleWeatherSearch(req.query);
  }
  if (method === 'GET' && cleanPath === '/weather') {
    return handleWeather(req.query);
  }
  if (method === 'POST' && cleanPath === '/auth/verify-admin') {
    return handleVerifyAdmin(req.headers);
  }
  if (method === 'POST' && cleanPath === '/ai/chat') {
    return handleAiChat(req.body);
  }
  if (method === 'POST' && cleanPath === '/ai/disease-detect') {
    return handleDiseaseDetect(req.body);
  }
  if (method === 'POST' && cleanPath === '/ai/voice-transcribe') {
    return handleVoiceTranscribe(req.body);
  }
  if (method === 'POST' && cleanPath === '/ai/tts') {
    return handleTts(req.body);
  }
  if (method === 'POST' && cleanPath === '/webrtc/offer') {
    return handleWebrtcOffer(req.body, req.isServerless);
  }

  return { status: 404, body: { error: `Unknown API route: ${method} ${cleanPath}` } };
}

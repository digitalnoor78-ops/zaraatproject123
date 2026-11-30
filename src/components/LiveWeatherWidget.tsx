import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CloudRain,
  CloudSun,
  Droplets,
  Loader2,
  LocateFixed,
  MapPin,
  Wind,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const STORAGE_KEY = 'zaraa_weather_location';

export interface SavedWeatherLocation {
  mode: 'city' | 'coords';
  citySlug?: string;
  lat?: number;
  lon?: number;
  label?: string;
}

export function loadSavedWeatherLocation(): SavedWeatherLocation {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedWeatherLocation;
      if (parsed.mode === 'coords' && typeof parsed.lat === 'number' && typeof parsed.lon === 'number') {
        return parsed;
      }
      if (parsed.mode === 'city' && parsed.citySlug) {
        return parsed;
      }
    }
  } catch {
    // ignore storage failures
  }
  return { mode: 'city', citySlug: 'lahore' };
}

export function saveWeatherLocation(loc: SavedWeatherLocation): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  } catch {
    // ignore storage failures
  }
}

interface WidgetWeatherData {
  city: { nameEn: string; nameUr: string; regionEn: string; regionUr: string };
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    windDirection: { en: string; ur: string };
    condition: { en: string; ur: string };
    observedAt: string;
  };
  advisory: {
    sprayStatus: 'safe' | 'caution' | 'avoid';
    todayRainProb: number;
  };
}

export function LiveWeatherWidget({ variant = 'hero' }: { variant?: 'hero' | 'bar' }) {
  const { isUrdu, t } = useLanguage();
  const [loc, setLoc] = useState<SavedWeatherLocation>(() => loadSavedWeatherLocation());
  const [data, setData] = useState<WidgetWeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [gpsBusy, setGpsBusy] = useState(false);

  const fetchSummary = useCallback(async (target: SavedWeatherLocation) => {
    setLoading(true);
    const cacheKey = `zaraa_weather_widget_v1_${target.mode}_${target.citySlug || `${target.lat}_${target.lon}`}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as WidgetWeatherData;
        if (parsed?.current) setData(parsed);
      }
    } catch {
      // ignore cache parse errors
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setLoading(false);
      return;
    }

    try {
      const qs =
        target.mode === 'coords' && target.lat !== undefined && target.lon !== undefined
          ? `lat=${target.lat}&lon=${target.lon}&label=${encodeURIComponent(target.label || '')}`
          : `city=${encodeURIComponent(target.citySlug || 'lahore')}`;
      const res = await fetch(`/api/weather?${qs}`);
      if (!res.ok) return;
      const json = (await res.json()) as WidgetWeatherData;
      if (json.current) {
        setData(json);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(json));
        } catch {
          // ignore storage quota
        }
      }
    } catch {
      // silent fallback to cached weather
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary(loc);
  }, [loc, fetchSummary]);

  const handleUseGps = () => {
    if (!navigator.geolocation) return;
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next: SavedWeatherLocation = {
          mode: 'coords',
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
          label: isUrdu ? 'میرا موجودہ مقام' : 'My Farm Location',
        };
        saveWeatherLocation(next);
        setLoc(next);
        setGpsBusy(false);
      },
      () => {
        setGpsBusy(false);
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleCityQuickSelect = (slug: string) => {
    const next: SavedWeatherLocation = { mode: 'city', citySlug: slug };
    saveWeatherLocation(next);
    setLoc(next);
  };

  const observedTime = data?.current.observedAt
    ? data.current.observedAt.slice(11, 16)
    : '';

  const cityOptions = (
    <>
      {loc.mode === 'coords' && (
        <option value="custom">{isUrdu ? 'میرا موجودہ مقام' : 'My GPS Location'}</option>
      )}
      <option value="lahore">{t('Lahore', 'لاہور')}</option>
      <option value="multan">{t('Multan', 'ملتان')}</option>
      <option value="faisalabad">{t('Faisalabad', 'فیصل آباد')}</option>
      <option value="okara">{t('Okara', 'اوکاڑہ')}</option>
      <option value="sahiwal">{t('Sahiwal', 'ساہیوال')}</option>
      <option value="bahawalpur">{t('Bahawalpur', 'بہاولپور')}</option>
      <option value="rahim-yar-khan">{t('Rahim Yar Khan', 'رحیم یار خان')}</option>
      <option value="sargodha">{t('Sargodha', 'سرگودھا')}</option>
      <option value="sukkur">{t('Sukkur', 'سکھر')}</option>
      <option value="hyderabad">{t('Hyderabad', 'حیدرآباد')}</option>
      <option value="peshawar">{t('Peshawar', 'پشاور')}</option>
      <option value="quetta">{t('Quetta', 'کوئٹہ')}</option>
    </>
  );

  if (variant === 'hero') {
    const heroSprayBadge = (() => {
      if (!data) return null;
      if (data.advisory.sprayStatus === 'safe') {
        return {
          cls: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/35',
          text: t('Safe Spray Window', 'سپرے کے لیے محفوظ'),
        };
      }
      if (data.advisory.sprayStatus === 'caution') {
        return {
          cls: 'bg-amber-400/20 text-amber-100 border-amber-300/35',
          text: t('Spray With Caution', 'سپرے میں احتیاط'),
        };
      }
      return {
        cls: 'bg-red-400/20 text-red-100 border-red-300/35',
        text: t('Avoid Spray Today', 'آج سپرے نہ کریں'),
      };
    })();

    return (
      <div className="bg-[#0F2B22]/82 backdrop-blur-md border border-[#EDE6D6]/20 rounded-2xl p-5 text-[#EDE6D6] shadow-2xl w-full max-w-sm space-y-4">
        {/* Top Row: City Select & GPS */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#EDE6D6]/80">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{t('Live Farm Weather', 'کھیت کا تازہ موسم')}</span>
            {observedTime && (
              <span className="font-latin text-[11px] opacity-75">· {observedTime}</span>
            )}
          </div>
          <button
            type="button"
            onClick={handleUseGps}
            disabled={gpsBusy}
            title={t('Detect my exact GPS coordinates', 'میرا درست مقام معلوم کریں')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#173F32] border border-[#EDE6D6]/20 text-[11px] font-semibold text-[#EDE6D6] hover:bg-[#245746] transition-colors disabled:opacity-50"
          >
            <LocateFixed className="w-3 h-3" />
            <span>{gpsBusy ? '...' : t('GPS', 'مقام')}</span>
          </button>
        </div>

        {/* City Dropdown */}
        <select
          aria-label={t('Select weather city', 'موسم کے لیے شہر منتخب کریں')}
          value={loc.mode === 'city' ? loc.citySlug || 'lahore' : 'custom'}
          onChange={(e) => {
            if (e.target.value !== 'custom') handleCityQuickSelect(e.target.value);
          }}
          className="w-full px-3 py-2 rounded-xl bg-[#173F32]/90 border border-[#EDE6D6]/20 text-xs font-semibold text-[#EDE6D6] focus:outline-none focus:border-[#EDE6D6]/50"
        >
          {cityOptions}
        </select>

        {/* Temp + Condition */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#EDE6D6] text-[#173F32] flex items-center justify-center shrink-0">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CloudSun className="w-5 h-5" />}
            </div>
            <div>
              <div className="font-mono text-3xl font-bold leading-none tabular-nums">
                {data ? `${Math.round(data.current.temperature)}°C` : '--'}
              </div>
              <div className="text-xs text-[#EDE6D6]/85 mt-1">
                {data
                  ? isUrdu
                    ? data.current.condition.ur
                    : data.current.condition.en
                  : t('Updating...', 'اپڈیٹ ہو رہا ہے...')}
              </div>
            </div>
          </div>
          {heroSprayBadge && (
            <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold text-center ${heroSprayBadge.cls}`}>
              {heroSprayBadge.text}
            </span>
          )}
        </div>

        {/* Humidity / Wind / Rain */}
        {data && (
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#EDE6D6]/15 text-xs">
            <div>
              <div className="text-[#EDE6D6]/65 flex items-center gap-1 text-[11px]">
                <Droplets className="w-3 h-3" />
                <span>{t('Humidity', 'نمی')}</span>
              </div>
              <div className="font-mono font-semibold mt-0.5 tabular-nums">{data.current.humidity}%</div>
            </div>
            <div>
              <div className="text-[#EDE6D6]/65 flex items-center gap-1 text-[11px]">
                <Wind className="w-3 h-3" />
                <span>{t('Wind', 'ہوا')}</span>
              </div>
              <div className="font-mono font-semibold mt-0.5 tabular-nums">{Math.round(data.current.windSpeed)} km/h</div>
            </div>
            <div>
              <div className="text-[#EDE6D6]/65 flex items-center gap-1 text-[11px]">
                <CloudRain className="w-3 h-3" />
                <span>{t('Rain', 'بارش')}</span>
              </div>
              <div className="font-mono font-semibold mt-0.5 tabular-nums">{data.advisory.todayRainProb}%</div>
            </div>
          </div>
        )}

        <Link
          to="/weather"
          className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#EDE6D6] text-[#173F32] text-xs font-semibold hover:bg-[#F3ECE0] transition-colors"
        >
          <span>{t('7-Day & Hourly Forecast', '۷ دن اور گھنٹہ وار موسم')}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  const sprayLabel = (() => {
    if (!data) return null;
    if (data.advisory.sprayStatus === 'safe') {
      return {
        cls: 'bg-emerald-900/15 text-emerald-950 border-emerald-800/30',
        text: t('Spray: Safe Window', 'سپرے: محفوظ وقت'),
      };
    }
    if (data.advisory.sprayStatus === 'caution') {
      return {
        cls: 'bg-amber-700/15 text-amber-950 border-amber-700/30',
        text: t('Spray: Use Caution', 'سپرے: احتیاط کریں'),
      };
    }
    return {
      cls: 'bg-red-800/15 text-red-950 border-red-800/30',
      text: t('Spray: Avoid Today', 'سپرے: آج نہ کریں'),
    };
  })();

  return (
    <section
      aria-label="Live Farm Weather"
      className="bg-[#F3ECE0] border-b border-[#D3C7AE] text-[#173F32]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#173F32] text-[#EDE6D6] flex items-center justify-center shrink-0">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CloudSun className="w-4 h-4" />}
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#245746]">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {data
                    ? isUrdu
                      ? data.city.nameUr
                      : data.city.nameEn
                    : t('Loading weather...', 'موسم لوڈ ہو رہا ہے...')}
                </span>
                {observedTime && (
                  <span className="font-latin text-[11px] opacity-75">
                    · {observedTime}
                  </span>
                )}
              </span>
              <span className="font-mono text-lg font-bold text-[#173F32] tabular-nums">
                {data ? `${Math.round(data.current.temperature)}°C` : '--'}
              </span>
              <span className="text-xs font-medium text-[#245746]">
                {data ? (isUrdu ? data.current.condition.ur : data.current.condition.en) : ''}
              </span>
            </div>
          </div>

          {data && (
            <div className="flex flex-wrap items-center gap-3.5 text-xs font-medium text-[#245746]">
              <span className="inline-flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-[#173F32]" />
                <span>{t('Humidity:', 'نمی:')}</span>
                <strong className="font-latin text-[#173F32]">{data.current.humidity}%</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Wind className="w-3.5 h-3.5 text-[#173F32]" />
                <span>{t('Wind:', 'ہوا:')}</span>
                <strong className="font-latin text-[#173F32]">{Math.round(data.current.windSpeed)} km/h</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <CloudRain className="w-3.5 h-3.5 text-[#173F32]" />
                <span>{t('Rain:', 'بارش:')}</span>
                <strong className="font-latin text-[#173F32]">{data.advisory.todayRainProb}%</strong>
              </span>
              {sprayLabel && (
                <span className={`px-2 py-0.5 rounded-md border text-xs font-semibold ${sprayLabel.cls}`}>
                  {sprayLabel.text}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label={t('Select weather city', 'موسم کے لیے شہر منتخب کریں')}
            value={loc.mode === 'city' ? loc.citySlug || 'lahore' : 'custom'}
            onChange={(e) => {
              if (e.target.value !== 'custom') handleCityQuickSelect(e.target.value);
            }}
            className="px-2.5 py-1 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-xs font-semibold text-[#173F32] focus:outline-none focus:border-[#173F32]"
          >
            {cityOptions}
          </select>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={gpsBusy}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#173F32]/30 bg-[#EDE6D6] text-xs font-semibold text-[#173F32] hover:border-[#173F32] transition-colors disabled:opacity-50"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>{gpsBusy ? t('Locating...', 'تلاش جاری...') : t('Exact GPS', 'میرا مقام')}</span>
          </button>

          <Link
            to="/weather"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold hover:bg-[#0F2B22] transition-colors"
          >
            <span>{t('7-Day Forecast', '۷ دن کا موسم')}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

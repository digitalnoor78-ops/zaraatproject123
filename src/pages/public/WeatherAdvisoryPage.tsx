import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudRain,
  Compass,
  Droplets,
  Loader2,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  loadSavedWeatherLocation,
  saveWeatherLocation,
  type SavedWeatherLocation,
} from '../../components/LiveWeatherWidget';
import { useLanguage } from '../../contexts/LanguageContext';

interface CityItem {
  slug: string;
  nameEn: string;
  nameUr: string;
  regionEn: string;
  regionUr: string;
}

interface SearchCityResult {
  id: number;
  name: string;
  region: string;
  countryCode: string;
  lat: number;
  lon: number;
}

interface WeatherResponse {
  city: CityItem;
  cities: CityItem[];
  timezone: string;
  current: {
    temperature: number;
    feelsLike: number;
    dewPoint: number;
    humidity: number;
    windSpeed: number;
    windGusts: number;
    windDirection: { en: string; ur: string };
    precipitation: number;
    cloudCover: number;
    pressure: number;
    isDay: boolean;
    condition: { en: string; ur: string };
    observedAt: string;
  };
  advisory: {
    sprayStatus: 'safe' | 'caution' | 'avoid';
    irrigationAdvice: 'delay_rain' | 'irrigate_evening' | 'normal_schedule';
    todayRainProb: number;
  };
  hourly: Array<{
    time: string;
    temp: number;
    rainProb: number;
    precipitation: number;
    windSpeed: number;
    humidity: number;
    condition: { en: string; ur: string };
    sprayStatus: 'safe' | 'caution' | 'avoid';
  }>;
  daily: Array<{
    date: string;
    tempMax: number;
    tempMin: number;
    rainSum: number;
    rainProb: number;
    windMax: number;
    sunrise: string;
    sunset: string;
    condition: { en: string; ur: string };
  }>;
}

export function WeatherAdvisoryPage() {
  const { isUrdu, t } = useLanguage();
  const [loc, setLoc] = useState<SavedWeatherLocation>(() => loadSavedWeatherLocation());
  const [data, setData] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchCityResult[]>([]);
  const [gpsStatus, setGpsStatus] = useState('');

  const loadWeather = useCallback(
    async (target: SavedWeatherLocation) => {
      setLoading(true);
      setError('');
      const cacheKey = `zaraa_weather_full_v1_${target.mode}_${target.citySlug || `${target.lat}_${target.lon}`}`;
      let hasCached = false;
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as WeatherResponse;
          if (parsed?.current) {
            setData(parsed);
            hasCached = true;
          }
        }
      } catch {
        // ignore storage errors
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (!hasCached) {
          setError(t('Offline mode: No weather forecast cached for this city yet.', 'آف لائن موڈ: اس شہر کا موسم ابھی محفوظ نہیں ہوا۔'));
        }
        setLoading(false);
        return;
      }

      try {
        const qs =
          target.mode === 'coords' && target.lat !== undefined && target.lon !== undefined
            ? `lat=${target.lat}&lon=${target.lon}&label=${encodeURIComponent(target.label || '')}`
            : `city=${encodeURIComponent(target.citySlug || 'lahore')}`;

        const res = await fetch(`/api/weather?${qs}`);
        const json = (await res.json()) as WeatherResponse & { error?: string };
        if (!res.ok || !json.current) {
          throw new Error(json.error || 'Weather service returned an error.');
        }
        setData(json);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(json));
        } catch {
          // ignore storage quota
        }
      } catch (err) {
        if (!hasCached) {
          setError(
            err instanceof Error
              ? err.message
              : t('Unable to load live weather forecast right now.', 'اس وقت موسم کی تازہ صورتحال دستیاب نہیں۔')
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [t]
  );

  useEffect(() => {
    loadWeather(loc);
  }, [loc, loadWeather]);

  const selectCitySlug = (slug: string) => {
    const next: SavedWeatherLocation = { mode: 'city', citySlug: slug };
    saveWeatherLocation(next);
    setLoc(next);
    setSearchResults([]);
    setGpsStatus('');
  };

  const selectCoordinates = (lat: number, lon: number, label: string) => {
    const next: SavedWeatherLocation = { mode: 'coords', lat, lon, label };
    saveWeatherLocation(next);
    setLoc(next);
    setSearchResults([]);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q.length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/weather/search?q=${encodeURIComponent(q)}`);
      const json = (await res.json()) as { results?: SearchCityResult[] };
      setSearchResults(json.results || []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus(
        t('GPS location is not supported in this browser.', 'اس براؤزر میں جی پی ایس کی سہولت دستیاب نہیں۔')
      );
      return;
    }
    setGpsStatus(t('Detecting your exact coordinates...', 'آپ کے درست مقام کا تعین کیا جا رہا ہے...'));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        setGpsStatus('');
        selectCoordinates(lat, lon, isUrdu ? 'میرا موجودہ مقام' : 'My Exact Farm Location');
      },
      () => {
        setGpsStatus(
          t(
            'Unable to access GPS. Please allow location permission or search your city above.',
            'مقام تک رسائی نہ ہو سکی۔ براہ کرم اوپر اپنا شہر یا تحصیل تلاش کریں۔'
          )
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const sprayBadge = (() => {
    if (!data) return null;
    const status = data.advisory.sprayStatus;
    if (status === 'safe') {
      return {
        cardBg: 'bg-emerald-50 border-emerald-200 text-emerald-950',
        icon: CheckCircle2,
        title: t('Safe Window for Field Spraying', 'فصل پر سپرے کے لیے موزوں موسم'),
        desc: t(
          'Wind speed, rainfall risk, and temperature are within safe limits for foliar sprays. Prefer early morning or late afternoon.',
          'ہوا کی رفتار، بارش کا امکان اور درجہ حرارت سپرے کے لیے محفوظ ہیں۔ بہتر نتائج کے لیے صبح سویرے یا شام کے وقت سپرے کریں۔'
        ),
      };
    }
    if (status === 'caution') {
      return {
        cardBg: 'bg-amber-50 border-amber-300 text-amber-950',
        icon: AlertTriangle,
        title: t('Spray With Caution (Wind Gusts or Heat)', 'احتیاط کے ساتھ سپرے کریں'),
        desc: t(
          'Moderate wind gusts or warm heat may cause spray drift or quick evaporation. Check hourly forecast below to pick calm hours.',
          'ہوا کے جھونکوں یا گرمی کی وجہ سے دوا ضائع ہو سکتی ہے۔ نیچے گھنٹہ وار چارٹ دیکھ کر پرسکون وقت منتخب کریں۔'
        ),
      };
    }
    return {
      cardBg: 'bg-red-50 border-red-200 text-red-950',
      icon: ShieldAlert,
      title: t('Avoid Spraying Right Now', 'ابھی سپرے کرنے سے گریز کریں'),
      desc: t(
        'High rain risk, strong gusts, or extreme heat will wash away or vaporize crop protection sprays. Wait for a calmer window.',
        'بارش کے زیادہ امکان، تیز ہوا یا شدید گرمی کے باعث سپرے ضائع ہو جائے گا۔ محفوظ گھنٹوں کا انتظار کریں۔'
      ),
    };
  })();

  const irrigationCopy = (() => {
    if (!data) return { title: '', desc: '' };
    const adv = data.advisory.irrigationAdvice;
    if (adv === 'delay_rain') {
      return {
        title: t('Delay Planned Irrigation', 'آبپاشی فی الحال مؤخر کریں'),
        desc: t(
          'Significant rain is active or forecast today. Save tubewell or canal water and avoid waterlogging.',
          'آج بارش کا قوی امکان ہے۔ پانی اور ڈیزل کی بچت کریں اور فصل کو زیادہ پانی سے بچائیں۔'
        ),
      };
    }
    if (adv === 'irrigate_evening') {
      return {
        title: t('Irrigate After Sunset or Early Morning', 'شام یا صبح سویرے پانی لگائیں'),
        desc: t(
          'High daytime temperatures increase evaporation loss. Water during cooler hours for better root absorption.',
          'دن کی گرمی میں پانی بھاپ بن کر اڑ جاتا ہے، اس لیے ٹھنڈے اوقات میں آبپاشی کریں۔'
        ),
      };
    }
    return {
      title: t('Standard Irrigation Schedule Suitable', 'معمول کے مطابق آبپاشی جاری رکھیں'),
      desc: t(
        'Weather conditions support routine crop stage watering based on soil moisture checks.',
        'موسمی حالات معمول کی آبپاشی کے لیے سازگار ہیں۔ مٹی کی نمی دیکھ کر پانی لگائیں۔'
      ),
    };
  })();

  const cities = data?.cities || [
    { slug: 'lahore', nameEn: 'Lahore', nameUr: 'لاہور', regionEn: 'Central Punjab', regionUr: 'وسطی پنجاب' },
    { slug: 'multan', nameEn: 'Multan', nameUr: 'ملتان', regionEn: 'South Punjab', regionUr: 'جنوبی پنجاب' },
    { slug: 'faisalabad', nameEn: 'Faisalabad', nameUr: 'فیصل آباد', regionEn: 'Central Punjab', regionUr: 'وسطی پنجاب' },
    { slug: 'bahawalpur', nameEn: 'Bahawalpur', nameUr: 'بہاولپور', regionEn: 'South Punjab', regionUr: 'جنوبی پنجاب' },
    { slug: 'sargodha', nameEn: 'Sargodha', nameUr: 'سرگودھا', regionEn: 'Upper Punjab', regionUr: 'بالائی پنجاب' },
    { slug: 'sahiwal', nameEn: 'Sahiwal', nameUr: 'ساہیوال', regionEn: 'Central Punjab', regionUr: 'وسطی پنجاب' },
    { slug: 'okara', nameEn: 'Okara', nameUr: 'اوکاڑہ', regionEn: 'Central Punjab', regionUr: 'وسطی پنجاب' },
    { slug: 'rahim-yar-khan', nameEn: 'Rahim Yar Khan', nameUr: 'رحیم یار خان', regionEn: 'South Punjab', regionUr: 'جنوبی پنجاب' },
    { slug: 'sukkur', nameEn: 'Sukkur', nameUr: 'سکھر', regionEn: 'Upper Sindh', regionUr: 'بالائی سندھ' },
    { slug: 'hyderabad', nameEn: 'Hyderabad', nameUr: 'حیدرآباد', regionEn: 'Lower Sindh', regionUr: 'زیریں سندھ' },
    { slug: 'peshawar', nameEn: 'Peshawar', nameUr: 'پشاور', regionEn: 'Khyber Pakhtunkhwa', regionUr: 'خیبر پختونخوا' },
    { slug: 'quetta', nameEn: 'Quetta', nameUr: 'کوئٹہ', regionEn: 'Balochistan', regionUr: 'بلوچستان' },
  ];

  const todaySunrise = data?.daily?.[0]?.sunrise ? data.daily[0].sunrise.slice(11, 16) : '';
  const todaySunset = data?.daily?.[0]?.sunset ? data.daily[0].sunset.slice(11, 16) : '';

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D3C7AE] pb-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
              {t('Live Agricultural Meteorology', 'میدانی موسمی مشورہ')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              {t('Weather & Spray Window Advisor', 'موسم اور سپرے ایڈوائزر')}
            </h1>
            <p className="text-sm sm:text-base text-[#245746]">
              {t(
                'Search any city, tehsil, or use GPS coordinates for exact real-time temperature, feels like, dew point, wind gusts, 12-hour spray hours, and 7-day forecast.',
                'کسی بھی شہر، تحصیل یا اپنے درست جی پی ایس مقام کا تازہ درجہ حرارت، نمی، شبنم، ہوا کی رفتار، اگلے ۱۲ گھنٹوں کا سپرے ٹائم اور ۷ دن کی پیشگوئی دیکھیں۔'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadWeather(loc)}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] disabled:opacity-50 self-start"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {t('Refresh Live Data', 'تازہ صورتحال دیکھیں')}
          </button>
        </div>

        {/* City / Tehsil Search + GPS Location Bar */}
        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#245746] absolute start-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(
                    'Search any city or tehsil (e.g., Vehari, Jhang, Mardan, Larkana)...',
                    'کوئی بھی شہر یا تحصیل تلاش کریں (مثلاً وہاڑی، جھنگ، مردان، لاڑکانہ)...'
                  )}
                  className="w-full ps-10 pe-3.5 py-2.5 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] text-sm focus:outline-none focus:border-[#173F32]"
                />
              </div>
              <button
                type="submit"
                disabled={searching || searchQuery.trim().length < 2}
                className="px-5 py-2.5 rounded-xl bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] disabled:opacity-50 shrink-0"
              >
                {searching ? t('Searching...', 'تلاش...') : t('Search', 'تلاش کریں')}
              </button>
            </form>

            <button
              type="button"
              onClick={handleUseGps}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#173F32] text-[#173F32] text-sm font-semibold hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors shrink-0"
            >
              <LocateFixed className="w-4 h-4" />
              <span>{t('Use Exact GPS Location', 'میرا موجودہ مقام استعمال کریں')}</span>
            </button>
          </div>

          {gpsStatus && (
            <div className="text-xs font-medium text-[#245746]">{gpsStatus}</div>
          )}

          {searchResults.length > 0 && (
            <div className="border-t border-[#D3C7AE] pt-3 space-y-2">
              <div className="text-xs font-semibold text-[#245746]">
                {t('Select Matching Location:', 'مطلوبہ مقام منتخب کریں:')}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectCoordinates(item.lat, item.lon, item.name)}
                    className="text-start px-3.5 py-2.5 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] hover:border-[#173F32] transition-colors"
                  >
                    <div className="font-semibold text-sm text-[#173F32] font-latin">{item.name}</div>
                    <div className="text-xs text-[#245746] truncate font-latin">{item.region}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Agricultural District Chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            {cities.map((c) => {
              const isSelected = loc.mode === 'city' && (loc.citySlug || 'lahore') === c.slug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => selectCitySlug(c.slug)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    isSelected
                      ? 'bg-[#173F32] text-[#EDE6D6] border-[#173F32]'
                      : 'bg-[#EDE6D6] text-[#173F32] border-[#D3C7AE] hover:border-[#173F32]'
                  }`}
                >
                  <MapPin className="w-3 h-3" />
                  <span>{isUrdu ? c.nameUr : c.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading && (
          <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-12 flex flex-col items-center justify-center text-center gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-[#173F32]" />
            <p className="text-sm font-medium text-[#245746]">
              {t('Fetching exact live weather telemetry...', 'درست اور تازہ موسمی معلومات حاصل کی جا رہی ہیں...')}
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-950 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">{error}</div>
            </div>
            <button
              type="button"
              onClick={() => loadWeather(loc)}
              className="px-4 py-2 rounded-lg bg-red-800 text-white text-xs font-semibold shrink-0"
            >
              {t('Try Again', 'دوبارہ کوشش کریں')}
            </button>
          </div>
        )}

        {!loading && !error && data && sprayBadge && (
          <div className="space-y-8">
            {/* Current Readings + Spray/Irrigation Decisions */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 bg-[#173F32] text-[#EDE6D6] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-[#EDE6D6]/75">
                      {isUrdu ? data.city.regionUr : data.city.regionEn}
                    </div>
                    <h2 className="font-display text-3xl font-bold mt-1">
                      {isUrdu ? data.city.nameUr : data.city.nameEn}
                    </h2>
                    <div className="text-sm text-[#EDE6D6]/90 mt-1">
                      {isUrdu ? data.current.condition.ur : data.current.condition.en}
                    </div>
                    <div className="text-xs text-[#EDE6D6]/70 mt-1 font-latin">
                      {t('Observed:', 'آخری مشاہدہ:')} {data.current.observedAt.replace('T', ' ')} ({data.timezone})
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="font-mono text-4xl sm:text-5xl font-bold tabular-nums">
                      {Math.round(data.current.temperature)}°C
                    </div>
                    <div className="text-xs text-[#EDE6D6]/80 mt-1">
                      {t('Feels like', 'محسوس درجہ حرارت')}{' '}
                      <span className="font-latin font-semibold">{Math.round(data.current.feelsLike)}°C</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#EDE6D6]/15 text-xs">
                  <div>
                    <div className="text-[#EDE6D6]/70 flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5" />
                      {t('Humidity', 'نمی')}
                    </div>
                    <div className="font-mono text-base font-semibold mt-1 tabular-nums">
                      {data.current.humidity}%
                    </div>
                    <div className="text-[11px] text-[#EDE6D6]/65">
                      {t('Dew:', 'شبنم:')} <span className="font-latin">{Math.round(data.current.dewPoint)}°C</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[#EDE6D6]/70 flex items-center gap-1">
                      <Wind className="w-3.5 h-3.5" />
                      {t('Wind & Gusts', 'ہوا کے جھونکے')}
                    </div>
                    <div className="font-mono text-base font-semibold mt-1 tabular-nums">
                      {Math.round(data.current.windSpeed)} km/h
                    </div>
                    <div className="text-[11px] text-[#EDE6D6]/65">
                      {t('Gusts:', 'تیزی:')} <span className="font-latin">{Math.round(data.current.windGusts)} km/h</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[#EDE6D6]/70 flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5" />
                      {t('Wind Direction', 'ہوا کا رخ')}
                    </div>
                    <div className="text-base font-semibold mt-1">
                      {isUrdu ? data.current.windDirection.ur : data.current.windDirection.en}
                    </div>
                    <div className="text-[11px] text-[#EDE6D6]/65">
                      {t('Rain:', 'بارش:')} <span className="font-latin">{data.advisory.todayRainProb}%</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[#EDE6D6]/70 flex items-center gap-1">
                      <Cloud className="w-3.5 h-3.5" />
                      {t('Clouds & Sun', 'بادل و سورج')}
                    </div>
                    <div className="font-mono text-base font-semibold mt-1 tabular-nums">
                      {data.current.cloudCover}%
                    </div>
                    {todaySunrise && todaySunset && (
                      <div className="text-[11px] text-[#EDE6D6]/65 flex items-center gap-2 font-latin">
                        <span className="inline-flex items-center gap-0.5"><Sunrise className="w-3 h-3" />{todaySunrise}</span>
                        <span className="inline-flex items-center gap-0.5"><Sunset className="w-3 h-3" />{todaySunset}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 gap-4">
                <div className={`border rounded-2xl p-6 space-y-2 ${sprayBadge.cardBg}`}>
                  <div className="inline-flex items-center gap-2 font-display text-xl font-bold">
                    <sprayBadge.icon className="w-5 h-5 shrink-0" />
                    <span>{sprayBadge.title}</span>
                  </div>
                  <p className="text-sm leading-relaxed opacity-90">{sprayBadge.desc}</p>
                </div>

                <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-2">
                  <div className="flex items-center gap-2 font-display text-lg font-bold text-[#173F32]">
                    <Thermometer className="w-5 h-5 text-[#245746] shrink-0" />
                    <span>{irrigationCopy.title}</span>
                  </div>
                  <p className="text-sm text-[#245746] leading-relaxed">{irrigationCopy.desc}</p>
                </div>
              </div>
            </div>

            {/* Hourly 12-Hour Spray & Wind Timeline */}
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold">
                  {t('Next 12 Hours — Exact Spray & Wind Window', 'اگلے ۱۲ گھنٹے — سپرے اور ہوا کی درست صورتحال')}
                </h2>
                <p className="text-xs sm:text-sm text-[#245746] mt-0.5">
                  {t(
                    'Pick hours marked Safe with low wind and zero rain risk for fertilizer or pesticide spraying.',
                    'سپرے کے لیے وہ گھنٹے منتخب کریں جن پر محفوظ درج ہو اور ہوا ہلکی ہو۔'
                  )}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {data.hourly.map((hr) => {
                  const statusColor =
                    hr.sprayStatus === 'safe'
                      ? 'bg-emerald-900 text-[#EDE6D6]'
                      : hr.sprayStatus === 'caution'
                        ? 'bg-amber-700 text-[#EDE6D6]'
                        : 'bg-red-800 text-[#EDE6D6]';
                  const statusText =
                    hr.sprayStatus === 'safe'
                      ? t('Safe', 'محفوظ')
                      : hr.sprayStatus === 'caution'
                        ? t('Caution', 'احتیاط')
                        : t('Avoid', 'مؤخر');
                  return (
                    <div
                      key={hr.time}
                      className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#173F32]">
                          {hr.time.slice(11, 16)}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${statusColor}`}>
                          {statusText}
                        </span>
                      </div>
                      <div className="font-mono text-xl font-bold text-[#173F32]">
                        {Math.round(hr.temp)}°C
                      </div>
                      <div className="text-[11px] text-[#245746] space-y-0.5">
                        <div className="flex justify-between">
                          <span>{t('Wind', 'ہوا')}</span>
                          <strong className="font-latin">{Math.round(hr.windSpeed)} km/h</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>{t('Rain', 'بارش')}</span>
                          <strong className="font-latin">{hr.rainProb}%</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 7-Day Forecast */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold">
                {t('7-Day Agricultural Outlook', 'آئندہ ۷ دن کی موسمی پیشگوئی')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {data.daily.map((day) => (
                  <div
                    key={day.date}
                    className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#245746]">
                      <span className="font-latin">{day.date}</span>
                      <span>{isUrdu ? day.condition.ur : day.condition.en}</span>
                    </div>
                    <div className="font-mono text-2xl font-bold text-[#173F32] tabular-nums">
                      {Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°C
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#245746] pt-2 border-t border-[#D3C7AE]">
                      <span className="inline-flex items-center gap-1">
                        <CloudRain className="w-3.5 h-3.5" />
                        <strong className="font-latin">{day.rainProb}%</strong>
                        {day.rainSum > 0 && (
                          <span className="font-latin">({day.rainSum.toFixed(1)} mm)</span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Wind className="w-3.5 h-3.5" />
                        <strong className="font-latin">{Math.round(day.windMax)} km/h</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

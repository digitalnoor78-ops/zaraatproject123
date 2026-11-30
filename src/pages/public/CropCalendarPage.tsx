import { useMemo, useState } from 'react';
import { Calendar } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import {
  localizeCalendarEntry,
  localizeSeason,
  localizeSeasonInfo,
} from '../../data/urduContent';

export function CropCalendarPage() {
  const { cropCalendar, seasonalInfo } = useSiteData();
  const { isUrdu, t } = useLanguage();
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [selectedSeason, setSelectedSeason] = useState('All');

  const localizedCalendar = useMemo(
    () => cropCalendar.map((c) => localizeCalendarEntry(c, isUrdu)),
    [cropCalendar, isUrdu]
  );

  const localizedSeasons = useMemo(
    () => seasonalInfo.map((s) => localizeSeasonInfo(s, isUrdu)),
    [seasonalInfo, isUrdu]
  );

  const cropNames = useMemo(
    () => ['All', ...Array.from(new Set(cropCalendar.map((c) => c.cropName)))],
    [cropCalendar]
  );

  const seasons = useMemo(
    () => ['All', ...Array.from(new Set(cropCalendar.map((c) => c.season)))],
    [cropCalendar]
  );

  const filtered = useMemo(
    () =>
      cropCalendar
        .filter((entry) => {
          const matchCrop = selectedCrop === 'All' || entry.cropName === selectedCrop;
          const matchSeason = selectedSeason === 'All' || entry.season === selectedSeason;
          return matchCrop && matchSeason;
        })
        .map((entry) => localizeCalendarEntry(entry, isUrdu)),
    [cropCalendar, selectedCrop, selectedSeason, isUrdu]
  );

  const cropLabel = (rawName: string) => {
    const idx = cropCalendar.findIndex((c) => c.cropName === rawName);
    if (idx >= 0 && localizedCalendar[idx]) return localizedCalendar[idx].cropName;
    return rawName;
  };

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
            {t('Regional Seasonal Planning', 'موسمی زرعی منصوبہ بندی')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {t('Seasonal Crop Calendar', 'فصلوں کا سالانہ کیلنڈر')}
          </h1>
          <p className="text-[#245746]">
            {t(
              'Filter sowing windows, irrigation milestones, fertilizer timing, and month-by-month activities. Growing dates adapt across local micro-climates.',
              'بوائی کے اوقات، آبپاشی کے مراحل، کھاد کا شیڈول اور ماہانہ زرعی سرگرمیاں منتخب کر کے دیکھیں۔'
            )}
          </p>
        </div>

        {/* Season Briefings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {localizedSeasons.map((s) => (
            <div key={s.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5 space-y-2">
              <div className="text-xs font-semibold text-[#245746]">{s.months}</div>
              <h2 className="font-display text-lg font-bold">{s.seasonName}</h2>
              <p className="text-sm text-[#245746]">{s.summary}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Calendar className="w-4 h-4" />
            {t('Filter Schedule:', 'شیڈول منتخب کریں:')}
          </div>
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            aria-label={t('Filter by crop', 'فصل منتخب کریں')}
            className="px-3.5 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm font-medium"
          >
            {cropNames.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? t('All Crops', 'تمام فصلیں') : cropLabel(c)}
              </option>
            ))}
          </select>

          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            aria-label={t('Filter by season', 'موسم منتخب کریں')}
            className="px-3.5 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm font-medium"
          >
            {seasons.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? t('All Seasons', 'تمام موسم') : localizeSeason(s, isUrdu)}
              </option>
            ))}
          </select>
        </div>

        {/* Calendar Cards */}
        <div className="space-y-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#D3C7AE]">
                <div>
                  <h2 className="font-display text-xl font-bold">{item.cropName}</h2>
                  <div className="text-xs text-[#245746] mt-0.5">
                    {t('Season:', 'موسم:')} {item.season} · {t('Growing Period:', 'دورانیہ:')}{' '}
                    <span className="tabular-nums">{item.growingDuration}</span>
                  </div>
                </div>
                <div className="text-xs font-semibold bg-[#173F32] text-[#EDE6D6] px-3 py-1.5 rounded-lg tabular-nums">
                  {t('Sowing:', 'بوائی:')} {item.sowingPeriod}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="bg-[#EDE6D6] rounded-xl p-4">
                  <div className="font-semibold text-xs uppercase tracking-wider text-[#245746] mb-1">
                    {t('Irrigation Stages', 'آبپاشی کے مراحل')}
                  </div>
                  <p className="text-[#173F32]">{item.irrigationStages}</p>
                </div>
                <div className="bg-[#EDE6D6] rounded-xl p-4">
                  <div className="font-semibold text-xs uppercase tracking-wider text-[#245746] mb-1">
                    {t('Fertilizer Stages', 'کھاد کے مراحل')}
                  </div>
                  <p className="text-[#173F32]">{item.fertilizerStages}</p>
                </div>
                <div className="bg-[#EDE6D6] rounded-xl p-4">
                  <div className="font-semibold text-xs uppercase tracking-wider text-[#245746] mb-1">
                    {t('Harvesting Period', 'کٹائی کا وقت')}
                  </div>
                  <p className="text-[#173F32] tabular-nums">{item.harvestingPeriod}</p>
                </div>
              </div>

              <div className="pt-2 text-sm text-[#245746]">
                <span className="font-semibold text-[#173F32]">
                  {t('Month-wise Activities: ', 'ماہانہ سرگرمیاں: ')}
                </span>
                {item.monthlyActivities}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

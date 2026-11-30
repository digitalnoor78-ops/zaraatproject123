import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Droplets, PhoneCall, Printer, Sprout } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

type CropKey = 'wheat' | 'rice' | 'cotton' | 'maize' | 'sugarcane';
type AreaUnit = 'acre' | 'kanal' | 'hectare';
type SoilFertility = 'low' | 'medium' | 'rich';

interface CropNutrientSpec {
  id: CropKey;
  nameEn: string;
  nameUr: string;
  seedKgPerAcre: number;
  dapBagsPerAcre: number;
  ureaBagsPerAcre: number;
  sopBagsPerAcre: number;
  irrigations: string;
  irrigationsUr: string;
  seedNoteEn: string;
  seedNoteUr: string;
  splitEn: string[];
  splitUr: string[];
}

const CROP_SPECS: CropNutrientSpec[] = [
  {
    id: 'wheat',
    nameEn: 'Wheat',
    nameUr: 'گندم',
    seedKgPerAcre: 50,
    dapBagsPerAcre: 1.5,
    ureaBagsPerAcre: 2.0,
    sopBagsPerAcre: 0.5,
    irrigations: '4–5 Irrigations',
    irrigationsUr: '۴ سے ۵ آبپاشیاں',
    seedNoteEn: '50 kg/acre for timely November sowing; increase to 55–60 kg/acre if sown late in December.',
    seedNoteUr: 'نومبر کی بروقت بوائی کے لیے ۵۰ کلو فی ایکڑ؛ دسمبر کی پچھیتی بوائی پر ۵۵ سے ۶۰ کلو بیج استعمال کریں۔',
    splitEn: [
      'At sowing: Full DAP + Full SOP + 1/3 Urea mixed into seedbed.',
      '1st Irrigation (Crown Root, 20–25 days): Apply 1/3 Urea.',
      '2nd / Tillering Irrigation (45–55 days): Apply remaining 1/3 Urea.',
    ],
    splitUr: [
      'بوائی کے وقت: پوری ڈی اے پی، پوری پوٹاش اور یوریا کا ایک تہائی حصہ زمین میں ملائیں۔',
      'پہلا پانی (۲۰ سے ۲۵ دن بعد، تاج جڑ مرحلہ): یوریا کا دوسرا حصہ ڈالیں۔',
      'دوسرا پانی (۴۵ سے ۵۵ دن بعد، شاخیں بننے پر): باقی یوریا کھاد مکمل کریں۔',
    ],
  },
  {
    id: 'rice',
    nameEn: 'Rice (Paddy)',
    nameUr: 'دھان / چاول',
    seedKgPerAcre: 6,
    dapBagsPerAcre: 1.25,
    ureaBagsPerAcre: 2.25,
    sopBagsPerAcre: 0.5,
    irrigations: '12–16 Irrigations',
    irrigationsUr: '۱۲ سے ۱۶ آبپاشیاں',
    seedNoteEn: '5–6 kg nursery seed produces healthy seedlings to transplant 1 acre (add 5 kg Zinc Sulphate 33% at puddling).',
    seedNoteUr: 'ایک ایکڑ پنیری کے لیے ۵ سے ۶ کلو بیج کافی ہے؛ کدو کرتے وقت ۵ کلو زنک سلفیٹ شامل کریں۔',
    splitEn: [
      'Before transplanting (puddling): Full DAP + Full SOP + Zinc Sulphate.',
      '15 days after transplanting: Apply 1/2 Urea in shallow standing water.',
      '35–40 days (active tillering / panicle initiation): Apply remaining 1/2 Urea.',
    ],
    splitUr: [
      'منتقلی سے قبل (کدو کے وقت): پوری ڈی اے پی، پوٹاش اور زنک سلفیٹ زمین میں ڈالیں۔',
      'پنیری منتقلی کے ۱۵ دن بعد: کھیت میں ہلکے پانی کے ساتھ آدھی یوریا ڈالیں۔',
      '۳۵ سے ۴۰ دن بعد (گوبھ اور شگوفوں کا مرحلہ): باقی آدھی یوریا کھاد ڈالیں۔',
    ],
  },
  {
    id: 'cotton',
    nameEn: 'Cotton',
    nameUr: 'کپاس',
    seedKgPerAcre: 7,
    dapBagsPerAcre: 1.25,
    ureaBagsPerAcre: 2.5,
    sopBagsPerAcre: 1.0,
    irrigations: '6–8 Irrigations',
    irrigationsUr: '۶ سے ۸ آبپاشیاں',
    seedNoteEn: '6–8 kg acid-delinted certified seed with 75%+ germination for ridge sowing.',
    seedNoteUr: 'پٹریوں پر کاشت کے لیے ۷ کلو تصدیق شدہ بُر اترا ہوا بیج (کم از کم ۷۵ فیصد اگاؤ) استعمال کریں۔',
    splitEn: [
      'Bed preparation: Full DAP + 1/2 SOP + 1/4 Urea.',
      '1st & 2nd Irrigation (30 & 50 days): Apply Urea in two equal splits.',
      'Flowering / Boll Formation (70–85 days): Remaining Urea + 1/2 SOP for heavy boll retention.',
    ],
    splitUr: [
      'کھیلیوں کی تیاری پر: پوری ڈی اے پی، آدھی پوٹاش اور چوتھائی یوریا ڈالیں۔',
      'پہلے اور دوسرے پانی پر (۳۰ تا ۵۰ دن): یوریا کی درمیانی اقساط لگائیں۔',
      'پھول اور ٹینڈے بنتے وقت (۷۰ تا ۸۵ دن): باقی یوریا اور باقی پوٹاش دیں تاکہ ٹینڈے مضبوط ہوں۔',
    ],
  },
  {
    id: 'maize',
    nameEn: 'Maize',
    nameUr: 'مکئی',
    seedKgPerAcre: 9,
    dapBagsPerAcre: 1.5,
    ureaBagsPerAcre: 2.5,
    sopBagsPerAcre: 0.75,
    irrigations: '7–9 Irrigations',
    irrigationsUr: '۷ سے ۹ آبپاشیاں',
    seedNoteEn: '8–10 kg hybrid seed per acre planted on ridges at 22 cm plant-to-plant spacing.',
    seedNoteUr: 'کھیلیوں پر کاشت کے لیے ۸ سے ۱۰ کلو ہائبرڈ بیج فی ایکڑ (پودے سے پودے کا فاصلہ ۹ انچ) رکھیں۔',
    splitEn: [
      'At sowing: Full DAP + Full SOP + 1/3 Urea.',
      'Knee-high stage (25–30 days): Apply 1/3 Urea along ridges before irrigation.',
      'Pre-tasseling stage (45–50 days): Apply final 1/3 Urea.',
    ],
    splitUr: [
      'بوائی کے وقت: پوری ڈی اے پی، پوٹاش اور تہائی یوریا ڈالیں۔',
      'فصل گھٹنے جتنی ہونے پر (۲۵ سے ۳۰ دن): دوسری قسط یوریا کھاد پانی سے پہلے دیں۔',
      'سٹا نکلنے سے قبل (۴۵ سے ۵۰ دن): آخری تہائی یوریا مکمل کریں۔',
    ],
  },
  {
    id: 'sugarcane',
    nameEn: 'Sugarcane',
    nameUr: 'گنا',
    seedKgPerAcre: 3200,
    dapBagsPerAcre: 2.0,
    ureaBagsPerAcre: 3.5,
    sopBagsPerAcre: 1.5,
    irrigations: '16–20 Irrigations',
    irrigationsUr: '۱۶ سے ۲۰ آبپاشیاں',
    seedNoteEn: '3,200 kg (~80 maunds) healthy two-budded or three-budded setts per acre treated with fungicide.',
    seedNoteUr: 'تقریباً ۳۲۰۰ کلو (۸۰ من) صحت مند، دو یا تین آنکھوں والے سمے پھپھوندی کش زہر لگا کر کاشت کریں۔',
    splitEn: [
      'In furrows at planting: Full DAP + Full SOP + 1/3 Urea.',
      'Tillering stage (45–60 days): Apply 1/3 Urea with light earthing-up.',
      'Grand growth / Monsoon onset (90–110 days): Apply final 1/3 Urea before heavy earthing-up.',
    ],
    splitUr: [
      'بوائی کے وقت سیاڑوں میں: پوری ڈی اے پی، پوٹاش اور ایک تہائی یوریا ڈالیں۔',
      'شگوفے نکلنے پر (۴۵ سے ۶۰ دن): دوسری قسط یوریا ڈال کر ہلکی مٹی چڑھائیں۔',
      'تیز بڑھوتری کے مرحلے پر (۹۰ سے ۱۱۰ دن): آخری تہائی یوریا کھاد دے کر مٹی چڑھا دیں۔',
    ],
  },
];

const FERTILITY_MULTIPLIER: Record<SoilFertility, number> = {
  low: 1.15,
  medium: 1.0,
  rich: 0.8,
};

const AREA_TO_ACRE: Record<AreaUnit, number> = {
  acre: 1,
  kanal: 0.125,
  hectare: 2.471,
};

function roundHalf(val: number): string {
  return (Math.round(val * 4) / 4).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
}

export function FertilizerCalculatorPage() {
  const { isUrdu, t } = useLanguage();

  const [cropId, setCropId] = useState<CropKey>('wheat');
  const [areaValue, setAreaValue] = useState<string>('5');
  const [unit, setUnit] = useState<AreaUnit>('acre');
  const [fertility, setFertility] = useState<SoilFertility>('medium');

  const activeCrop = useMemo(
    () => CROP_SPECS.find((c) => c.id === cropId) || CROP_SPECS[0],
    [cropId]
  );

  const numericArea = Math.max(0.1, Number.parseFloat(areaValue) || 1);
  const acres = numericArea * AREA_TO_ACRE[unit];
  const factor = FERTILITY_MULTIPLIER[fertility];

  const seedKg = Math.round(activeCrop.seedKgPerAcre * acres);
  const dapBags = activeCrop.dapBagsPerAcre * acres * factor;
  const ureaBags = activeCrop.ureaBagsPerAcre * acres * factor;
  const sopBags = activeCrop.sopBagsPerAcre * acres * factor;

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D3C7AE] pb-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
              {t('Precision Input Planner', 'بیج اور کھاد کا درست حساب')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              {t('Seed & Fertilizer Calculator', 'بیج اور کھاد کیلکولیٹر')}
            </h1>
            <p className="text-sm sm:text-base text-[#245746]">
              {t(
                'Estimate exact certified seed quantity, DAP, Urea, and SOP bags plus split watering schedule for your exact field size.',
                'اپنے رقبے اور زمین کی زرخیزی کے مطابق بیج، ڈی اے پی، یوریا اور پوٹاش کی صحیح مقدار اور اقساط کا شیڈول معلوم کریں۔'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#173F32] text-sm font-semibold hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors self-start"
          >
            <Printer className="w-4 h-4" />
            {t('Print / Save Plan', 'پلان پرنٹ یا محفوظ کریں')}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Input Controls */}
          <div className="lg:col-span-5 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#245746]">
                {t('Select Crop', 'فصل منتخب کریں')}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
                {CROP_SPECS.map((crop) => (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => setCropId(crop.id)}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold border text-start transition-colors ${
                      cropId === crop.id
                        ? 'bg-[#173F32] text-[#EDE6D6] border-[#173F32]'
                        : 'bg-[#EDE6D6] text-[#173F32] border-[#D3C7AE] hover:border-[#173F32]'
                    }`}
                  >
                    {isUrdu ? crop.nameUr : crop.nameEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="field-area" className="block text-xs font-semibold text-[#245746]">
                {t('Land Area & Unit', 'رقبہ اور پیمائش کی اکائی')}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  id="field-area"
                  type="number"
                  min="0.1"
                  step="0.5"
                  value={areaValue}
                  onChange={(e) => setAreaValue(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] text-sm font-semibold focus:outline-none focus:border-[#173F32] font-latin"
                />
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as AreaUnit)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] text-sm font-semibold focus:outline-none focus:border-[#173F32]"
                >
                  <option value="acre">{t('Acres', 'ایکڑ')}</option>
                  <option value="kanal">{t('Kanals (8 = 1 Acre)', 'کنال')}</option>
                  <option value="hectare">{t('Hectares', 'ہیکٹر')}</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1 print:hidden">
                {['1', '2', '5', '10', '25'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAreaValue(preset)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border font-latin ${
                      areaValue === preset
                        ? 'bg-[#173F32] text-[#EDE6D6] border-[#173F32]'
                        : 'bg-[#EDE6D6] text-[#245746] border-[#D3C7AE]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#245746]">
                {t('Soil Fertility Status', 'زمین کی زرخیزی کی حالت')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'low' as SoilFertility, en: 'Low (+15%)', ur: 'کمزور' },
                  { id: 'medium' as SoilFertility, en: 'Medium', ur: 'درمیانی' },
                  { id: 'rich' as SoilFertility, en: 'Rich (-20%)', ur: 'زرخیز' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFertility(opt.id)}
                    className={`px-2.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                      fertility === opt.id
                        ? 'bg-[#173F32] text-[#EDE6D6] border-[#173F32]'
                        : 'bg-[#EDE6D6] text-[#173F32] border-[#D3C7AE]'
                    }`}
                  >
                    {isUrdu ? opt.ur : opt.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] text-xs text-[#245746] leading-relaxed">
              {t(
                'Note: Calculations assume standard 50 kg fertilizer bags. Always verify soil phosphorus and potash via your local agricultural soil testing laboratory.',
                'نوٹ: تمام حساب ۵۰ کلوگرام کھاد کی بوری کے مطابق ہے۔ حتمی خوراک کے لیے مٹی کا تجزیہ ضرور کروائیں۔'
              )}
            </div>
          </div>

          {/* Calculated Output Card */}
          <div className="lg:col-span-7 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D3C7AE]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#173F32] text-[#EDE6D6] flex items-center justify-center">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-[#245746] font-semibold">
                    {t('Recommended Dose Summary', 'تجویز کردہ خوراک کا خلاصہ')}
                  </div>
                  <h2 className="font-display text-2xl font-bold">
                    {isUrdu ? activeCrop.nameUr : activeCrop.nameEn} —{' '}
                    <span className="font-latin text-xl">{roundHalf(acres)}</span>{' '}
                    {t('Acres', 'ایکڑ')}
                  </h2>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#173F32]/10 text-[#173F32]">
                <Droplets className="w-3.5 h-3.5" />
                {isUrdu ? activeCrop.irrigationsUr : activeCrop.irrigations}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 space-y-1">
                <div className="text-xs font-medium text-[#245746]">
                  {t('Certified Seed', 'معیاری بیج')}
                </div>
                <div className="font-mono text-2xl font-bold text-[#173F32] tabular-nums">
                  {seedKg.toLocaleString()}
                </div>
                <div className="text-xs text-[#245746]">
                  {t('kg total', 'کلوگرام کل')}
                </div>
              </div>

              <div className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 space-y-1">
                <div className="text-xs font-medium text-[#245746]">
                  {t('DAP Bags', 'ڈی اے پی')}
                </div>
                <div className="font-mono text-2xl font-bold text-[#173F32] tabular-nums">
                  {roundHalf(dapBags)}
                </div>
                <div className="text-xs text-[#245746]">
                  {t('50 kg bags', 'بوریاں (۵۰ کلو)')}
                </div>
              </div>

              <div className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 space-y-1">
                <div className="text-xs font-medium text-[#245746]">
                  {t('Urea Bags', 'یوریا کھاد')}
                </div>
                <div className="font-mono text-2xl font-bold text-[#173F32] tabular-nums">
                  {roundHalf(ureaBags)}
                </div>
                <div className="text-xs text-[#245746]">
                  {t('50 kg bags', 'بوریاں (۵۰ کلو)')}
                </div>
              </div>

              <div className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 space-y-1">
                <div className="text-xs font-medium text-[#245746]">
                  {t('SOP / Potash', 'پوٹاش (ایس او پی)')}
                </div>
                <div className="font-mono text-2xl font-bold text-[#173F32] tabular-nums">
                  {roundHalf(sopBags)}
                </div>
                <div className="text-xs text-[#245746]">
                  {t('50 kg bags', 'بوریاں (۵۰ کلو)')}
                </div>
              </div>
            </div>

            <div className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 flex items-start gap-3">
              <Sprout className="w-4 h-4 text-[#173F32] shrink-0 mt-1" />
              <div className="text-sm text-[#245746] leading-relaxed">
                <span className="font-semibold text-[#173F32]">
                  {t('Seed Note: ', 'بیج کی ہدایت: ')}
                </span>
                {isUrdu ? activeCrop.seedNoteUr : activeCrop.seedNoteEn}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold">
                {t('Recommended Fertilizer Split Schedule', 'کھاد دینے کا مرحلہ وار شیڈول')}
              </h3>
              <ul className="space-y-2.5">
                {(isUrdu ? activeCrop.splitUr : activeCrop.splitEn).map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-3.5 text-sm text-[#173F32]"
                  >
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#173F32] text-[#EDE6D6] shrink-0 mt-0.5">
                      0{i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3 print:hidden">
              <Link
                to="/call-agronomist"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                {t('Discuss Dose With Agronomist', 'ماہرِ زراعت سے کال پر مشورہ کریں')}
              </Link>
              <Link
                to="/weather"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#173F32] text-[#173F32] text-sm font-semibold hover:bg-[#173F32]/5 transition-colors"
              >
                {t('Check Spray & Rain Weather', 'سپرے اور بارش کا موسم چیک کریں')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

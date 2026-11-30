import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Calendar,
  Camera,
  CloudSun,
  Droplets,
  Mic,
  PhoneCall,
  Play,
  Sprout,
} from 'lucide-react';
import { LiveWeatherWidget } from '../../components/LiveWeatherWidget';
import { SafeImage } from '../../components/SafeImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { ZARAA_IMAGES } from '../../data/defaultZaraaData';
import {
  localizeCrop,
  localizeGalleryImage,
  localizeSeasonInfo,
  localizeVideo,
} from '../../data/urduContent';

export function HomePage() {
  const {
    settings,
    crops,
    galleryImages,
    videos,
    seasonalInfo,
    articles,
  } = useSiteData();
  const { isUrdu, t } = useLanguage();

  const [selectedCropIndex, setSelectedCropIndex] = useState(0);

  const featuredCrops = crops.filter((c) => c.featured).slice(0, 5);
  const rawCrops = featuredCrops.length > 0 ? featuredCrops : crops.slice(0, 5);
  const displayCrops = rawCrops.map((c) => localizeCrop(c, isUrdu));
  const activeCrop = displayCrops[selectedCropIndex] || displayCrops[0];

  const localizedGallery = galleryImages.map((img) => localizeGalleryImage(img, isUrdu));
  const localizedVideos = videos.map((v) => localizeVideo(v, isUrdu));

  const displaySeasons = seasonalInfo.map((s) => localizeSeasonInfo(s, isUrdu));

  return (
    <div className="bg-[#EDE6D6] text-[#173F32]">
      {/* 1. Refined Full-Bleed HD Farmland Hero Banner */}
      <section className="relative w-full overflow-hidden bg-[#0F2B22] text-[#F3ECE0] min-h-[460px] sm:min-h-[520px] lg:min-h-[560px] flex items-center border-b border-[#D3C7AE]">
        {/* Unobstructed Crisp HD Background Photo */}
        <div className="absolute inset-0">
          <SafeImage
            src={settings.heroImageUrl || ZARAA_IMAGES.hero}
            alt="ZARAA green irrigated farmland landscape"
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
          {/* Directional Scrim: protects text readability on start side while preserving full HD clarity across the field */}
          <div
            className={`absolute inset-0 ${
              isUrdu
                ? 'bg-gradient-to-l from-[#0F2B22]/92 via-[#0F2B22]/60 to-transparent'
                : 'bg-gradient-to-r from-[#0F2B22]/92 via-[#0F2B22]/60 to-transparent'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F2B22]/45 via-transparent to-[#0F2B22]/15" />
        </div>

        {/* Centered Editorial Foreground + Live Weather Card */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-end">
            <div className="lg:col-span-7 max-w-2xl space-y-5">
              <p
                className={`text-xs sm:text-sm font-semibold text-[#EDE6D6]/90 ${
                  isUrdu ? '' : 'tracking-widest uppercase'
                }`}
              >
                {t('SMART AGRICULTURE • POWERED BY AI', 'جدید زراعت • مصنوعی ذہانت سے آراستہ')}
              </p>

              <h1
                className="font-display font-semibold tracking-tight text-[#F3ECE0] drop-shadow-[0_2px_14px_rgba(15,43,34,0.45)]"
                style={{
                  fontSize: isUrdu
                    ? 'clamp(2.15rem, 3.8vw, 3.25rem)'
                    : 'clamp(2.5rem, 4.8vw, 4.15rem)',
                  lineHeight: isUrdu ? 1.68 : 1.08,
                }}
              >
                {isUrdu ? (
                  <>
                    <span className="block">سمجھداری سے کاشت کریں۔</span>
                    <span className="block">بہتر کھیتی کریں۔</span>
                    <span className="block">زیادہ پیداوار حاصل کریں۔</span>
                  </>
                ) : settings.heroHeading === 'Grow Smarter. Farm Better. Harvest More.' ||
                  settings.heroHeading === 'Intelligent Crop Care & Practical Field Guidance' ? (
                  <>
                    <span className="block">Grow Smarter.</span>
                    <span className="block">Farm Better.</span>
                    <span className="block">Harvest More.</span>
                  </>
                ) : (
                  settings.heroHeading
                )}
              </h1>

              <p className="text-base sm:text-lg text-[#EDE6D6]/95 leading-relaxed max-w-xl drop-shadow-[0_1px_8px_rgba(15,43,34,0.45)]">
                {t(
                  settings.heroSubheading &&
                    settings.heroSubheading !==
                      'Complete crop cultivation guides, instant leaf disease screening, seasonal planting calendars, irrigation and fertilizer schedules, and hands-free voice farming help.'
                    ? settings.heroSubheading
                    : 'Your intelligent farming companion. Get AI-powered crop guidance, instant plant disease detection, seasonal farming calendars, irrigation recommendations, and expert agricultural support — all in one place.',
                  'آپ کا ذہین زرعی ساتھی۔ فصلوں کی مکمل رہنمائی، پتوں کی بیماریوں کی فوری تشخیص، موسمی زرعی کیلنڈر، آبپاشی کے مشورے اور ماہر زرعی مدد — سب ایک ہی جگہ حاصل کریں۔'
                )}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Link
                  to={settings.heroCtaLink || '/crops'}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-sm font-semibold hover:bg-[#F3ECE0] transition-colors shadow-md"
                >
                  <span>
                    {t(
                      settings.heroCtaText || 'Explore Crop Library',
                      'فصلوں کی لائبریری دیکھیں'
                    )}
                  </span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
                <Link
                  to="/disease-detection"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#173F32]/90 border border-[#EDE6D6]/40 text-[#F3ECE0] text-sm font-semibold hover:bg-[#173F32] transition-colors shadow-md"
                >
                  <Camera className="w-4 h-4" />
                  <span>{t('Scan Crop Leaf', 'پتے کی بیماری جانچیں')}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 lg:flex lg:justify-end">
              <LiveWeatherWidget variant="hero" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Single Horizontal 4-Item Summary Bar Directly Below Hero Banner */}
      <section className="bg-[#F3ECE0] border-b border-[#D3C7AE]" aria-label="Platform Quick Highlights">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#D3C7AE]">
            <Link
              to="/crops"
              className="py-5 sm:py-6 lg:pe-6 flex items-center justify-between gap-4 group"
            >
              <div>
                <div className="font-mono text-2xl font-bold tabular-nums text-[#173F32]">
                  {crops.length}
                </div>
                <div className="text-sm font-medium text-[#245746] mt-0.5 group-hover:text-[#173F32] transition-colors">
                  {t('Detailed Crop Guides', 'تفصیلی فصل رہنمائی')}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#245746] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </Link>

            <Link
              to="/knowledge-center"
              className="py-5 sm:py-6 lg:px-6 flex items-center justify-between gap-4 group"
            >
              <div>
                <div className="font-mono text-2xl font-bold tabular-nums text-[#173F32]">
                  {articles.length}
                </div>
                <div className="text-sm font-medium text-[#245746] mt-0.5 group-hover:text-[#173F32] transition-colors">
                  {t('Urdu & English Articles', 'اردو و انگریزی مضامین')}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#245746] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </Link>

            <Link
              to="/disease-detection"
              className="py-5 sm:py-6 lg:px-6 flex items-center justify-between gap-4 group"
            >
              <div>
                <div className="font-display text-xl font-semibold text-[#173F32]">
                  {t('Leaf Vision AI', 'پتے کا معائنہ')}
                </div>
                <div className="text-sm text-[#245746] mt-0.5">
                  {t('Instant symptom scan', 'بیماری کی فوری شناخت')}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#245746] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </Link>

            <Link
              to="/crop-calendar"
              className="py-5 sm:py-6 lg:ps-6 flex items-center justify-between gap-4 group"
            >
              <div>
                <div className="font-display text-xl font-semibold text-[#173F32]">
                  {t('Rabi & Kharif', 'ربیع اور خریف')}
                </div>
                <div className="text-sm text-[#245746] mt-0.5">
                  {t('12-month calendar', '12 ماہ کا زرعی کیلنڈر')}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#245746] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2B. Core Platform Features Grid */}
      <section className="py-12 lg:py-14 border-b border-[#D3C7AE]" aria-label="Platform Features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#245746]">
              {t('Platform Features', 'پلیٹ فارم کی نمایاں خصوصیات')}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              {t('Everything You Need for Smarter Farming', 'سمارٹ کاشتکاری کے لیے مکمل زرعی سہولیات')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                to: '/crops',
                icon: Sprout,
                tag: t('Guidance', 'رہنمائی'),
                title: t('Smart Crop Guidance', 'فصلوں کی ذہین رہنمائی'),
                desc: t(
                  'Get complete crop cultivation guides, planting instructions, and expert care recommendations.',
                  'فصلوں کی مکمل کاشت، بوائی کے طریقے اور ماہرانہ دیکھ بھال کی جامع ہدایات حاصل کریں۔'
                ),
              },
              {
                num: '02',
                to: '/disease-detection',
                icon: Camera,
                tag: t('AI Vision', 'اے آئی ویژن'),
                title: t('AI Disease Detection', 'اے آئی بیماری کی تشخیص'),
                desc: t(
                  'Upload a leaf image and identify potential crop diseases with AI-powered screening.',
                  'متاثرہ پتے کی تصویر اپلوڈ کریں اور اے آئی کی مدد سے فصلوں کی ممکنہ بیماریوں کی فوری شناخت کریں۔'
                ),
              },
              {
                num: '03',
                to: '/crop-calendar',
                icon: Calendar,
                tag: t('Planning', 'منصوبہ بندی'),
                title: t('Smart Farming Calendar', 'سمارٹ زرعی کیلنڈر'),
                desc: t(
                  'Stay updated with seasonal planting schedules and important farming activities.',
                  'موسمی بوائی کے شیڈول اور سال بھر کے اہم زرعی کاموں سے بروقت باخبر رہیں۔'
                ),
              },
              {
                num: '04',
                to: '/water-management',
                icon: Droplets,
                tag: t('Water & Soil', 'پانی اور مٹی'),
                title: t('Irrigation & Fertilizer Guide', 'آبپاشی اور کھاد کی رہنمائی'),
                desc: t(
                  'Get practical recommendations for proper watering and fertilizer management.',
                  'فصلوں کو درست وقت پر پانی لگانے اور متوازن کھاد کے انتظام کے عملی مشورے حاصل کریں۔'
                ),
              },
              {
                num: '05',
                to: '/knowledge-center',
                icon: BookOpen,
                tag: t('Education', 'تعلیم'),
                title: t('Farmer Education', 'کسانوں کی تعلیم'),
                desc: t(
                  'Learn modern farming techniques and improve your agricultural knowledge.',
                  'جدید کاشتکاری کے طریقے سیکھیں اور اپنے زرعی علم میں اضافہ کریں۔'
                ),
              },
              {
                num: '06',
                to: '/calculator',
                icon: Calculator,
                tag: t('Calculator', 'کیلکولیٹر'),
                title: t('Seed & Fertilizer Calculator', 'بیج اور کھاد کیلکولیٹر'),
                desc: t(
                  'Calculate exact certified seed kg, DAP, Urea, and SOP bags plus watering stages for your acreage.',
                  'اپنے رقبے کے مطابق بیج کی مقدار، ڈی اے پی، یوریا اور پوٹاش کھاد کا درست حساب معلوم کریں۔'
                ),
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <Link
                  key={feat.num}
                  to={feat.to}
                  className="group bg-[#F3ECE0] border border-[#D3C7AE] hover:border-[#173F32] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all hover:shadow-sm"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs font-semibold text-[#245746] flex items-center gap-2">
                        <span className="font-mono text-[#173F32]">{feat.num}</span>
                        <span aria-hidden="true">·</span>
                        <span>{feat.tag}</span>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] flex items-center justify-center text-[#173F32] group-hover:bg-[#173F32] group-hover:text-[#EDE6D6] transition-colors shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-display text-xl font-semibold text-[#173F32] group-hover:underline underline-offset-4">
                        {feat.title}
                      </h3>
                      <p className="text-sm text-[#245746] leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#D3C7AE]/70 flex items-center justify-between text-xs font-semibold text-[#173F32]">
                    <span>{t('Explore Feature', 'تفصیل دیکھیں')}</span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Unboxed Editorial 5-Crop Explorer */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#245746]">
                {t('Core Field Crops', 'پاکستان کی 5 اہم فصلیں')}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                {t('Crop Cultivation Library', 'فصلوں کی مکمل رہنمائی')}
              </h2>
            </div>
            <Link
              to="/crops"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#173F32] hover:underline underline-offset-4 self-start md:self-auto"
            >
              {t('Browse All Crops', 'تمام فصلیں دیکھیں')}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>

          {/* Clean Underlined Editorial Crop Selector */}
          <div className="border-b border-[#D3C7AE] flex items-center gap-6 overflow-x-auto">
            {displayCrops.map((crop, idx) => {
              const selected = idx === selectedCropIndex;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => setSelectedCropIndex(idx)}
                  className={`pb-3.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    selected
                      ? 'border-[#173F32] text-[#173F32]'
                      : 'border-transparent text-[#245746]/75 hover:text-[#173F32]'
                  }`}
                >
                  {crop.name}
                </button>
              );
            })}
          </div>

          {activeCrop && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:min-h-[380px] rounded-2xl overflow-hidden bg-[#D3C7AE]">
                <SafeImage
                  src={activeCrop.imageUrl}
                  alt={activeCrop.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-6 py-2 flex flex-col justify-between space-y-8">
                <div className="space-y-5">
                  <div className="text-xs font-medium text-[#245746] flex items-center gap-2">
                    <span>{activeCrop.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCrop.season}</span>
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                    {activeCrop.name}
                  </h3>
                  <p className="text-base text-[#245746] leading-relaxed">
                    {activeCrop.introduction}
                  </p>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#D3C7AE]">
                    <div>
                      <dt className="text-xs font-medium text-[#245746]">
                        {t('Sowing Window', 'بوائی کا وقت')}
                      </dt>
                      <dd className="text-sm font-semibold text-[#173F32] mt-1">
                        {activeCrop.sowingSeason}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-[#245746]">
                        {t('Growing Duration', 'پکنے کا دورانیہ')}
                      </dt>
                      <dd className="text-sm font-semibold text-[#173F32] mt-1 tabular-nums">
                        {activeCrop.growingDuration}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium text-[#245746]">
                        {t('Soil Requirement', 'زمین کی نوعیت')}
                      </dt>
                      <dd className="text-sm text-[#173F32] mt-1">
                        {activeCrop.soilRequirements}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <Link
                    to={`/crops/${activeCrop.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] transition-colors"
                  >
                    <span>{t(`Read ${activeCrop.name} Guide`, `${activeCrop.name} کی مکمل رہنمائی`)}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Deep Forest Green Architectural AI Farming Suite (Compact & Balanced) */}
      <section className="py-10 lg:py-14 bg-[#173F32] text-[#EDE6D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-[#EDE6D6]/15 pb-5">
            <div className="space-y-1 max-w-2xl">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#EDE6D6]/70">
                {t('AI Agronomic Intelligence', 'جدید اے آئی زرعی سہولیات')}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                {t('Practical AI Tools Built for the Field', 'کھیتی باڑی کے تین اے آئی ٹولز')}
              </h2>
            </div>
            <p className="text-sm text-[#EDE6D6]/75 max-w-sm">
              {t(
                'Real-time plant pathology vision, hands-free voice guide, and live voice agronomy calls.',
                'تصویر سے بیماری کی پہچان، اردو وائس گائیڈ اور براہِ راست صوتی مشورہ ایک ساتھ۔'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Marquee Feature: Disease Detection */}
            <div className="lg:col-span-7 flex flex-col bg-[#0F2B22] rounded-2xl overflow-hidden border border-[#EDE6D6]/12">
              <div className="h-52 sm:h-60 overflow-hidden shrink-0">
                <SafeImage
                  src={ZARAA_IMAGES.diseaseInspection}
                  alt="Crop leaf inspection for AI disease detection"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#EDE6D6]/70">
                    {t('01 · Vision Diagnostics', '01 · تصویر سے بیماری کی پہچان')}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold">
                    {t('AI Crop Disease Detection', 'فصل کی بیماری کی اے آئی تشخیص')}
                  </h3>
                  <p className="text-sm text-[#EDE6D6]/80 leading-relaxed">
                    {t(
                      'Upload a close-up leaf photo to screen for wheat rust, rice blast, cotton leaf curl, or nutrient stress with prevention and treatment guidance.',
                      'متاثرہ پتے کی تصویر اپلوڈ کریں اور گندم کا زنگ، دھان کا جھلساؤ یا کیڑوں کی علامات و علاج فوراً معلوم کریں۔'
                    )}
                  </p>
                </div>
                <div className="pt-1">
                  <Link
                    to="/disease-detection"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-sm font-semibold hover:bg-[#E2D8C3] transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    {t('Upload Leaf Photo', 'پتے کی تصویر اپلوڈ کریں')}
                  </Link>
                </div>
              </div>
            </div>

            {/* Cohesive Hairline-Divided Right Column */}
            <div className="lg:col-span-5 bg-[#0F2B22] rounded-2xl border border-[#EDE6D6]/12 divide-y divide-[#EDE6D6]/12 flex flex-col justify-between">
              <Link
                to="/voice-guide"
                className="flex-1 p-5 sm:p-6 flex flex-col justify-center gap-3 group hover:bg-[#173F32]/50 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-[#EDE6D6]/70">
                    <span>{t('02 · Hands-Free Audio', '02 · بول کر رہنمائی حاصل کریں')}</span>
                    <Mic className="w-4 h-4" />
                  </div>
                  <h3 className="font-display text-xl font-semibold">
                    {t('Voice Farming Guide', 'اردو اور انگریزی وائس گائیڈ')}
                  </h3>
                  <p className="text-sm text-[#EDE6D6]/80 leading-relaxed">
                    {t(
                      'Speak questions about seed rate, urea and DAP timing, and integrated pest management from your field.',
                      'بیج کی مقدار، یوریا و ڈی اے پی کھاد اور کیڑوں سے بچاؤ کے بارے میں بول کر اردو یا انگریزی میں جواب سنیں۔'
                    )}
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#EDE6D6] group-hover:underline underline-offset-4">
                  {t('Open Voice Guide', 'وائس گائیڈ کھولیں')}
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </Link>

              <Link
                to="/call-agronomist"
                className="flex-1 p-5 sm:p-6 flex flex-col justify-center gap-3 group hover:bg-[#173F32]/50 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-[#EDE6D6]/70">
                    <span>{t('03 · Live Voice Call', '03 · براہِ راست صوتی کال')}</span>
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <h3 className="font-display text-xl font-semibold">
                    {t('Call an Agronomist', 'ماہرِ زراعت کو کال کریں')}
                  </h3>
                  <p className="text-sm text-[#EDE6D6]/80 leading-relaxed">
                    {t(
                      'Start a real-time WebRTC voice consultation directly with our AI agricultural advisor for hands-free field guidance.',
                      'کھیت میں کام کے دوران ہمارے اے آئی ماہرِ زراعت سے براہِ راست صوتی کال پر فوری مشورہ حاصل کریں۔'
                    )}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#EDE6D6] group-hover:underline underline-offset-4">
                    {t('Start Voice Call', 'صوتی کال شروع کریں')}
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Field Visuals: Photography Gallery & Narrated Farming Videos */}
      <section className="py-12 lg:py-16 bg-[#F3ECE0] border-b border-[#D3C7AE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          {/* Photography Mosaic */}
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#245746]">
                  {t('Field Photography', 'کھیتوں کی حقیقی تصاویر')}
                </p>
                <h2 className="font-display text-3xl font-semibold">
                  {t('Crop & Irrigation Gallery', 'فصلوں اور آبپاشی کی گیلری')}
                </h2>
              </div>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173F32] hover:underline underline-offset-4"
              >
                {t('Open Full Gallery', 'مکمل گیلری دیکھیں')}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {localizedGallery[0] && (
                <Link
                  to="/gallery"
                  className="md:col-span-6 group relative rounded-2xl overflow-hidden aspect-[4/3] md:aspect-auto md:min-h-[340px]"
                >
                  <SafeImage
                    src={localizedGallery[0].imageUrl}
                    alt={localizedGallery[0].title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F2B22]/90 via-[#0F2B22]/45 to-transparent p-6 text-[#EDE6D6]">
                    <div className="text-xs opacity-80">{localizedGallery[0].category}</div>
                    <div className="font-display text-xl font-semibold mt-0.5">{localizedGallery[0].title}</div>
                  </div>
                </Link>
              )}
              <div className="md:col-span-6 grid grid-cols-2 gap-4">
                {localizedGallery.slice(1, 5).map((img) => (
                  <Link
                    key={img.id}
                    to="/gallery"
                    className="group relative rounded-xl overflow-hidden aspect-[4/3]"
                  >
                    <SafeImage
                      src={img.imageUrl}
                      alt={img.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F2B22]/90 via-[#0F2B22]/35 to-transparent p-3.5 text-[#EDE6D6]">
                      <div className="text-[11px] opacity-80">{img.category}</div>
                      <div className="text-sm font-semibold truncate">{img.title}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Practical Farming Videos (Clean Unboxed Frames) */}
          <div className="pt-14 border-t border-[#D3C7AE] space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#245746]">
                  {t('Video Library · Narrated Guides', 'زرعی ویڈیو لائبریری')}
                </p>
                <h2 className="font-display text-3xl font-semibold">
                  {t('Practical Farming Videos', 'عملی زرعی ویڈیو گائیڈز')}
                </h2>
              </div>
              <Link
                to="/videos"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173F32] hover:underline underline-offset-4"
              >
                {t('Watch All Videos', 'تمام ویڈیوز دیکھیں')}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {localizedVideos.slice(0, 3).map((vid) => {
                const url = (vid.videoUrl || '').trim();
                const isDirectVideo =
                  Boolean(url) && !url.includes('youtube.com') && !url.includes('youtu.be');
                return (
                  <Link
                    key={vid.id}
                    to={`/videos?play=${encodeURIComponent(vid.id)}`}
                    className="group flex flex-col space-y-3"
                  >
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-[#0F2B22]">
                      {isDirectVideo ? (
                        <video
                          src={url}
                          poster={vid.thumbnailUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <SafeImage
                          src={vid.thumbnailUrl}
                          alt={vid.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-[#0F2B22]/15 group-hover:bg-[#0F2B22]/30 transition-colors flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-[#EDE6D6]/95 text-[#173F32] flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 ms-0.5" />
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-xs text-[#245746] flex items-center gap-2">
                        <span>{vid.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-latin text-xs">{vid.duration}</span>
                      </div>
                      <h3 className="font-display text-xl font-semibold group-hover:underline underline-offset-4">
                        {vid.title}
                      </h3>
                      <p className="text-sm text-[#245746] line-clamp-2">{vid.description}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Seasonal Calendar & Field Agronomy Pillars (Compact Hairline Architecture) */}
      <section className="py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Seasonal Windows */}
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#245746]">
                  {t('Seasonal Planning', 'موسمی زرعی منصوبہ بندی')}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                  {t('Regional Crop Seasons', 'کاشتکاری کے موسم')}
                </h2>
              </div>

              <div className="divide-y divide-[#D3C7AE] border-y border-[#D3C7AE]">
                {displaySeasons.map((s) => (
                  <div key={s.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold">{s.seasonName}</h3>
                      <span className="font-mono text-xs text-[#245746] shrink-0">{s.months}</span>
                    </div>
                    <p className="text-xs text-[#245746] leading-relaxed line-clamp-2">{s.summary}</p>
                    <div className="text-xs font-semibold text-[#173F32]">{s.keyCrops}</div>
                  </div>
                ))}
              </div>

              <Link
                to="/crop-calendar"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#173F32] hover:underline underline-offset-4"
              >
                <Calendar className="w-4 h-4" />
                {t('Open 12-Month Crop Calendar', '12 ماہ کا مکمل کیلنڈر دیکھیں')}
              </Link>
            </div>

            {/* Right: Numbered Farm Management Pillars */}
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#245746]">
                  {t('Field Operations', 'میدانی انتظام')}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                  {t('Water, Nutrient & Crop Stewardship', 'پانی، کھاد اور فصل کی دیکھ بھال')}
                </h2>
              </div>

              <div className="divide-y divide-[#D3C7AE] border-y border-[#D3C7AE]">
                {[
                  {
                    num: '01',
                    to: '/water-management',
                    title: t('Water Management', 'پانی کا جدید انتظام'),
                    desc: t(
                      'Drip and sprinkler systems, laser land leveling, moisture conservation, and critical crop watering stages.',
                      'ڈرپ اور فوارہ آبپاشی، لیزر لیولنگ اور فصل کے اہم مراحل پر پانی لگانے کا طریقہ۔'
                    ),
                  },
                  {
                    num: '02',
                    to: '/fertilizer-management',
                    title: t('Fertilizer Management', 'کھاد کا متوازن استعمال'),
                    desc: t(
                      'Soil testing fundamentals, organic vs. mineral nutrition, and split NPK application schedules.',
                      'مٹی کا تجزیہ، دیسی و کیمیائی کھاد اور نائٹروجن، فاسفورس و پوٹاش کا صحیح وقت۔'
                    ),
                  },
                  {
                    num: '03',
                    to: '/crop-management',
                    title: t('Crop Lifecycle Management', 'فصل کی مکمل دیکھ بھال'),
                    desc: t(
                      'Complete field guidance from seed treatment and germination to integrated weed control and safe grain storage.',
                      'زمین کی تیاری، بیج کو زہر لگانے، جڑی بوٹیوں کی تلفی اور محفوظ ذخیرہ اندوزی کے مراحل۔'
                    ),
                  },
                ].map((item) => (
                  <Link
                    key={item.num}
                    to={item.to}
                    className="group py-4 px-3 -mx-3 rounded-xl hover:bg-[#F3ECE0] transition-colors flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <span className="font-mono text-sm font-semibold text-[#245746] pt-0.5">
                        {item.num}
                      </span>
                      <div className="space-y-1">
                        <h3 className="font-display text-lg sm:text-xl font-semibold group-hover:underline underline-offset-4">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#245746] leading-relaxed max-w-xl">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#245746] shrink-0 mt-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Practical Field Utilities: Seed/Fertilizer Calculator & Live Weather Spray Advisor */}
          <div className="pt-8 border-t border-[#D3C7AE] grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link
              to="/calculator"
              className="group bg-[#F3ECE0] border border-[#D3C7AE] hover:border-[#173F32] rounded-2xl p-6 flex items-start justify-between gap-4 transition-colors"
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#245746]">
                  <Calculator className="w-4 h-4" />
                  <span>{t('Interactive Field Tool', 'میدانی حساب کتاب')}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold group-hover:underline underline-offset-4">
                  {t('Seed & Fertilizer Calculator', 'بیج اور کھاد کیلکولیٹر')}
                </h3>
                <p className="text-sm text-[#245746] leading-relaxed">
                  {t(
                    'Calculate exact certified seed kg, DAP, Urea, and SOP bags plus split watering schedule for your exact acreage.',
                    'اپنے رقبے کے مطابق بیج، ڈی اے پی، یوریا اور پوٹاش کی صحیح بوریاں اور کھاد دینے کا شیڈول معلوم کریں۔'
                  )}
                </p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-[#173F32] shrink-0 mt-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>

            <Link
              to="/weather"
              className="group bg-[#173F32] text-[#EDE6D6] rounded-2xl p-6 flex items-start justify-between gap-4 hover:bg-[#0F2B22] transition-colors"
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#EDE6D6]/75">
                  <CloudSun className="w-4 h-4" />
                  <span>{t('Live District Forecast', 'موسم کی تازہ صورتحال')}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold group-hover:underline underline-offset-4">
                  {t('Weather & Spray Advisor', 'موسم اور سپرے ایڈوائزر')}
                </h3>
                <p className="text-sm text-[#EDE6D6]/85 leading-relaxed">
                  {t(
                    'Check live wind speed, rain risk, humidity, and safe spray or irrigation windows across major agricultural districts.',
                    'اپنے ضلع میں ہوا کی رفتار، بارش کا امکان اور فصل پر سپرے یا آبپاشی کا محفوظ وقت براہِ راست چیک کریں۔'
                  )}
                </p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-[#EDE6D6] shrink-0 mt-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

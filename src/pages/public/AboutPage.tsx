import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Camera, Droplets, Mic, Sprout } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { ZARAA_IMAGES } from '../../data/defaultZaraaData';

export function AboutPage() {
  const { settings } = useSiteData();
  const { t } = useLanguage();

  const pillars = [
    {
      icon: Sprout,
      title: t('Regionally Grounded Crops', 'علاقائی فصلوں کی مکمل رہنمائی'),
      desc: t(
        'Detailed sowing, irrigation, NPK, and pest protocols tailored for staple and cash crops.',
        'گندم، چاول، کپاس، مکئی اور گنے کی کاشت، آبپاشی، کھاد اور کیڑوں سے بچاؤ کی تفصیلی ہدایات۔'
      ),
    },
    {
      icon: Camera,
      title: t('Responsible AI Vision', 'ذمہ دار اے آئی معائنہ'),
      desc: t(
        'Leaf image screening that explicitly communicates confidence and uncertainty warnings.',
        'پتے کی تصویر سے بیماری کی ابتدائی شناخت اور ماہرانہ مشورے کی بروقت آگاہی۔'
      ),
    },
    {
      icon: Mic,
      title: t('Urdu & English Voice', 'اردو اور انگریزی وائس گائیڈ'),
      desc: t(
        'Accessible hands-free voice questions and audio responses for every literacy level.',
        'بول کر سوال پوچھنے اور آواز میں جواب سننے کی آسان سہولت۔'
      ),
    },
    {
      icon: Droplets,
      title: t('Soil & Water Stewardship', 'مٹی اور پانی کا تحفظ'),
      desc: t(
        'Encouraging lab soil testing, drip efficiency, and Integrated Pest Management.',
        'مٹی کے تجزیے، ڈرپ آبپاشی اور کیڑوں کے مربوط انسداد کا فروغ۔'
      ),
    },
  ];

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
              {t(`About ${settings.siteName}`, 'زراعت پلیٹ فارم کا تعارف')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {t(settings.aboutHeading, 'حقیقی کھیتوں کے لیے سائنسی زرعی رہنمائی')}
            </h1>
            <p className="text-[#245746] leading-relaxed text-base">
              {t(
                settings.aboutContent,
                'زراعت جدید مصنوعی ذہانت اور تجربہ کار زرعی اصولوں کو یکجا کرتا ہے تاکہ ہر کسان کو بروقت اور قابل عمل رہنمائی مل سکے۔'
              )}
            </p>
            <p className="text-[#245746] leading-relaxed text-base">
              {t(
                'Our platform combines verified crop agronomy manuals for Wheat, Rice, Cotton, Maize, and Sugarcane with real-time AI diagnostics, bilingual voice accessibility, and practical agricultural advisory.',
                'ہمارا پلیٹ فارم گندم، چاول، کپاس، مکئی اور گنے کی مستند کاشتکاری کتابچوں کو فوری اے آئی تشخیص اور آواز کے ذریعے رہنمائی کے ساتھ یکجا کرتا ہے۔'
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/crops"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22]"
              >
                {t('Explore Crop Library', 'فصلوں کی لائبریری دیکھیں')}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#173F32] text-[#173F32] text-sm font-semibold hover:bg-[#173F32]/5"
              >
                {t('Contact Our Team', 'ہماری ٹیم سے رابطہ کریں')}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#D3C7AE] aspect-[4/3]">
              <SafeImage
                src={ZARAA_IMAGES.diseaseInspection}
                alt={t('Agronomists examining crop health in sunlit field', 'کھیت میں فصل کی صحت کا معائنہ')}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-[#173F32] text-[#EDE6D6] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-display text-lg font-bold">{item.title}</h2>
                <p className="text-sm text-[#245746] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-[#173F32] text-[#EDE6D6] rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl font-bold">
              {t('Farmer Knowledge Hub', 'کسانوں کا علمی مرکز')}
            </h2>
            <p className="text-sm text-[#EDE6D6]/85">
              {t(
                'Browse foundational guides covering soil preparation, seed selection, organic practices, and post-harvest storage.',
                'زمین کی تیاری، بیج کے انتخاب، نامیاتی کھاد اور محفوظ ذخیرہ اندوزی پر مکمل مضامین پڑھیں۔'
              )}
            </p>
          </div>
          <Link
            to="/knowledge-center"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#EDE6D6] text-[#173F32] text-sm font-semibold hover:bg-[#D3C7AE] whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            {t('Visit Knowledge Center', 'علمی مرکز کھولیں')}
          </Link>
        </div>
      </div>
    </div>
  );
}

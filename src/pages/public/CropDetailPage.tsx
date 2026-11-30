import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Check, Clock, Droplets, FlaskConical, Leaf, ShieldAlert, Sprout, Sun } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { localizeCrop } from '../../data/urduContent';
import { toggleSavedItem } from '../../services/firestoreService';

export function CropDetailPage() {
  const { slug } = useParams();
  const { crops } = useSiteData();
  const { user } = useAuth();
  const { isUrdu, t } = useLanguage();
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState('');

  const rawCrop = crops.find((c) => c.slug === slug || c.id === slug);
  const crop = rawCrop ? localizeCrop(rawCrop, isUrdu) : undefined;

  if (!crop) {
    return (
      <div className="bg-[#EDE6D6] text-[#173F32] py-20">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
          <h1 className="font-display text-3xl font-bold">
            {t('Crop Guide Not Found', 'فصل کی رہنمائی دستیاب نہیں')}
          </h1>
          <p className="text-[#245746]">
            {t('The requested crop record may be unpublished or unavailable.', 'مطلوبہ فصل کا ریکارڈ فی الحال دستیاب نہیں ہے۔')}
          </p>
          <Link
            to="/crops"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            {t('Back to Crop Library', 'فصلوں کی لائبریری پر واپس جائیں')}
          </Link>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    if (!user) {
      setNotice(t('Please sign in to save this crop.', 'اس فصل کو محفوظ کرنے کے لیے لاگ ان کریں۔'));
      return;
    }
    const status = await toggleSavedItem({
      userId: user.uid,
      cropId: crop.id,
      cropName: crop.name,
      slug: crop.slug,
      imageUrl: crop.imageUrl,
      itemType: 'crop',
    });
    setSaved(status);
    setNotice(
      status
        ? t('Crop added to your saved items.', 'فصل محفوظ فہرست میں شامل کر دی گئی ہے۔')
        : t('Crop removed from saved items.', 'فصل محفوظ فہرست سے ہٹا دی گئی ہے۔')
    );
  };

  const sections = [
    { icon: Sun, title: t('Suitable Climate', 'موزوں آب و ہوا'), content: crop.climate },
    { icon: Leaf, title: t('Soil Requirements', 'زمین کی نوعیت'), content: crop.soilRequirements },
    { icon: Clock, title: t('Sowing Season', 'بوائی کا موسم'), content: crop.sowingSeason },
    { icon: Sprout, title: t('Seed Selection', 'بیج کا انتخاب'), content: crop.seedSelection },
    { icon: Leaf, title: t('Land Preparation', 'زمین کی تیاری'), content: crop.landPreparation },
    { icon: Droplets, title: t('Irrigation Schedule', 'آبپاشی کا شیڈول'), content: crop.irrigationSchedule },
    { icon: FlaskConical, title: t('Fertilizer Information', 'کھاد کی تفصیل'), content: crop.fertilizerInfo },
    { icon: ShieldAlert, title: t('Common Pests & Diseases', 'عام بیماریاں اور کیڑے'), content: crop.commonPestsDiseases },
    { icon: ShieldAlert, title: t('Disease Prevention', 'بیماریوں سے بچاؤ'), content: crop.diseasePrevention },
    { icon: Sprout, title: t('Harvesting Information', 'کٹائی اور گہائی'), content: crop.harvestingInfo },
  ];

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/crops"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#173F32] hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            {t('Back to Crop Library', 'فصلوں کی لائبریری')}
          </Link>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22]"
          >
            {saved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            {saved ? t('Saved Guide', 'محفوظ شدہ') : t('Save Crop Guide', 'فصل محفوظ کریں')}
          </button>
        </div>

        {notice && (
          <div className="bg-[#F3ECE0] border border-[#173F32]/30 rounded-xl px-4 py-3 text-sm">
            {notice}
          </div>
        )}

        {/* Top Summary Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#D3C7AE] aspect-[4/3] lg:aspect-auto">
            <SafeImage
              src={crop.imageUrl}
              alt={crop.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-[#245746] flex items-center gap-2">
                <span>{crop.category}</span>
                <span aria-hidden="true">·</span>
                <span>{t(`Season: ${crop.season}`, `موسم: ${crop.season}`)}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold">{crop.name}</h1>
              <p className="text-[#245746] leading-relaxed">{crop.introduction}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#D3C7AE]">
              <div>
                <div className="text-xs text-[#245746]">
                  {t('Estimated Growing Duration', 'پکنے کا اندازاً دورانیہ')}
                </div>
                <div className="font-semibold text-base tabular-nums mt-1">
                  {crop.growingDuration}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#245746]">
                  {t('Primary Cropping Window', 'بنیادی کاشت کا موسم')}
                </div>
                <div className="font-semibold text-base mt-1">{crop.season}</div>
              </div>
            </div>
          </div>
        </div>

        {/* All Detailed Agronomic Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <div key={sec.title} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#173F32] text-[#EDE6D6] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h2 className="font-display text-lg font-bold">{sec.title}</h2>
                </div>
                <p className="text-sm text-[#245746] leading-relaxed">{sec.content}</p>
              </div>
            );
          })}
        </div>

        {/* Farmer Tips Callout */}
        <div className="bg-[#173F32] text-[#EDE6D6] rounded-2xl p-6 sm:p-8 space-y-3">
          <h2 className="font-display text-xl font-bold">
            {t('Practical Farmer Tips', 'کسانوں کے لیے عملی مشورے')}
          </h2>
          <p className="text-sm sm:text-base text-[#EDE6D6]/90 leading-relaxed">{crop.farmerTips}</p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/calculator"
              className="px-4 py-2 rounded-lg bg-[#EDE6D6] text-[#173F32] text-xs font-semibold hover:bg-[#D3C7AE]"
            >
              {t(`Calculate ${crop.name} Seed & NPK`, `${crop.name} کے لیے بیج و کھاد کا حساب`)}
            </Link>
            <Link
              to="/disease-detection"
              className="px-4 py-2 rounded-lg border border-[#EDE6D6]/40 text-[#EDE6D6] text-xs font-semibold hover:bg-[#0F2B22]"
            >
              {t(`Scan ${crop.name} Leaf Photo`, `${crop.name} کے پتے کا معائنہ کریں`)}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

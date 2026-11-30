import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { localizeCropManagementTopic } from '../../data/urduContent';

export function CropManagementPage() {
  const { cropManagementTopics } = useSiteData();
  const { isUrdu, t } = useLanguage();

  const localizedSteps = cropManagementTopics.map((step) =>
    localizeCropManagementTopic(step, isUrdu)
  );

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
            {t('End-to-End Field Operations', 'کھیت سے ذخیرے تک مکمل انتظام')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {t('Crop Lifecycle Management', 'فصل کی مکمل دیکھ بھال')}
          </h1>
          <p className="text-[#245746] leading-relaxed">
            {t(
              'Follow a disciplined 10-stage agricultural workflow from pre-sowing land leveling and seed dressing through irrigation, nutrition, weed/pest protection, and clean harvesting.',
              'بوائی سے قبل زمین کی تیاری اور بیج کے علاج سے لے کر آبپاشی، کھاد، تحفظ اور کٹائی تک دس عملی مراحل پر عمل کریں۔'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {localizedSteps.map((step) => (
            <div key={step.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#245746]">{step.category}</span>
                <Leaf className="w-4 h-4 text-[#173F32]" />
              </div>
              <h2 className="font-display text-xl font-bold">{step.title}</h2>
              <p className="text-sm font-medium text-[#173F32]">{step.summary}</p>
              <p className="text-sm text-[#245746] leading-relaxed">{step.details}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#173F32] text-[#EDE6D6] rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-bold">
              {t('Explore Specific Crop Guides', 'فصلوں کی تفصیلی رہنمائی دیکھیں')}
            </h2>
            <p className="text-sm text-[#EDE6D6]/85 mt-1">
              {t(
                'Apply these 10 stages directly to Wheat, Rice, Cotton, Maize, or Sugarcane.',
                'ان دس مراحل کو گندم، چاول، کپاس، مکئی اور گنے کی کاشت پر لاگو کریں۔'
              )}
            </p>
          </div>
          <Link
            to="/crops"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#EDE6D6] text-[#173F32] text-sm font-semibold hover:bg-[#D3C7AE] whitespace-nowrap"
          >
            {t('Open Crop Library', 'فصلوں کی لائبریری کھولیں')}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}

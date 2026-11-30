import { Droplets } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { ZARAA_IMAGES } from '../../data/defaultZaraaData';
import { localizeCrop, localizeWaterTopic } from '../../data/urduContent';

export function WaterManagementPage() {
  const { waterTopics, crops } = useSiteData();
  const { isUrdu, t } = useLanguage();

  const localizedTopics = waterTopics.map((topic) => localizeWaterTopic(topic, isUrdu));
  const localizedCrops = crops.map((c) => localizeCrop(c, isUrdu));

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
              {t('Precision Irrigation', 'جدید آبپاشی')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {t('Water Management & Conservation', 'پانی کا جدید انتظام اور بچت')}
            </h1>
            <p className="text-[#245746] leading-relaxed">
              {t(
                'Modern irrigation aligns crop water supply with critical growth stages—eliminating percolation waste, salinity rise, and nutrient leaching while preserving yields.',
                'جدید آبپاشی فصل کے نازک مراحل کے مطابق پانی فراہم کر کے کھاد کے ضیاع اور سیم و تھور سے بچاتی ہے۔'
              )}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#D3C7AE] aspect-[16/10]">
              <SafeImage
                src={ZARAA_IMAGES.irrigation}
                alt={t('Precision drip and sprinkler irrigation', 'ڈرپ اور فوارہ آبپاشی کا نظام')}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {localizedTopics.map((topic) => (
            <div key={topic.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#173F32] text-[#EDE6D6] flex items-center justify-center shrink-0">
                  <Droplets className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs text-[#245746]">{topic.category}</div>
                  <h2 className="font-display text-lg font-bold">{topic.title}</h2>
                </div>
              </div>
              <p className="text-sm font-medium text-[#173F32]">{topic.summary}</p>
              <p className="text-sm text-[#245746] leading-relaxed">{topic.details}</p>
            </div>
          ))}
        </div>

        {/* Crop-Wise Irrigation Reference */}
        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-bold">
            {t('Crop-Wise Irrigation Reference', 'فصل کے مطابق آبپاشی کا شیڈول')}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#D3C7AE] text-xs uppercase text-[#245746]">
                  <th className="py-3 pe-4">{t('Crop', 'فصل')}</th>
                  <th className="py-3 pe-4">{t('Season', 'موسم')}</th>
                  <th className="py-3">{t('Recommended Irrigation Schedule', 'موزوں آبپاشی کا وقت')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D3C7AE]">
                {localizedCrops.map((crop) => (
                  <tr key={crop.id}>
                    <td className="py-3.5 pe-4 font-semibold whitespace-nowrap">{crop.name}</td>
                    <td className="py-3.5 pe-4 text-[#245746] whitespace-nowrap">{crop.season}</td>
                    <td className="py-3.5 text-[#245746]">{crop.irrigationSchedule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

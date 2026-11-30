import { AlertTriangle, FlaskConical } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { localizeCrop, localizeFertilizerTopic } from '../../data/urduContent';

export function FertilizerManagementPage() {
  const { fertilizerTopics, crops } = useSiteData();
  const { isUrdu, t } = useLanguage();

  const localizedTopics = fertilizerTopics.map((topic) => localizeFertilizerTopic(topic, isUrdu));
  const localizedCrops = crops.map((c) => localizeCrop(c, isUrdu));

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
            {t('Soil Fertility & Nutrition', 'زمین کی زرخیزی اور غذائیت')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {t('Fertilizer Management & NPK Education', 'کھاد کا متوازن استعمال')}
          </h1>
          <p className="text-[#245746] leading-relaxed">
            {t(
              'Understand organic composts, mineral fertilizers, Nitrogen, Phosphorus, Potassium, and responsible application principles.',
              'نامیاتی گوبر کی کھاد، کیمیائی کھادوں اور نائٹروجن، فاسفورس و پوٹاش کے متوازن استعمال کی مکمل رہنمائی۔'
            )}
          </p>
        </div>

        {/* Mandatory Soil Testing Disclaimer */}
        <div className="bg-[#173F32] text-[#EDE6D6] rounded-2xl p-6 flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold">
              {t('Soil Testing & Agronomy Advisory Notice', 'مٹی کے تجزیے اور زرعی مشورے کی ہدایت')}
            </h2>
            <p className="text-sm text-[#EDE6D6]/90 leading-relaxed">
              {t(
                'Exact fertilizer formulations and per-acre bag quantities depend directly on your farm’s soil laboratory test results and local agricultural extension expert advice. Use the figures below strictly as educational benchmarks.',
                'کھاد کی درست مقدار کا انحصار آپ کے کھیت کی مٹی کی لیبارٹری ٹیسٹ رپورٹ اور مقامی زرعی ماہر کے مشورے پر ہوتا ہے۔'
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {localizedTopics.map((topic) => (
            <div key={topic.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#173F32] text-[#EDE6D6] flex items-center justify-center shrink-0">
                  <FlaskConical className="w-4 h-4" />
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

        {/* Crop-Wise Fertilizer Education */}
        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-bold">
            {t('Crop-Wise Nutrient Guidance', 'فصل کے مطابق کھاد کا شیڈول')}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#D3C7AE] text-xs uppercase text-[#245746]">
                  <th className="py-3 pe-4">{t('Crop', 'فصل')}</th>
                  <th className="py-3">{t('Fertilizer & Soil-Test Guidance', 'کھاد اور مٹی کے تجزیے کی رہنمائی')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D3C7AE]">
                {localizedCrops.map((crop) => (
                  <tr key={crop.id}>
                    <td className="py-3.5 pe-4 font-semibold whitespace-nowrap">{crop.name}</td>
                    <td className="py-3.5 text-[#245746]">{crop.fertilizerInfo}</td>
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

import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { localizeCategory, localizeGalleryImage } from '../../data/urduContent';
import type { CropImage } from '../../types/zaraa';

export function CropGalleryPage() {
  const { galleryImages } = useSiteData();
  const { isUrdu, t } = useLanguage();
  const [category, setCategory] = useState('All');
  const [previewItem, setPreviewItem] = useState<CropImage | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(galleryImages.map((img) => img.category)))],
    [galleryImages]
  );

  const filtered = useMemo(
    () =>
      (category === 'All'
        ? galleryImages
        : galleryImages.filter((img) => img.category === category)
      ).map((img) => localizeGalleryImage(img, isUrdu)),
    [galleryImages, category, isUrdu]
  );

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
            {t('Crop Gallery', 'فصلوں کی گیلری')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {t('Agricultural Field & Growth Stage Gallery', 'کھیتوں اور فصلوں کے مراحل کی تصاویر')}
          </h1>
          <p className="text-[#245746]">
            {t(
              'Explore realistic photography across wheat, rice, cotton, maize, sugarcane, irrigation methods, and field scouting activities.',
              'گندم، چاول، کپاس، مکئی، گنا، جدید آبپاشی اور کھیتوں کے معائنے کی حقیقی تصاویر دیکھیں۔'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-[#173F32] text-[#EDE6D6]'
                  : 'bg-[#F3ECE0] border border-[#D3C7AE] text-[#173F32] hover:border-[#173F32]'
              }`}
            >
              {cat === 'All' ? t('All', 'تمام') : localizeCategory(cat, isUrdu)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPreviewItem(item)}
              className="text-start group bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl overflow-hidden hover:border-[#173F32] transition-colors flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden w-full">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <div className="text-xs text-[#245746] flex items-center gap-2">
                  <span>{item.category}</span>
                  {item.stage && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.stage}</span>
                    </>
                  )}
                </div>
                <h2 className="font-display text-lg font-bold">{item.title}</h2>
                <p className="text-sm text-[#245746] line-clamp-2">{item.description}</p>
              </div>
            </button>
          ))}
        </div>

        {previewItem && (
          <div
            className="fixed inset-0 z-50 bg-[#0F2B22]/85 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={previewItem.title}
          >
            <div className="bg-[#F3ECE0] text-[#173F32] rounded-2xl max-w-3xl w-full overflow-hidden border border-[#D3C7AE]">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#D3C7AE]">
                <div>
                  <div className="text-xs text-[#245746]">
                    {previewItem.category} {previewItem.stage ? `· ${previewItem.stage}` : ''}
                  </div>
                  <h3 className="font-display text-lg font-bold">{previewItem.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label={t('Close image preview', 'تصویر بند کریں')}
                  className="p-2 rounded-lg hover:bg-[#173F32]/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="bg-[#0F2B22] max-h-[65vh] flex items-center justify-center">
                <SafeImage
                  src={previewItem.imageUrl}
                  alt={previewItem.title}
                  className="max-h-[65vh] w-auto object-contain"
                />
              </div>
              <div className="p-5 text-sm text-[#245746]">{previewItem.description}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

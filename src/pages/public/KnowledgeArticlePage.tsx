import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Check } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { localizeCategory } from '../../data/urduContent';
import { toggleSavedItem } from '../../services/firestoreService';

export function KnowledgeArticlePage() {
  const { slug } = useParams();
  const { articles } = useSiteData();
  const { user } = useAuth();
  const { isUrdu, t } = useLanguage();
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState('');

  const article = articles.find((a) => a.slug === slug || a.id === slug);

  if (!article) {
    return (
      <div className="bg-[#EDE6D6] text-[#173F32] py-20 text-center px-4 space-y-4">
        <h1 className="font-display text-3xl font-bold">
          {t('Article Not Found', 'مضمون دستیاب نہیں')}
        </h1>
        <Link
          to="/knowledge-center"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {t('Back to Knowledge Center', 'علمی مرکز پر واپس جائیں')}
        </Link>
      </div>
    );
  }

  const handleSave = async () => {
    if (!user) {
      setNotice(t('Please sign in to save farming guides.', 'رہنمائی محفوظ کرنے کے لیے لاگ ان کریں۔'));
      return;
    }
    const status = await toggleSavedItem({
      userId: user.uid,
      cropId: article.id,
      cropName: isUrdu ? article.titleUrdu : article.title,
      slug: article.slug,
      itemType: 'guide',
    });
    setSaved(status);
    setNotice(
      status
        ? t('Guide saved to your library.', 'مضمون محفوظ کر لیا گیا ہے۔')
        : t('Guide removed from saved items.', 'مضمون محفوظ فہرست سے ہٹا دیا گیا ہے۔')
    );
  };

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/knowledge-center"
            className="inline-flex items-center gap-2 text-sm font-semibold hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            {t('Knowledge Center', 'علمی مرکز')}
          </Link>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold hover:bg-[#0F2B22]"
          >
            {saved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            {saved ? t('Saved Guide', 'محفوظ شدہ') : t('Save Guide', 'محفوظ کریں')}
          </button>
        </div>

        {notice && (
          <div className="bg-[#F3ECE0] border border-[#173F32]/30 rounded-xl px-4 py-3 text-sm">
            {notice}
          </div>
        )}

        <article className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-10 space-y-6">
          <header className="space-y-3 pb-6 border-b border-[#D3C7AE]">
            <div className="text-xs text-[#245746] flex items-center gap-2">
              <span>{localizeCategory(article.category, isUrdu)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {isUrdu
                  ? `${article.readTime.replace(/\D+/g, '') || '۵'} منٹ مطالعہ`
                  : article.readTime}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">
              {isUrdu ? article.titleUrdu : article.title}
            </h1>
          </header>

          <div className="space-y-4">
            <p className="text-base sm:text-lg leading-relaxed text-[#173F32] whitespace-pre-wrap">
              {isUrdu ? article.contentUrdu : article.content}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}

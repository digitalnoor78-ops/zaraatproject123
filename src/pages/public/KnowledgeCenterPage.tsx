import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { localizeCategory } from '../../data/urduContent';

export function KnowledgeCenterPage() {
  const { articles } = useSiteData();
  const { isUrdu, t } = useLanguage();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(articles.map((a) => a.category)))],
    [articles]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.titleUrdu.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.contentUrdu.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      const matchCat = category === 'All' || a.category === category;
      return matchQuery && matchCat;
    });
  }, [articles, search, category]);

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
            {t('Farmer Education Hub', 'کسانوں کا تعلیمی مرکز')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {t('Agricultural Knowledge Center', 'زرعی علمی مرکز')}
          </h1>
          <p className="text-[#245746]">
            {t(
              'Practical farming education covering soil preparation, seed selection, sowing, irrigation, balanced nutrition, pest control, organic practices, and harvesting.',
              'زمین کی تیاری، بیج کے انتخاب، بوائی، آبپاشی، متوازن کھاد، کیڑوں کے انسداد، قدرتی کاشتکاری اور کٹائی کی عملی رہنمائی۔'
            )}
          </p>
        </div>

        {/* Search + Category Filter */}
        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#245746] absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('Search farming articles...', 'زرعی مضامین تلاش کریں...')}
              className="w-full ps-10 pe-4 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm focus:outline-none focus:border-[#173F32]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-[#173F32] text-[#EDE6D6]'
                    : 'bg-[#EDE6D6] border border-[#D3C7AE] text-[#173F32] hover:border-[#173F32]'
                }`}
              >
                {cat === 'All' ? t('All', 'تمام') : localizeCategory(cat, isUrdu)}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((art) => (
            <Link
              key={art.id}
              to={`/knowledge-center/${art.slug}`}
              className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 flex flex-col justify-between hover:border-[#173F32] transition-colors space-y-4"
            >
              <div className="space-y-2.5">
                <div className="text-xs text-[#245746] flex items-center gap-2">
                  <span>{localizeCategory(art.category, isUrdu)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isUrdu
                      ? `${art.readTime.replace(/\D+/g, '') || '۵'} منٹ مطالعہ`
                      : art.readTime}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold">
                  {isUrdu ? art.titleUrdu : art.title}
                </h2>
                <p className="text-sm text-[#245746] leading-relaxed line-clamp-3">
                  {isUrdu ? art.contentUrdu : art.excerpt}
                </p>
              </div>
              <div className="pt-3 border-t border-[#D3C7AE] inline-flex items-center gap-1.5 text-xs font-semibold text-[#173F32]">
                <BookOpen className="w-3.5 h-3.5" />
                {t('Read Full Article', 'مکمل مضمون پڑھیں')}
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

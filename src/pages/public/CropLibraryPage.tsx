import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Check, Search } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { localizeCategory, localizeCrop, localizeSeason } from '../../data/urduContent';
import { toggleSavedItem } from '../../services/firestoreService';

export function CropLibraryPage() {
  const { crops, categories } = useSiteData();
  const { user } = useAuth();
  const { isUrdu, t } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSeason, setSelectedSeason] = useState('All');
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState('');

  const seasons = useMemo(
    () => ['All', ...Array.from(new Set(crops.map((c) => c.season).filter(Boolean)))],
    [crops]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crops
      .map((c) => ({ raw: c, loc: localizeCrop(c, isUrdu) }))
      .filter(({ raw, loc }) => {
        const matchesQuery =
          !q ||
          loc.name.toLowerCase().includes(q) ||
          loc.introduction.toLowerCase().includes(q) ||
          raw.name.toLowerCase().includes(q);
        const matchesCat = selectedCategory === 'All' || raw.category === selectedCategory;
        const matchesSeason = selectedSeason === 'All' || raw.season === selectedSeason;
        return matchesQuery && matchesCat && matchesSeason;
      })
      .map(({ loc }) => loc);
  }, [crops, search, selectedCategory, selectedSeason, isUrdu]);

  const handleSave = async (cropId: string, cropName: string, slug: string, imageUrl: string) => {
    if (!user) {
      setNotice(t('Please sign in to bookmark crops.', 'فصلیں محفوظ کرنے کے لیے اپنے کسان اکاؤنٹ میں لاگ ان کریں۔'));
      return;
    }
    const isNowSaved = await toggleSavedItem({
      userId: user.uid,
      cropId,
      cropName,
      slug,
      imageUrl,
      itemType: 'crop',
    });
    setSavedIds((prev) => ({ ...prev, [cropId]: isNowSaved }));
    setNotice(
      isNowSaved
        ? t(`Saved ${cropName} to your saved crops.`, `${cropName} محفوظ کر لی گئی ہے۔`)
        : t(`Removed ${cropName} from saved crops.`, `${cropName} محفوظ فہرست سے ہٹا دی گئی ہے۔`)
    );
  };

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
            {t('Crop Library', 'فصلوں کی لائبریری')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            {t('Comprehensive Crop Cultivation Guides', 'فصلوں کی کاشتکاری کی مکمل رہنمائی')}
          </h1>
          <p className="text-[#245746] text-base">
            {t(
              'Search and filter complete field guides covering climate, soil preparation, irrigation schedules, NPK nutrition, pest prevention, and harvesting.',
              'موسم، زمین کی تیاری، آبپاشی کا شیڈول، کھاد اور بیماریوں سے بچاؤ کی مکمل معلومات تلاش کریں۔'
            )}
          </p>
        </div>

        {notice && (
          <div className="bg-[#F3ECE0] border border-[#173F32]/30 rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-4">
            <span>{notice}</span>
            <button onClick={() => setNotice('')} className="text-xs font-semibold underline">
              {t('Dismiss', 'بند کریں')}
            </button>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#245746] absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(
                'Search crops (Wheat, Rice, Cotton, Maize, Sugarcane...)',
                'فصل تلاش کریں (گندم، چاول، کپاس، مکئی، گنا)...'
              )}
              className="w-full ps-10 pe-4 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm focus:outline-none focus:border-[#173F32]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-[#173F32] text-[#EDE6D6]'
                  : 'bg-[#EDE6D6] text-[#173F32] border border-[#D3C7AE] hover:border-[#173F32]'
              }`}
            >
              {t('All Categories', 'تمام اقسام')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  selectedCategory === cat.name
                    ? 'bg-[#173F32] text-[#EDE6D6]'
                    : 'bg-[#EDE6D6] text-[#173F32] border border-[#D3C7AE] hover:border-[#173F32]'
                }`}
              >
                {localizeCategory(cat.name, isUrdu)}
              </button>
            ))}

            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              aria-label={t('Filter by season', 'موسم کے لحاظ سے منتخب کریں')}
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-xs font-semibold text-[#173F32]"
            >
              {seasons.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? t('All Seasons', 'تمام موسم') : localizeSeason(s, isUrdu)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-12 text-center space-y-3">
            <p className="font-display text-lg font-semibold">
              {t('No matching crops found', 'کوئی متعلقہ فصل نہیں ملی')}
            </p>
            <p className="text-sm text-[#245746]">
              {t('Try clearing your search or selecting All Categories.', 'تلاش صاف کریں یا تمام اقسام منتخب کریں۔')}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedSeason('All');
              }}
              className="px-4 py-2 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold"
            >
              {t('Reset Filters', 'دوبارہ سیٹ کریں')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((crop) => (
              <article
                key={crop.id}
                className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl overflow-hidden flex flex-col hover:border-[#173F32] transition-colors"
              >
                <Link to={`/crops/${crop.slug}`} className="aspect-[4/3] overflow-hidden block">
                  <SafeImage
                    src={crop.imageUrl}
                    alt={crop.name}
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-xs text-[#245746] flex items-center gap-2 mb-2">
                    <span>{crop.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{crop.season}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{crop.growingDuration}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold mb-2">
                    <Link to={`/crops/${crop.slug}`} className="hover:underline underline-offset-4">
                      {crop.name}
                    </Link>
                  </h2>
                  <p className="text-sm text-[#245746] line-clamp-3 mb-5 flex-1">
                    {crop.introduction}
                  </p>
                  <div className="pt-4 border-t border-[#D3C7AE] flex items-center justify-between gap-3">
                    <Link
                      to={`/crops/${crop.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173F32] hover:underline underline-offset-4"
                    >
                      {t('View Full Crop Guide', 'مکمل رہنمائی دیکھیں')}
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleSave(crop.id, crop.name, crop.slug, crop.imageUrl)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D3C7AE] text-xs font-semibold hover:border-[#173F32]"
                    >
                      {savedIds[crop.id] ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      {savedIds[crop.id] ? t('Saved', 'محفوظ') : t('Save', 'محفوظ کریں')}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

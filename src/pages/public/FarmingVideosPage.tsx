import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info, Play, Video as VideoIcon, X } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { localizeCategory, localizeVideo } from '../../data/urduContent';
import type { FarmingVideo } from '../../types/zaraa';

function extractYouTubeEmbed(url: string): string | null {
  try {
    const parsed = new URL(url);
    let videoId = '';
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.replace('/embed/', '').split('/')[0];
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
    } else if (parsed.hostname.includes('youtu.be')) {
      videoId = parsed.pathname.slice(1).split('/')[0];
    }
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    }
  } catch {
    return null;
  }
  return null;
}

export function FarmingVideosPage() {
  const { videos } = useSiteData();
  const { isUrdu, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState('All');
  const [activeVideo, setActiveVideo] = useState<FarmingVideo | null>(null);

  useEffect(() => {
    const playId = searchParams.get('play');
    if (playId && videos.length > 0) {
      const match = videos.find((v) => v.id === playId);
      if (match) {
        setActiveVideo(localizeVideo(match, isUrdu));
      }
    }
  }, [searchParams, videos, isUrdu]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(videos.map((v) => v.category)))],
    [videos]
  );

  const filtered = useMemo(
    () =>
      (category === 'All' ? videos : videos.filter((v) => v.category === category)).map((v) =>
        localizeVideo(v, isUrdu)
      ),
    [videos, category, isUrdu]
  );

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className={`text-xs font-semibold text-[#245746] ${isUrdu ? '' : 'uppercase tracking-widest'}`}>
            {t('Video Learning Library', 'زرعی ویڈیو لائبریری')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {t('Farming Educational Videos', 'کاشتکاری کی تعلیمی ویڈیوز')}
          </h1>
          <p className="text-[#245746]">
            {t(
              'Practical narrated agricultural lessons for wheat cultivation, paddy care, and water-saving irrigation.',
              'گندم، چاول اور جدید آبپاشی پر مبنی عملی اور آسان اردو ویڈیو رہنمائی۔'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold ${
                category === cat
                  ? 'bg-[#173F32] text-[#EDE6D6]'
                  : 'bg-[#F3ECE0] border border-[#D3C7AE] text-[#173F32]'
              }`}
            >
              {cat === 'All' ? t('All', 'تمام') : localizeCategory(cat, isUrdu)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((vid) => {
            const url = (vid.videoUrl || '').trim();
            const isYouTube = Boolean(url && extractYouTubeEmbed(url));
            const isDirectVideo = Boolean(url && !isYouTube);

            return (
              <div
                key={vid.id}
                className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setActiveVideo(vid)}
                  className="relative aspect-video overflow-hidden group w-full text-start bg-[#0F2B22]"
                >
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
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-[#0F2B22]/15 group-hover:bg-[#0F2B22]/30 transition-colors flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-[#EDE6D6]/95 text-[#173F32] flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 ms-0.5" />
                    </span>
                  </div>
                </button>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs text-[#245746] flex items-center gap-2">
                      <span>{vid.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-latin text-xs">{vid.duration}</span>
                    </div>
                    <h2 className="font-display text-xl font-bold">{vid.title}</h2>
                    <p className="text-sm text-[#245746]">{vid.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveVideo(vid)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold hover:bg-[#0F2B22]"
                  >
                    <VideoIcon className="w-4 h-4" />
                    {url ? t('Watch Video', 'ویڈیو دیکھیں') : t('Open Video', 'ویڈیو کھولیں')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {activeVideo && (
          <div
            className="fixed inset-0 z-50 bg-[#0F2B22]/90 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
            onClick={() => setActiveVideo(null)}
          >
            <div
              className="bg-[#0F2B22] text-[#EDE6D6] rounded-2xl max-w-4xl w-full overflow-hidden border border-[#EDE6D6]/20 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EDE6D6]/15">
                <h3 className="font-display text-base sm:text-lg font-semibold truncate">
                  {activeVideo.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="p-1.5 rounded-lg hover:bg-[#EDE6D6]/10 transition-colors shrink-0"
                  aria-label={t('Close video', 'بند کریں')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-black aspect-video flex items-center justify-center">
                {activeVideo.videoUrl && extractYouTubeEmbed(activeVideo.videoUrl) ? (
                  <iframe
                    src={extractYouTubeEmbed(activeVideo.videoUrl) || ''}
                    title={activeVideo.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : activeVideo.videoUrl ? (
                  <video
                    src={activeVideo.videoUrl}
                    poster={activeVideo.thumbnailUrl}
                    autoPlay
                    playsInline
                    controls
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="p-8 text-center text-[#EDE6D6] max-w-md space-y-3">
                    <Info className="w-8 h-8 mx-auto opacity-85" />
                    <div className="font-display text-lg font-semibold">
                      {t('Video Coming Soon', 'ویڈیو جلد دستیاب ہوگی')}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

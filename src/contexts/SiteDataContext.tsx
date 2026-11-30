import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_CROPS,
  DEFAULT_CROP_CALENDAR,
  DEFAULT_CROP_CATEGORIES,
  DEFAULT_CROP_IMAGES,
  DEFAULT_CROP_MANAGEMENT,
  DEFAULT_DISEASES,
  DEFAULT_FERTILIZER_MANAGEMENT,
  DEFAULT_KNOWLEDGE_ARTICLES,
  DEFAULT_SEASONAL_INFO,
  DEFAULT_VIDEOS,
  DEFAULT_WATER_MANAGEMENT,
  DEFAULT_WEBSITE_SETTINGS,
} from '../data/defaultZaraaData';
import {
  getAnnouncements,
  getCropCalendar,
  getCropCategories,
  getCropImages,
  getCropManagement,
  getFertilizerManagement,
  getPublishedArticles,
  getPublishedCrops,
  getPublishedDiseases,
  getPublishedVideos,
  getSeasonalInfo,
  getWaterManagement,
  getWebsiteSettings,
} from '../services/firestoreService';
import type {
  Announcement,
  Crop,
  CropCalendarEntry,
  CropCategory,
  CropImage,
  DiseaseGuide,
  FarmingVideo,
  KnowledgeArticle,
  ManagementTopic,
  SeasonalInfo,
  WebsiteSettings,
} from '../types/zaraa';

interface SiteDataContextValue {
  settings: WebsiteSettings;
  announcements: Announcement[];
  crops: Crop[];
  categories: CropCategory[];
  galleryImages: CropImage[];
  diseases: DiseaseGuide[];
  videos: FarmingVideo[];
  articles: KnowledgeArticle[];
  cropCalendar: CropCalendarEntry[];
  seasonalInfo: SeasonalInfo[];
  waterTopics: ManagementTopic[];
  fertilizerTopics: ManagementTopic[];
  cropManagementTopics: ManagementTopic[];
  loading: boolean;
  refreshSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

const OFFLINE_CACHE_KEY = 'zaraa_offline_site_cache_v1';

interface CachedSitePayload {
  settings?: WebsiteSettings;
  announcements?: Announcement[];
  crops?: Crop[];
  categories?: CropCategory[];
  galleryImages?: CropImage[];
  diseases?: DiseaseGuide[];
  videos?: FarmingVideo[];
  articles?: KnowledgeArticle[];
  cropCalendar?: CropCalendarEntry[];
  seasonalInfo?: SeasonalInfo[];
  waterTopics?: ManagementTopic[];
  fertilizerTopics?: ManagementTopic[];
  cropManagementTopics?: ManagementTopic[];
}

function readOfflineCache(): CachedSitePayload | null {
  try {
    const raw = localStorage.getItem(OFFLINE_CACHE_KEY);
    return raw ? (JSON.parse(raw) as CachedSitePayload) : null;
  } catch {
    return null;
  }
}

function writeOfflineCache(payload: CachedSitePayload): void {
  try {
    localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const initialCache = readOfflineCache();
  const [settings, setSettings] = useState<WebsiteSettings>(
    initialCache?.settings || DEFAULT_WEBSITE_SETTINGS
  );
  const [announcements, setAnnouncements] = useState<Announcement[]>(
    initialCache?.announcements?.length ? initialCache.announcements : DEFAULT_ANNOUNCEMENTS
  );
  const [crops, setCrops] = useState<Crop[]>(
    initialCache?.crops?.length ? initialCache.crops : DEFAULT_CROPS
  );
  const [categories, setCategories] = useState<CropCategory[]>(
    initialCache?.categories?.length ? initialCache.categories : DEFAULT_CROP_CATEGORIES
  );
  const [galleryImages, setGalleryImages] = useState<CropImage[]>(
    initialCache?.galleryImages?.length ? initialCache.galleryImages : DEFAULT_CROP_IMAGES
  );
  const [diseases, setDiseases] = useState<DiseaseGuide[]>(
    initialCache?.diseases?.length ? initialCache.diseases : DEFAULT_DISEASES
  );
  const [videos, setVideos] = useState<FarmingVideo[]>(
    initialCache?.videos?.length ? initialCache.videos : DEFAULT_VIDEOS
  );
  const [articles, setArticles] = useState<KnowledgeArticle[]>(
    initialCache?.articles?.length ? initialCache.articles : DEFAULT_KNOWLEDGE_ARTICLES
  );
  const [cropCalendar, setCropCalendar] = useState<CropCalendarEntry[]>(
    initialCache?.cropCalendar?.length ? initialCache.cropCalendar : DEFAULT_CROP_CALENDAR
  );
  const [seasonalInfo, setSeasonalInfo] = useState<SeasonalInfo[]>(
    initialCache?.seasonalInfo?.length ? initialCache.seasonalInfo : DEFAULT_SEASONAL_INFO
  );
  const [waterTopics, setWaterTopics] = useState<ManagementTopic[]>(
    initialCache?.waterTopics?.length ? initialCache.waterTopics : DEFAULT_WATER_MANAGEMENT
  );
  const [fertilizerTopics, setFertilizerTopics] = useState<ManagementTopic[]>(
    initialCache?.fertilizerTopics?.length
      ? initialCache.fertilizerTopics
      : DEFAULT_FERTILIZER_MANAGEMENT
  );
  const [cropManagementTopics, setCropManagementTopics] = useState<ManagementTopic[]>(
    initialCache?.cropManagementTopics?.length
      ? initialCache.cropManagementTopics
      : DEFAULT_CROP_MANAGEMENT
  );
  const [loading, setLoading] = useState(true);

  const refreshSiteData = useCallback(async () => {
    try {
      const [
        dbSettings,
        dbAnnouncements,
        dbCrops,
        dbCategories,
        dbGallery,
        dbDiseases,
        dbVideos,
        dbArticles,
        dbCalendar,
        dbSeasonal,
        dbWater,
        dbFertilizer,
        dbCropMgmt,
      ] = await Promise.all([
        getWebsiteSettings().catch(() => null),
        getAnnouncements().catch(() => []),
        getPublishedCrops().catch(() => []),
        getCropCategories().catch(() => []),
        getCropImages().catch(() => []),
        getPublishedDiseases().catch(() => []),
        getPublishedVideos().catch(() => []),
        getPublishedArticles().catch(() => []),
        getCropCalendar().catch(() => []),
        getSeasonalInfo().catch(() => []),
        getWaterManagement().catch(() => []),
        getFertilizerManagement().catch(() => []),
        getCropManagement().catch(() => []),
      ]);

      if (dbSettings) {
        const useNewHero =
          !dbSettings.heroImageUrl ||
          dbSettings.heroImageUrl.includes('hero_zaraa_agriculture_1795502151142.jpg');
        const isLegacyHeroCopy =
          !dbSettings.heroHeading ||
          dbSettings.heroHeading.trim() === 'Smart Farming. Smarter Future.';
        setSettings({
          ...DEFAULT_WEBSITE_SETTINGS,
          ...dbSettings,
          heroHeading: isLegacyHeroCopy
            ? DEFAULT_WEBSITE_SETTINGS.heroHeading
            : dbSettings.heroHeading,
          heroSubheading:
            isLegacyHeroCopy ||
            !dbSettings.heroSubheading ||
            dbSettings.heroSubheading.includes('bilingual Urdu and English')
              ? DEFAULT_WEBSITE_SETTINGS.heroSubheading
              : dbSettings.heroSubheading,
          heroImageUrl: useNewHero
            ? DEFAULT_WEBSITE_SETTINGS.heroImageUrl
            : dbSettings.heroImageUrl,
          socialLinks: {
            ...DEFAULT_WEBSITE_SETTINGS.socialLinks,
            ...(dbSettings.socialLinks || {}),
          },
          whyChoosePoints:
            dbSettings.whyChoosePoints?.length ? dbSettings.whyChoosePoints : DEFAULT_WEBSITE_SETTINGS.whyChoosePoints,
          banners: dbSettings.banners?.length ? dbSettings.banners : DEFAULT_WEBSITE_SETTINGS.banners,
        });
      }
      if (dbAnnouncements.length > 0) setAnnouncements(dbAnnouncements);
      if (dbCrops.length > 0) {
        const cleanEn = (s: string) =>
          s
            .replace(/\s*\((?:گندم|چاول|کپاس|مکئی|گنا|Gandum|Chawal|Kapas|Makai|Ganna|Tela|sohaga|rauni|Rabi|Kharif)\)/gi, '')
            .replace(/\bGandum\b|\bChawal\b|\bKapas\b|\bMakai\b|\bGanna\b/g, (m) => {
              const map: Record<string, string> = {
                Gandum: 'Wheat',
                Chawal: 'Rice',
                Kapas: 'Cotton',
                Makai: 'Maize',
                Ganna: 'Sugarcane',
              };
              return map[m] || m;
            });
        setCrops(
          dbCrops.map((c) => {
            const def = DEFAULT_CROPS.find((d) => d.id === c.id);
            if (def && /\((?:گندم|چاول|کپاس|مکئی|گنا)\)/.test(c.localName || '')) {
              return { ...def, ...c, localName: def.localName, introduction: cleanEn(c.introduction), landPreparation: cleanEn(c.landPreparation), commonPestsDiseases: cleanEn(c.commonPestsDiseases) };
            }
            return { ...c, localName: cleanEn(c.localName || c.name) };
          })
        );
      }
      if (dbCategories.length > 0) setCategories(dbCategories);
      if (dbGallery.length > 0) setGalleryImages(dbGallery);
      if (dbDiseases.length > 0) setDiseases(dbDiseases);
      if (dbVideos.length > 0) {
        const mergedVideos = dbVideos.map((v) => {
          const fallback = DEFAULT_VIDEOS.find((d) => d.id === v.id);
          if (!fallback) return v;
          const rawUrl = (v.videoUrl || '').trim();
          const isBuiltInMp4 =
            !rawUrl || rawUrl.startsWith('/videos/');
          const cleanUrl = isBuiltInMp4 ? fallback.videoUrl : rawUrl;
          const cleanDuration =
            isBuiltInMp4 || !v.duration || v.duration.includes('Urdu Voice + Loop')
              ? fallback.duration
              : v.duration;
          const cleanTitle = (v.title || '').replace(/\s*\(Urdu Voice\)/i, '').trim() || fallback.title;
          return {
            ...fallback,
            ...v,
            title: cleanTitle,
            videoUrl: cleanUrl,
            isPlaceholder: !cleanUrl,
            duration: cleanDuration,
            hook: isBuiltInMp4 ? fallback.hook : v.hook || fallback.hook,
            chapters: isBuiltInMp4 ? fallback.chapters : v.chapters?.length ? v.chapters : fallback.chapters,
            takeaways: v.takeaways?.length ? v.takeaways : fallback.takeaways,
          };
        });
        setVideos(mergedVideos);
      }
      if (dbArticles.length > 0) setArticles(dbArticles);
      if (dbCalendar.length > 0) {
        setCropCalendar(
          dbCalendar.map((entry) => {
            const def = DEFAULT_CROP_CALENDAR.find((d) => d.id === entry.id);
            return def && /\((?:Gandum|Chawal|Kapas|Makai|Ganna)\)/.test(entry.cropName)
              ? { ...entry, cropName: def.cropName }
              : entry;
          })
        );
      }
      if (dbSeasonal.length > 0) {
        setSeasonalInfo(
          dbSeasonal.map((s) => {
            const def = DEFAULT_SEASONAL_INFO.find((d) => d.id === s.id);
            return def ? { ...s, keyCrops: s.keyCrops.replace(/\s*\((?:Gandum|Chawal|Kapas|Makai|Ganna)\)/gi, '') } : s;
          })
        );
      }
      if (dbWater.length > 0) setWaterTopics(dbWater);
      if (dbFertilizer.length > 0) setFertilizerTopics(dbFertilizer);
      if (dbCropMgmt.length > 0) setCropManagementTopics(dbCropMgmt);

      // Persist latest verified snapshot for offline browsing & offline AI guide
      if (typeof navigator === 'undefined' || navigator.onLine) {
        const snapshot: CachedSitePayload = {};
        if (dbSettings) snapshot.settings = { ...DEFAULT_WEBSITE_SETTINGS, ...dbSettings };
        if (dbAnnouncements.length > 0) snapshot.announcements = dbAnnouncements;
        if (dbCrops.length > 0) snapshot.crops = dbCrops;
        if (dbCategories.length > 0) snapshot.categories = dbCategories;
        if (dbGallery.length > 0) snapshot.galleryImages = dbGallery;
        if (dbDiseases.length > 0) snapshot.diseases = dbDiseases;
        if (dbVideos.length > 0) snapshot.videos = dbVideos;
        if (dbArticles.length > 0) snapshot.articles = dbArticles;
        if (dbCalendar.length > 0) snapshot.cropCalendar = dbCalendar;
        if (dbSeasonal.length > 0) snapshot.seasonalInfo = dbSeasonal;
        if (dbWater.length > 0) snapshot.waterTopics = dbWater;
        if (dbFertilizer.length > 0) snapshot.fertilizerTopics = dbFertilizer;
        if (dbCropMgmt.length > 0) snapshot.cropManagementTopics = dbCropMgmt;
        if (Object.keys(snapshot).length > 0) {
          writeOfflineCache(snapshot);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshSiteData();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [refreshSiteData]);

  useEffect(() => {
    if (settings.seoTitle) {
      document.title = settings.seoTitle;
    }
    if (settings.faviconUrl) {
      let link = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.faviconUrl;
    }
  }, [settings.seoTitle, settings.faviconUrl]);

  return (
    <SiteDataContext.Provider
      value={{
        settings,
        announcements,
        crops,
        categories,
        galleryImages,
        diseases,
        videos,
        articles,
        cropCalendar,
        seasonalInfo,
        waterTopics,
        fertilizerTopics,
        cropManagementTopics,
        loading,
        refreshSiteData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider');
  return ctx;
}

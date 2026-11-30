export type LanguageCode = 'en' | 'ur';

export interface Crop {
  id: string;
  slug: string;
  name: string;
  localName: string;
  category: string;
  season: string;
  imageUrl: string;
  introduction: string;
  climate: string;
  soilRequirements: string;
  sowingSeason: string;
  seedSelection: string;
  landPreparation: string;
  irrigationSchedule: string;
  fertilizerInfo: string;
  commonPestsDiseases: string;
  diseasePrevention: string;
  harvestingInfo: string;
  growingDuration: string;
  farmerTips: string;
  published: boolean;
  featured: boolean;
  updatedAt?: unknown;
}

export interface CropCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface CropImage {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  stage: string;
  createdAt?: unknown;
}

export interface DiseaseGuide {
  id: string;
  name: string;
  crop: string;
  pathogenType: string;
  symptoms: string;
  causes: string;
  prevention: string;
  treatment: string;
  imageUrl: string;
  published: boolean;
}

export interface DiseaseDetectionResult {
  isPlantOrCrop: boolean;
  cropIdentified: string;
  possibleDisease: string;
  confidenceLevel: 'High' | 'Moderate' | 'Low' | 'Uncertain' | string;
  uncertaintyWarning: string;
  symptoms: string[];
  causes: string[];
  preventionMethods: string[];
  treatmentGuidance: string[];
  summary: string;
}

export interface DiseaseDetectionRecord {
  id: string;
  userId: string;
  userEmail?: string;
  cropHint?: string;
  cropIdentified?: string;
  possibleDisease: string;
  confidenceLevel: string;
  uncertaintyWarning?: string;
  summary: string;
  imagePreview?: string;
  createdAt?: unknown;
}

export interface VideoChapter {
  timeSeconds: number;
  label: string;
}

export interface FarmingVideo {
  id: string;
  title: string;
  hook?: string;
  description: string;
  category: string;
  thumbnailUrl: string;
  videoUrl: string;
  isPlaceholder: boolean;
  published: boolean;
  duration: string;
  chapters?: VideoChapter[];
  takeaways?: string[];
}

export interface KnowledgeArticle {
  id: string;
  slug: string;
  title: string;
  titleUrdu: string;
  category: string;
  excerpt: string;
  content: string;
  contentUrdu: string;
  readTime: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface Announcement {
  id: string;
  message: string;
  link?: string;
  enabled: boolean;
  order: number;
}

export interface BannerItem {
  id: string;
  heading: string;
  description: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
  enabled: boolean;
  order: number;
}

export interface WebsiteSettings {
  id: string;
  siteName: string;
  tagline: string;
  logoUrl: string;
  logoWidth: number;
  logoHeight: number;
  faviconUrl: string;
  heroHeading: string;
  heroSubheading: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroImageUrl: string;
  aboutHeading: string;
  aboutContent: string;
  whyChooseHeading: string;
  whyChoosePoints: Array<{ title: string; description: string }>;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socialLinks: {
    facebook: string;
    youtube: string;
    instagram: string;
    whatsapp: string;
  };
  footerDescription: string;
  footerCopyright: string;
  seoTitle: string;
  seoDescription: string;
  defaultLanguage: LanguageCode;
  voiceWelcomeEnglish: string;
  voiceWelcomeUrdu: string;
  banners: BannerItem[];
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  type: 'image' | 'video';
  category: string;
  createdAt?: unknown;
}

export interface SeasonalInfo {
  id: string;
  seasonName: string;
  months: string;
  summary: string;
  keyCrops: string;
}

export interface CropCalendarEntry {
  id: string;
  cropName: string;
  season: string;
  sowingPeriod: string;
  growingDuration: string;
  irrigationStages: string;
  fertilizerStages: string;
  harvestingPeriod: string;
  monthlyActivities: string;
}

export interface ManagementTopic {
  id: string;
  title: string;
  category: string;
  summary: string;
  details: string;
  order: number;
}

export interface AIChatRecord {
  id: string;
  userId: string;
  question: string;
  answer: string;
  language: LanguageCode;
  mode?: 'chat' | 'voice';
  createdAt?: unknown;
}

export interface SavedCrop {
  id: string;
  userId: string;
  cropId: string;
  cropName: string;
  slug?: string;
  imageUrl?: string;
  itemType: 'crop' | 'guide';
  createdAt?: unknown;
}

export type FarmingRequestStatus = 'Pending' | 'Reviewed' | 'In Progress' | 'Resolved' | 'Closed';

export interface FarmingRequest {
  id: string;
  userId: string;
  farmerName: string;
  farmerEmail?: string;
  farmerPhone?: string;
  category: string;
  subject: string;
  message: string;
  status: FarmingRequestStatus;
  adminResponse?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FeedbackEntry {
  id: string;
  userId: string;
  farmerName: string;
  rating: number;
  comment: string;
  status: 'Published' | 'Reviewed' | 'Archived';
  createdAt?: unknown;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Closed';
  createdAt?: unknown;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorEmail?: string;
  action: string;
  target?: string;
  createdAt?: unknown;
}

export interface FarmerRecord {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  farmLocation?: string;
  farmSizeAcres?: string;
  primaryCrops?: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  role: 'farmer' | 'admin';
  status: 'active' | 'suspended';
  region?: string;
  preferredLanguage?: LanguageCode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminSetting {
  id: string;
  aiModel: string;
  aiSystemGuidance: string;
  defaultVoiceLang: LanguageCode;
  updatedAt?: unknown;
}

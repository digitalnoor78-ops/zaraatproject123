import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore';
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
  ZARAA_IMAGES,
} from '../data/defaultZaraaData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  ActivityLog,
  AIChatRecord,
  AdminSetting,
  Announcement,
  ContactInquiry,
  Crop,
  CropCalendarEntry,
  CropCategory,
  CropImage,
  DiseaseDetectionRecord,
  DiseaseGuide,
  FarmerRecord,
  FarmingRequest,
  FarmingRequestStatus,
  FarmingVideo,
  FeedbackEntry,
  KnowledgeArticle,
  ManagementTopic,
  MediaAsset,
  SavedCrop,
  SeasonalInfo,
  UserProfile,
  WebsiteSettings,
} from '../types/zaraa';

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      clean[k] = v;
    }
  }
  return clean;
}

export async function fetchCollectionSafe<T>(
  collectionName: string,
  constraints: Parameters<typeof query>[1][] = []
): Promise<T[]> {
  try {
    const colRef = collection(db, collectionName);
    const q = constraints.length > 0 ? query(colRef, ...constraints) : query(colRef);
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Record<string, unknown>), id: d.id } as T));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

export async function fetchDocSafe<T>(collectionName: string, docId: string): Promise<T | null> {
  try {
    const ref = doc(db, collectionName, docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { ...(snap.data() as Record<string, unknown>), id: snap.id } as T;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${collectionName}/${docId}`);
  }
}

export async function upsertDocSafe(
  collectionName: string,
  docId: string,
  data: Record<string, unknown>,
  merge = true
): Promise<void> {
  try {
    const ref = doc(db, collectionName, docId);
    await setDoc(ref, stripUndefined({ ...data, id: docId }), { merge });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${docId}`);
  }
}

export async function deleteDocSafe(collectionName: string, docId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${docId}`);
  }
}

// --- Public Reads ---
export async function getPublishedCrops(): Promise<Crop[]> {
  return fetchCollectionSafe<Crop>('crops', [where('published', '==', true)]);
}

export async function getAllCropsAdmin(): Promise<Crop[]> {
  return fetchCollectionSafe<Crop>('crops');
}

export async function getCropCategories(): Promise<CropCategory[]> {
  return fetchCollectionSafe<CropCategory>('cropCategories');
}

export async function getCropImages(): Promise<CropImage[]> {
  return fetchCollectionSafe<CropImage>('cropImages');
}

export async function getPublishedDiseases(): Promise<DiseaseGuide[]> {
  return fetchCollectionSafe<DiseaseGuide>('diseases', [where('published', '==', true)]);
}

export async function getAllDiseasesAdmin(): Promise<DiseaseGuide[]> {
  return fetchCollectionSafe<DiseaseGuide>('diseases');
}

export async function getPublishedVideos(): Promise<FarmingVideo[]> {
  return fetchCollectionSafe<FarmingVideo>('videos', [where('published', '==', true)]);
}

export async function getAllVideosAdmin(): Promise<FarmingVideo[]> {
  return fetchCollectionSafe<FarmingVideo>('videos');
}

export async function getPublishedArticles(): Promise<KnowledgeArticle[]> {
  return fetchCollectionSafe<KnowledgeArticle>('knowledgeArticles', [where('published', '==', true)]);
}

export async function getAllArticlesAdmin(): Promise<KnowledgeArticle[]> {
  return fetchCollectionSafe<KnowledgeArticle>('knowledgeArticles');
}

export async function getAnnouncements(): Promise<Announcement[]> {
  return fetchCollectionSafe<Announcement>('announcements', [orderBy('order', 'asc')]);
}

export async function getWebsiteSettings(): Promise<WebsiteSettings | null> {
  return fetchDocSafe<WebsiteSettings>('websiteSettings', 'main');
}

export async function getSeasonalInfo(): Promise<SeasonalInfo[]> {
  return fetchCollectionSafe<SeasonalInfo>('seasonal_information');
}

export async function getCropCalendar(): Promise<CropCalendarEntry[]> {
  return fetchCollectionSafe<CropCalendarEntry>('cropCalendar');
}

export async function getWaterManagement(): Promise<ManagementTopic[]> {
  return fetchCollectionSafe<ManagementTopic>('waterManagement', [orderBy('order', 'asc')]);
}

export async function getFertilizerManagement(): Promise<ManagementTopic[]> {
  return fetchCollectionSafe<ManagementTopic>('fertilizerManagement', [orderBy('order', 'asc')]);
}

export async function getCropManagement(): Promise<ManagementTopic[]> {
  return fetchCollectionSafe<ManagementTopic>('cropManagement', [orderBy('order', 'asc')]);
}

export async function getMediaLibrary(): Promise<MediaAsset[]> {
  return fetchCollectionSafe<MediaAsset>('media');
}

// --- Farmer & User Records ---
export async function ensureUserAndFarmerDocs(params: {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  role?: 'farmer' | 'admin';
}): Promise<void> {
  const userRef = doc(db, 'users', params.uid);
  const farmerRef = doc(db, 'farmers', params.uid);
  try {
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: params.uid,
        fullName: params.fullName || 'Farmer',
        email: params.email,
        phone: params.phone || '',
        role: 'farmer',
        status: 'active',
        region: '',
        preferredLanguage: 'en',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    const farmerSnap = await getDoc(farmerRef);
    if (!farmerSnap.exists()) {
      await setDoc(farmerRef, {
        uid: params.uid,
        fullName: params.fullName || 'Farmer',
        email: params.email,
        phone: params.phone || '',
        farmLocation: '',
        farmSizeAcres: '',
        primaryCrops: '',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${params.uid}`);
  }
}

export async function updateOwnProfile(
  uid: string,
  updates: {
    fullName: string;
    phone: string;
    region: string;
    preferredLanguage: 'en' | 'ur';
    farmLocation: string;
    farmSizeAcres: string;
    primaryCrops: string;
  }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: updates.fullName.trim().slice(0, 120),
      phone: updates.phone.trim().slice(0, 40),
      region: updates.region.trim().slice(0, 120),
      preferredLanguage: updates.preferredLanguage,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'farmers', uid), {
      fullName: updates.fullName.trim().slice(0, 120),
      phone: updates.phone.trim().slice(0, 40),
      farmLocation: updates.farmLocation.trim().slice(0, 160),
      farmSizeAcres: updates.farmSizeAcres.trim().slice(0, 40),
      primaryCrops: updates.primaryCrops.trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `farmers/${uid}`);
  }
}

export async function saveAIChatRecord(record: Omit<AIChatRecord, 'id' | 'createdAt'>): Promise<void> {
  try {
    await addDoc(collection(db, 'ai_chats'), {
      ...stripUndefined(record as unknown as Record<string, unknown>),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'ai_chats');
  }
}

export async function getUserAIChats(userId: string): Promise<AIChatRecord[]> {
  return fetchCollectionSafe<AIChatRecord>('ai_chats', [where('userId', '==', userId)]);
}

export async function saveDiseaseDetectionRecord(
  record: Omit<DiseaseDetectionRecord, 'id' | 'createdAt'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'diseaseDetectionRecords'), {
      ...stripUndefined(record as unknown as Record<string, unknown>),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'diseaseDetectionRecords');
  }
}

export async function getUserDiseaseRecords(userId: string): Promise<DiseaseDetectionRecord[]> {
  return fetchCollectionSafe<DiseaseDetectionRecord>('diseaseDetectionRecords', [where('userId', '==', userId)]);
}

export async function toggleSavedItem(params: {
  userId: string;
  cropId: string;
  cropName: string;
  slug?: string;
  imageUrl?: string;
  itemType: 'crop' | 'guide';
}): Promise<boolean> {
  const docId = `${params.userId}_${params.itemType}_${params.cropId}`.slice(0, 128);
  const ref = doc(db, 'saved_crops', docId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await deleteDoc(ref);
      return false;
    }
    await setDoc(ref, {
      id: docId,
      userId: params.userId,
      cropId: params.cropId,
      cropName: params.cropName.slice(0, 160),
      slug: params.slug || '',
      imageUrl: params.imageUrl || '',
      itemType: params.itemType,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `saved_crops/${docId}`);
  }
}

export async function getUserSavedItems(userId: string): Promise<SavedCrop[]> {
  return fetchCollectionSafe<SavedCrop>('saved_crops', [where('userId', '==', userId)]);
}

export async function createFarmingRequest(params: {
  userId: string;
  farmerName: string;
  farmerEmail?: string;
  farmerPhone?: string;
  category: string;
  subject: string;
  message: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'farmingRequests'), {
      userId: params.userId,
      farmerName: params.farmerName.slice(0, 120),
      farmerEmail: (params.farmerEmail || '').slice(0, 160),
      farmerPhone: (params.farmerPhone || '').slice(0, 40),
      category: params.category.slice(0, 80),
      subject: params.subject.slice(0, 200),
      message: params.message.slice(0, 3000),
      status: 'Pending' as FarmingRequestStatus,
      adminResponse: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'farmingRequests');
  }
}

export async function getUserFarmingRequests(userId: string): Promise<FarmingRequest[]> {
  return fetchCollectionSafe<FarmingRequest>('farmingRequests', [where('userId', '==', userId)]);
}

export async function submitFarmerFeedback(params: {
  userId: string;
  farmerName: string;
  rating: number;
  comment: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'feedback'), {
      userId: params.userId,
      farmerName: params.farmerName.slice(0, 120),
      rating: Math.max(1, Math.min(5, Math.round(params.rating))),
      comment: params.comment.slice(0, 2000),
      status: 'Reviewed',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'feedback');
  }
}

export async function getUserFeedback(userId: string): Promise<FeedbackEntry[]> {
  return fetchCollectionSafe<FeedbackEntry>('feedback', [where('userId', '==', userId)]);
}

export async function submitGuestContactInquiry(params: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'contactInquiries'), {
      name: params.name.slice(0, 120),
      email: params.email.slice(0, 160),
      phone: (params.phone || '').slice(0, 40),
      subject: params.subject.slice(0, 200),
      message: params.message.slice(0, 3000),
      status: 'New',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'contactInquiries');
  }
}

// --- Admin Operations ---
export async function logAdminActivity(actorUid: string, actorEmail: string, action: string, target = ''): Promise<void> {
  try {
    await addDoc(collection(db, 'activityLogs'), {
      actorUid,
      actorEmail: actorEmail.slice(0, 160),
      action: action.slice(0, 200),
      target: target.slice(0, 200),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Activity log skipped:', error);
  }
}

export async function getAdminStatsSnapshot() {
  const safeList = <T,>(col: string): Promise<T[]> =>
    fetchCollectionSafe<T>(col).catch((err) => {
      console.warn(`Admin fetch skipped for ${col}:`, err);
      return [];
    });

  const [
    crops,
    categories,
    diseases,
    gallery,
    videos,
    articles,
    farmers,
    requests,
    aiChats,
    diseaseRecords,
    feedback,
    inquiries,
    logs,
    users,
  ] = await Promise.all([
    safeList<Crop>('crops'),
    safeList<CropCategory>('cropCategories'),
    safeList<DiseaseGuide>('diseases'),
    safeList<CropImage>('cropImages'),
    safeList<FarmingVideo>('videos'),
    safeList<KnowledgeArticle>('knowledgeArticles'),
    safeList<FarmerRecord>('farmers'),
    safeList<FarmingRequest>('farmingRequests'),
    safeList<AIChatRecord>('ai_chats'),
    safeList<DiseaseDetectionRecord>('diseaseDetectionRecords'),
    safeList<FeedbackEntry>('feedback'),
    safeList<ContactInquiry>('contactInquiries'),
    safeList<ActivityLog>('activityLogs'),
    safeList<UserProfile>('users'),
  ]);

  return {
    crops,
    categories,
    diseases,
    gallery,
    videos,
    articles,
    farmers,
    requests,
    aiChats,
    diseaseRecords,
    feedback,
    inquiries,
    logs,
    users,
  };
}

export async function getAdminSettingsDoc(): Promise<AdminSetting | null> {
  return fetchDocSafe<AdminSetting>('adminSettings', 'ai');
}

export async function saveAdminSettingsDoc(data: AdminSetting): Promise<void> {
  await upsertDocSafe('adminSettings', 'ai', {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Non-destructive parallel default seeder:
 * Checks each default document ID in parallel and writes ONLY if missing.
 * Never overwrites or deletes existing records.
 */
export async function seedMissingDefaultRecords(): Promise<{ addedCount: number }> {
  let addedCount = 0;

  const ensureIfMissing = async (col: string, id: string, payload: DocumentData) => {
    try {
      const ref = doc(db, col, id);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, stripUndefined({ ...payload, id }));
        addedCount += 1;
      }
    } catch (err) {
      console.warn(`Seed skipped for ${col}/${id}:`, err);
    }
  };

  const defaultMediaAssets: Array<{ id: string; title: string; url: string; category: string }> = [
    { id: 'media-hero-farmland', title: 'ZARAA Hero Farmland Panorama', url: ZARAA_IMAGES.hero, category: 'Branding' },
    { id: 'media-crop-wheat', title: 'Golden Wheat Field', url: ZARAA_IMAGES.wheat, category: 'Wheat' },
    { id: 'media-crop-rice', title: 'Irrigated Rice Paddy', url: ZARAA_IMAGES.rice, category: 'Rice' },
    { id: 'media-crop-cotton', title: 'Mature Cotton Field', url: ZARAA_IMAGES.cotton, category: 'Cotton' },
    { id: 'media-crop-maize', title: 'Hybrid Maize Harvest', url: ZARAA_IMAGES.maize, category: 'Maize' },
    { id: 'media-crop-sugarcane', title: 'Sugarcane Field', url: ZARAA_IMAGES.sugarcane, category: 'Sugarcane' },
    { id: 'media-drip-irrigation', title: 'Drip Irrigation Field', url: ZARAA_IMAGES.irrigation, category: 'Water' },
    { id: 'media-leaf-inspection', title: 'Leaf Disease Inspection', url: ZARAA_IMAGES.diseaseInspection, category: 'Diagnostics' },
  ];

  const tasks: Array<Promise<void>> = [
    ensureIfMissing('websiteSettings', 'main', {
      ...DEFAULT_WEBSITE_SETTINGS,
      updatedAt: serverTimestamp(),
    }),
    ...DEFAULT_ANNOUNCEMENTS.map((ann) => ensureIfMissing('announcements', ann.id, ann)),
    ...DEFAULT_CROP_CATEGORIES.map((cat) => ensureIfMissing('cropCategories', cat.id, cat)),
    ...DEFAULT_CROPS.map((crop) =>
      ensureIfMissing('crops', crop.id, { ...crop, updatedAt: serverTimestamp() })
    ),
    ...DEFAULT_CROP_IMAGES.map((img) =>
      ensureIfMissing('cropImages', img.id, { ...img, createdAt: serverTimestamp() })
    ),
    ...DEFAULT_DISEASES.map((dis) => ensureIfMissing('diseases', dis.id, dis)),
    ...DEFAULT_VIDEOS.map((vid) => ensureIfMissing('videos', vid.id, vid)),
    ...DEFAULT_KNOWLEDGE_ARTICLES.map((art) =>
      ensureIfMissing('knowledgeArticles', art.id, { ...art, updatedAt: serverTimestamp() })
    ),
    ...DEFAULT_SEASONAL_INFO.map((season) =>
      ensureIfMissing('seasonal_information', season.id, season)
    ),
    ...DEFAULT_CROP_CALENDAR.map((cal) => ensureIfMissing('cropCalendar', cal.id, cal)),
    ...DEFAULT_WATER_MANAGEMENT.map((wm) => ensureIfMissing('waterManagement', wm.id, wm)),
    ...DEFAULT_FERTILIZER_MANAGEMENT.map((fm) =>
      ensureIfMissing('fertilizerManagement', fm.id, fm)
    ),
    ...DEFAULT_CROP_MANAGEMENT.map((cm) => ensureIfMissing('cropManagement', cm.id, cm)),
    ...defaultMediaAssets.map((asset) =>
      ensureIfMissing('media', asset.id, {
        ...asset,
        type: 'image',
        createdAt: serverTimestamp(),
      })
    ),
    ensureIfMissing('adminSettings', 'ai', {
      id: 'ai',
      aiModel: 'gemini-4-hydrogen',
      aiSystemGuidance: 'Focus on practical, soil-tested, safe agronomy guidance for farmers.',
      defaultVoiceLang: 'en',
      updatedAt: serverTimestamp(),
    }),
  ];

  await Promise.all(tasks);
  return { addedCount };
}

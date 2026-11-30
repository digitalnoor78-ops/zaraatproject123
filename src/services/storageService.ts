import { deleteObject, getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import { firebaseApp } from '../lib/firebase';

const getStorageInstance = () => getStorage(firebaseApp);

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

export async function uploadFileToStorage(
  file: File,
  folder: 'public/crops' | 'public/gallery' | 'public/branding' | 'public/videos' | 'farmers/scans'
): Promise<{ downloadUrl: string; storagePath: string }> {
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase());
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type.toLowerCase());

  if (!isImage && !isVideo) {
    throw new Error('Unsupported file format. Please upload JPG, JPEG, PNG, WEBP, or MP4/WEBM video.');
  }

  if (isImage && file.size > 10 * 1024 * 1024) {
    throw new Error('Image size must be 10 MB or smaller.');
  }

  if (isVideo && file.size > 100 * 1024 * 1024) {
    throw new Error('Video size must be 100 MB or smaller.');
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `zaraa/${folder}/${Date.now()}_${sanitizedName}`;
  const storageRef = ref(getStorageInstance(), storagePath);

  await uploadBytes(storageRef, file, { contentType: file.type });
  const downloadUrl = await getDownloadURL(storageRef);

  return { downloadUrl, storagePath };
}

export async function deleteStorageAssetByUrl(url: string): Promise<void> {
  if (!url.includes('firebasestorage')) return;
  try {
    const storageRef = ref(getStorageInstance(), url);
    await deleteObject(storageRef);
  } catch (err) {
    console.warn('Could not delete asset from Storage:', err);
  }
}

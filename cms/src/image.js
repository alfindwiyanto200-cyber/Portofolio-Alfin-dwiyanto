import { bytesToBase64 } from './github';

const MAX_SIDE = 2400; // px, longest side after resize
const QUALITY = 0.85;
const MAX_INPUT_MB = 30;
const MAX_VIDEO_MB = 25;

export function isVideoFile(file) {
  return (
    file.type === 'video/mp4' ||
    file.type === 'video/webm' ||
    /\.(mp4|webm)$/i.test(file.name || '')
  );
}

export function isSupportedMediaFile(file) {
  return file.type.startsWith('image/') || isVideoFile(file);
}

/**
 * Prepares an image or short video for upload.
 * - JPG/PNG/WebP are resized (max 2400px) and converted to WebP to keep the site fast.
 * - GIF, SVG, and MP4/WebM videos are uploaded as-is.
 * Returns { base64, ext, previewUrl, sizeKB, isVideo }.
 */
export async function prepareImage(file) {
  const isVideo = isVideoFile(file);
  if (!file.type.startsWith('image/') && !isVideo) {
    throw new Error(`${file.name} bukan gambar atau video MP4/WebM.`);
  }
  const maxMB = isVideo ? MAX_VIDEO_MB : MAX_INPUT_MB;
  if (file.size > maxMB * 1024 * 1024) {
    throw new Error(`${file.name} terlalu besar (maks ${maxMB} MB).`);
  }

  const keepOriginal = isVideo || file.type === 'image/gif' || file.type === 'image/svg+xml';
  let blob = file;
  let ext = (file.name.split('.').pop() || (isVideo ? 'mp4' : 'img')).toLowerCase();

  if (!keepOriginal) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    blob = await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal memproses gambar.'))), 'image/webp', QUALITY)
    );
    ext = 'webp';
  }

  const bytes = new Uint8Array(await blob.arrayBuffer());
  return {
    base64: bytesToBase64(bytes),
    ext,
    previewUrl: URL.createObjectURL(blob),
    sizeKB: Math.round(bytes.length / 1024),
    isVideo,
  };
}

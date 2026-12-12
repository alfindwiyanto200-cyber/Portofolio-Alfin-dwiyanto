import { bytesToBase64 } from './github';

const MAX_SIDE = 2400; // px, longest side after resize
const QUALITY = 0.85;
const MAX_INPUT_MB = 30;

/**
 * Prepares an image for upload.
 * - JPG/PNG/WebP are resized (max 2400px) and converted to WebP to keep the site fast.
 * - GIF and SVG are uploaded as-is (to keep animation / vector).
 * Returns { base64, ext, previewUrl, sizeKB }.
 */
export async function prepareImage(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error(`${file.name} bukan file gambar.`);
  }
  if (file.size > MAX_INPUT_MB * 1024 * 1024) {
    throw new Error(`${file.name} terlalu besar (maks ${MAX_INPUT_MB} MB).`);
  }

  const keepOriginal = file.type === 'image/gif' || file.type === 'image/svg+xml';
  let blob = file;
  let ext = (file.name.split('.').pop() || 'img').toLowerCase();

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
  };
}

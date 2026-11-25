/**
 * Hosting platforms cap request bodies (Vercel: 4.5 MB), while users may pick photos up to 10 MB.
 * Large images are shrunk in the browser before upload; the model works at far lower resolution anyway.
 */
export const UPLOAD_SOFT_LIMIT = 3.5 * 1024 * 1024;
export const MAX_SIDE = 2048;

export function needsDownscale(file: { size: number }): boolean {
  return file.size > UPLOAD_SOFT_LIMIT;
}

export function fitWithin(width: number, height: number, maxSide: number): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** Browser-only. Returns the original file when it is already small enough or cannot be decoded. */
export async function prepareUpload(file: File): Promise<File> {
  if (!needsDownscale(file)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_SIDE);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92));
    if (!blob) return file;
    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
    return new File([blob], name, { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

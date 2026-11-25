export const MAX_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
export type AcceptedType = (typeof ACCEPTED_TYPES)[number];

export const ERR_TYPE = 'Yalnızca PNG, JPG veya WEBP yükleyebilirsiniz.';
export const ERR_SIZE = "Dosya 10 MB'tan büyük olamaz.";
export const ERR_EMPTY = 'Dosya boş.';
export const ERR_NOT_IMAGE = 'Geçersiz görüntü dosyası.';

/** Checks declared type and size. Returns a Turkish error message, or null if OK. */
export function validateImageFile(f: { type: string; size: number }): string | null {
  if (!(ACCEPTED_TYPES as readonly string[]).includes(f.type)) return ERR_TYPE;
  if (f.size === 0) return ERR_EMPTY;
  if (f.size > MAX_BYTES) return ERR_SIZE;
  return null;
}

/** Detects the real image type from the file's magic bytes. */
export function sniffImageType(bytes: Uint8Array): AcceptedType | null {
  const at = (i: number) => bytes[i];
  if (bytes.length >= 4 && at(0) === 0x89 && at(1) === 0x50 && at(2) === 0x4e && at(3) === 0x47) return 'image/png';
  if (bytes.length >= 3 && at(0) === 0xff && at(1) === 0xd8 && at(2) === 0xff) return 'image/jpeg';
  if (bytes.length >= 12) {
    const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
    if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  }
  return null;
}

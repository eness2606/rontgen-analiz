import { expect, test } from 'vitest';
import { MAX_BYTES, sniffImageType, validateImageFile } from '@/lib/validate-file';

test('rejects wrong type, too big and empty files', () => {
  expect(validateImageFile({ type: 'application/pdf', size: 10 })).toMatch(/PNG, JPG veya WEBP/);
  expect(validateImageFile({ type: 'image/png', size: MAX_BYTES + 1 })).toMatch(/10 MB/);
  expect(validateImageFile({ type: 'image/png', size: 0 })).toMatch(/boş/);
});

test('accepts png, jpeg and webp up to 10 MB', () => {
  expect(validateImageFile({ type: 'image/jpeg', size: 1000 })).toBeNull();
  expect(validateImageFile({ type: 'image/png', size: MAX_BYTES })).toBeNull();
  expect(validateImageFile({ type: 'image/webp', size: 5 })).toBeNull();
});

test('sniffs magic bytes', () => {
  expect(sniffImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]))).toBe('image/png');
  expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
  expect(sniffImageType(new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 '))).toBe('image/webp');
  expect(sniffImageType(new TextEncoder().encode('hello'))).toBeNull();
  expect(sniffImageType(new Uint8Array([]))).toBeNull();
});

export const CLASS_KEYS = ['normal', 'pneumonia', 'tuberculosis', 'covid19'] as const;

export type ClassKey = (typeof CLASS_KEYS)[number];

export interface ClassMeta {
  /** Turkish display name */
  label: string;
  /** Medical / English name shown as a secondary label */
  latin: string;
  /** In-page anchor on /hastaliklar */
  anchor: string;
  /** CSS color for this class, from the theme tokens */
  colorVar: string;
}

export const CLASS_META: Record<ClassKey, ClassMeta> = {
  normal: { label: 'Normal', latin: 'Bulgu yok', anchor: 'normal', colorVar: 'var(--color-c-normal)' },
  pneumonia: { label: 'Zatürre', latin: 'Pneumonia', anchor: 'zaturre', colorVar: 'var(--color-c-pneumonia)' },
  tuberculosis: { label: 'Tüberküloz', latin: 'Tuberculosis', anchor: 'tuberkuloz', colorVar: 'var(--color-c-tuberculosis)' },
  covid19: { label: 'COVID-19', latin: 'SARS-CoV-2', anchor: 'covid-19', colorVar: 'var(--color-c-covid19)' },
};

export function isClassKey(value: unknown): value is ClassKey {
  return typeof value === 'string' && (CLASS_KEYS as readonly string[]).includes(value);
}

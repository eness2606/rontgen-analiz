/** Models the backend serves. The backend's GET /models is the source of truth; this is the offline fallback. */
export const MODEL_IDS = ['resnet50', 'densenet121'] as const;
export type ModelId = (typeof MODEL_IDS)[number];
export const DEFAULT_MODEL: ModelId = 'resnet50';

export interface ModelInfo {
  id: string;
  label: string;
  /** false = no weight file loaded, the backend answers in demo mode */
  ready: boolean;
}

export interface ModelList {
  default: string;
  models: ModelInfo[];
}

const LABELS: Record<ModelId, string> = { resnet50: 'ResNet50', densenet121: 'DenseNet121' };

export const DEMO_MODEL_LIST: ModelList = {
  default: DEFAULT_MODEL,
  models: MODEL_IDS.map((id) => ({ id, label: LABELS[id], ready: false })),
};

export function isModelId(v: unknown): v is ModelId {
  return typeof v === 'string' && (MODEL_IDS as readonly string[]).includes(v);
}

export function modelLabel(id: string | null | undefined): string | null {
  if (!id) return null;
  return isModelId(id) ? LABELS[id] : id;
}

import type { ClassKey } from './classes';

/** Contract shared with the backend team — see docs/superpowers/specs (section 6.5). */
export interface PredictResponse {
  prediction: ClassKey;
  confidence: number;
  probabilities: Record<ClassKey, number>;
  /** Image URL (usually a data: URL) with the same aspect ratio as the input, or null. */
  heatmap: string | null;
  model_version: string;
  processing_ms: number;
  /** Which model answered (e.g. 'resnet50'); null when the backend does not say. */
  model: string | null;
}

export interface PredictError {
  error: string;
}

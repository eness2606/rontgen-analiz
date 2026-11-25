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
}

export interface PredictError {
  error: string;
}

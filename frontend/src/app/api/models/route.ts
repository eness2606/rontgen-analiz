import { connection } from 'next/server';
import { DEMO_MODEL_LIST } from '@/lib/models';

/**
 * GET /api/models — the models the analysis page can offer.
 * Relays the backend's GET /models; without a backend (or when it is down) lists both models in demo mode.
 */
export async function GET(): Promise<Response> {
  // Answer per request (the backend's state changes when weights are added), never a build-time snapshot.
  // connection() throws outside a Next request scope, e.g. in unit tests; there it has nothing to opt out of.
  try {
    await connection();
  } catch {
    /* not inside a request */
  }
  const backend = process.env.BACKEND_URL?.trim();
  if (!backend) return Response.json(DEMO_MODEL_LIST);
  try {
    const res = await fetch(`${backend.replace(/\/+$/, '')}/models`, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return Response.json(DEMO_MODEL_LIST);
    return Response.json(await res.json());
  } catch {
    return Response.json(DEMO_MODEL_LIST);
  }
}

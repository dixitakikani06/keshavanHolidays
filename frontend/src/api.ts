import type { Site, Trip } from './types';

export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string[]> = {}) { super(message); }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch('/api/public' + path, init);
  if (r.status === 204) return undefined as T;
  const body = await r.json().catch(() => null);
  if (!r.ok) throw new ApiError(r.status, body?.errors ? 'Please check the marked fields.' : body?.title ?? 'Something went wrong. Please try again.', body?.errors);
  return body as T;
}

export const getSite = () => call<Site>('/site');
export const getTrip = (slug: string) => call<Trip>('/trips/' + encodeURIComponent(slug));
export const sendEnquiry = (data: Record<string, string>) =>
  call<void>('/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });

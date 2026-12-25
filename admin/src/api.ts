export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string> = {}) { super(message); }
}

/** Calls the admin API. The login itself is a cookie that scripts cannot read. */
export async function api<T = void>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const isFile = body instanceof FormData;
  let r: Response;
  try {
    r = await fetch('/api/admin' + path, {
      method, credentials: 'same-origin',
      headers: { 'X-Keshvam-Admin': '1', ...(body && !isFile ? { 'Content-Type': 'application/json' } : {}) },
      body: isFile ? body : body ? JSON.stringify(body) : undefined
    });
  } catch { throw new ApiError(0, 'We could not reach the server. Check your connection and try again.'); }
  if (r.status === 204) return undefined as T;
  const data = await r.json().catch(() => null);
  if (r.ok) return data as T;
  if (r.status === 401 && !path.startsWith('/auth/')) dispatchEvent(new Event('signed-out'));
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries((data?.errors ?? {}) as Record<string, string[]>)) fields[k.charAt(0).toLowerCase() + k.slice(1)] = v[0];
  const first = Object.values(fields)[0];
  throw new ApiError(r.status, first ? `Please check the form. ${first}` : data?.title ?? 'Something went wrong. Please try again.', fields);
}
export const problem = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

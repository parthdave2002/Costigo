const configuredUrl = import.meta.env.VITE_API_URL as string | undefined;
export const API_URL = (configuredUrl ?? '').replace(/\/$/, '');

export interface ApiErrorResponse {
  message?: string;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  accessToken?: string | null,
): Promise<T> {
  if (!API_URL) throw new Error('VITE_API_URL is not configured.');

  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    let message = 'The server request failed.';
    try {
      const body = await response.json() as ApiErrorResponse;
      if (body.message) message = body.message;
    } catch {
      // Keep the generic error when the response has no JSON body.
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}

'use client';
import { ApiError, errorMessage } from './api-error';
import { navigate } from '../navigation';
let redirecting = false;
export async function clientFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const response = await fetch(input, { ...init, cache: 'no-store' });
  if (response.status !== 401) return response;
  if (!redirecting && typeof window !== 'undefined') {
    redirecting = true;
    navigate('/login?expired=1');
  }
  throw new ApiError(401, 'Tu sesión ha expirado. Volvé a iniciar sesión.');
}
export async function clientJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await clientFetch(input, init);
  const payload: unknown = await response.json();
  if (!response.ok) throw new ApiError(response.status, errorMessage(response.status, payload));
  return payload as T;
}

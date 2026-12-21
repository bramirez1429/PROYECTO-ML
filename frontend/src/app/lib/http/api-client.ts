import { NextRequest, NextResponse } from 'next/server';
import { errorMessage } from './api-error';
import { sessionExpiredResponse } from './auth-session';

const base = process.env.API_BASE_URL ?? 'http://127.0.0.1:8080';
export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type Options = { method?: Method; body?: unknown; query?: string };

export async function privateApi(
  request: NextRequest,
  path: string,
  options: Options = {},
): Promise<NextResponse> {
  const token = request.cookies.get('access_token')?.value;
  if (!token) return sessionExpiredResponse(request);
  let response: Response;
  try {
    response = await authenticatedFetch(token, path, options);
  } catch {
    return NextResponse.json({ message: errorMessage(503, {}) }, { status: 503 });
  }
  const text = await response.text();
  let payload: unknown = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { message: 'El servicio devolvió una respuesta inválida.' };
  }
  if (response.status === 401) return sessionExpiredResponse(request);
  return NextResponse.json(
    response.ok
      ? payload
      : { ...(payload as object), message: errorMessage(response.status, payload) },
    { status: response.status },
  );
}

export function authenticatedFetch(token: string, path: string, options: Options = {}) {
  return fetch(`${base}${path}${options.query ?? ''}`, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: 'no-store',
  });
}

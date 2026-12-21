import { NextRequest, NextResponse } from 'next/server';
import { clearSession } from '../../../../lib/http/auth-session';
import { errorMessage } from '../../../../lib/http/api-error';

const apiBaseUrl = process.env.API_BASE_URL ?? 'http://127.0.0.1:8080';

function errorResponse(status: number, message: string) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  const { action } = await context.params;
  if (!['login', 'register', 'logout'].includes(action)) {
    return errorResponse(404, 'No se encontró el recurso solicitado.');
  }

  const response = await fetch(`${apiBaseUrl}/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: action === 'logout' ? undefined : JSON.stringify(await request.json()),
    cache: 'no-store',
  });

  if (action === 'logout') {
    return clearSession(
      NextResponse.json({}, { status: response.ok ? 200 : response.status }),
      request,
    );
  }

  const payload = await response.json();
  if (!response.ok) {
    return errorResponse(response.status, errorMessage(response.status, payload));
  }

  const result = NextResponse.json({ user: payload.user });
  const isSecurePreview = request.headers.get('x-forwarded-proto')?.includes('https') ?? false;
  result.cookies.set('access_token', payload.accessToken, {
    httpOnly: true,
    sameSite: isSecurePreview ? 'none' : 'lax',
    secure: isSecurePreview,
    path: '/',
    maxAge: 60 * 60,
  });
  return result;
}

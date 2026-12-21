import { NextRequest, NextResponse } from 'next/server';

export function clearSession(response: NextResponse, request: NextRequest): NextResponse {
  const secure = request.headers.get('x-forwarded-proto')?.includes('https') ?? false;
  response.cookies.set('access_token', '', {
    httpOnly: true,
    sameSite: secure ? 'none' : 'lax',
    secure,
    path: '/',
    maxAge: 0,
    expires: new Date(0),
  });
  return response;
}

export function sessionExpiredResponse(request: NextRequest): NextResponse {
  return clearSession(
    NextResponse.json(
      { message: 'Tu sesión ha expirado. Volvé a iniciar sesión.', code: 'SESSION_EXPIRED' },
      { status: 401 },
    ),
    request,
  );
}

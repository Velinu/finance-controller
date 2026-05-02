import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_URL ?? 'http://localhost:3000';
const SECURE = process.env.NODE_ENV === 'production';

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get('refresh_token')?.value;
  if (!refreshToken) return NextResponse.json({ error: 'No refresh token' }, { status: 401 });

  const res = await fetch(`${BACKEND}/auth/refresh`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${refreshToken}` },
  });

  if (!res.ok) return NextResponse.json({ error: 'Refresh failed' }, { status: 401 });

  const { accessToken } = await res.json();
  const response = NextResponse.json({ ok: true });

  response.cookies.set('access_token', accessToken, {
    httpOnly: true, secure: SECURE, sameSite: 'strict', maxAge: 60 * 15,
  });

  return response;
}

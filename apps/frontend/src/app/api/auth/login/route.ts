import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_URL ?? 'http://localhost:3000';
const SECURE = process.env.NODE_ENV === 'production';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(`${BACKEND}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.json();
    return NextResponse.json(error, { status: res.status });
  }

  const { accessToken, refreshToken } = await res.json();
  const response = NextResponse.json({ ok: true });

  response.cookies.set('access_token', accessToken, {
    httpOnly: true, secure: SECURE, sameSite: 'strict', maxAge: 60 * 15,
  });
  response.cookies.set('refresh_token', refreshToken, {
    httpOnly: true, secure: SECURE, sameSite: 'strict', maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}

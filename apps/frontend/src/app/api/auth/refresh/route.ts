import { NextRequest, NextResponse } from 'next/server';
import { serverApi } from '@/lib/server-api';
import { AxiosError } from 'axios';

const SECURE = process.env.NODE_ENV === 'production';

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get('refresh_token')?.value;
  if (!refreshToken) return NextResponse.json({ error: 'No refresh token' }, { status: 401 });

  try {
    const { data } = await serverApi.post<{ accessToken: string }>(
      '/auth/refresh',
      {},
      { headers: { Authorization: `Bearer ${refreshToken}` } },
    );

    const response = NextResponse.json({ ok: true });

    response.cookies.set('access_token', data.accessToken, {
      httpOnly: true, secure: SECURE, sameSite: 'strict', maxAge: 60 * 15,
    });

    return response;
  } catch (err) {
    const error = err as AxiosError;
    return NextResponse.json({ error: 'Refresh failed' }, { status: error.response?.status ?? 401 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { serverApi } from '@/lib/server-api';
import { AxiosError } from 'axios';

const SECURE = process.env.NODE_ENV === 'production';

export async function POST(req: NextRequest) {
  const body = await req.json();

  try {
    const { data } = await serverApi.post<{ accessToken: string; refreshToken: string }>(
      '/auth/login',
      body,
    );

    const response = NextResponse.json({ ok: true });

    response.cookies.set('access_token', data.accessToken, {
      httpOnly: true, secure: SECURE, sameSite: 'strict', maxAge: 60 * 15,
    });
    response.cookies.set('refresh_token', data.refreshToken, {
      httpOnly: true, secure: SECURE, sameSite: 'strict', maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    const error = err as AxiosError;
    return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
  }
}

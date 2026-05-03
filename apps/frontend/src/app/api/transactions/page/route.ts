import { NextRequest, NextResponse } from 'next/server';
import { serverApi } from '@/lib/server-api';
import { AxiosError } from 'axios';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('access_token')?.value;
  if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const page = searchParams.get('page') ?? '1';
  const limit = searchParams.get('limit') ?? '10';

  try {
    const { data } = await serverApi.get('/transactions/page', {
      headers: { Authorization: `Bearer ${token}` },
      params: { page, limit },
    });
    return NextResponse.json(data);
  } catch (err) {
    const error = err as AxiosError;
    return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
  }
}

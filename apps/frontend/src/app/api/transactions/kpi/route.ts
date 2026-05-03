import { NextRequest, NextResponse } from 'next/server';
import { serverApi } from '@/lib/server-api';
import { AxiosError } from 'axios';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('access_token')?.value;
  if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  try {
    const { data } = await serverApi.get('/transactions/kpi', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return NextResponse.json(data);
  } catch (err) {
    const error = err as AxiosError;
    return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 });
  }
}

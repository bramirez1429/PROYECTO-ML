import { NextRequest } from 'next/server';
import { privateApi } from '../../../lib/http/api-client';

export async function GET(request: NextRequest) {
  return privateApi(request, '/orders', { query: request.nextUrl.search });
}

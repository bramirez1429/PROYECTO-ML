import { NextRequest } from 'next/server';
import { privateApi } from '../../../lib/http/api-client';

async function forward(request: NextRequest) {
  return privateApi(request, '/products', {
    method: request.method as 'GET' | 'POST',
    query: request.nextUrl.search,
    body: request.method === 'POST' ? await request.json() : undefined,
  });
}

export async function GET(request: NextRequest) {
  return forward(request);
}
export async function POST(request: NextRequest) {
  return forward(request);
}

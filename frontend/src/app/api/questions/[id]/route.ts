import { NextRequest } from 'next/server';
import { privateApi } from '../../../../lib/http/api-client';
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return privateApi(request, `/questions/${(await context.params).id}`);
}

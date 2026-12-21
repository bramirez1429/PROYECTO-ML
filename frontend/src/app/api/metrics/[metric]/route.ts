import { NextRequest, NextResponse } from 'next/server';
import { privateApi } from '../../../../lib/http/api-client';
export async function GET(request: NextRequest, context: { params: Promise<{ metric: string }> }) {
  const metric = (await context.params).metric;
  if (!['overview', 'trends', 'top-products', 'questions'].includes(metric))
    return NextResponse.json({ message: 'Métrica no encontrada.' }, { status: 404 });
  return privateApi(request, `/metrics/${metric}`);
}

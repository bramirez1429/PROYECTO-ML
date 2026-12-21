import type { QuestionFilters, QuestionItem, QuestionsResponse } from '../types';
import { clientFetch } from '../../../../lib/http/client-fetch';
function query(filters: QuestionFilters, page?: number) {
  const params = new URLSearchParams({ limit: '10', includeResolved: 'true' });
  if (page) params.set('page', String(page));
  if (filters.search) {
    if (/^(ORD|SEED)-/i.test(filters.search)) params.set('orderNumber', filters.search);
    else params.set('buyer', filters.search);
  }
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.from) params.set('dateFrom', filters.from);
  if (filters.to) params.set('dateTo', filters.to);
  return params;
}
async function payload<T>(request: Promise<Response>, label: string): Promise<T> {
  const response = await request;
  const text = await response.text();
  let value: unknown;

  try {
    value = text ? JSON.parse(text) : {};
  } catch {
    throw new Error('El servidor devolvió una respuesta inválida al cargar las preguntas.');
  }

  if (!response.ok) {
    const message = (value as { message?: string | string[] }).message;
    throw new Error(
      Array.isArray(message) ? message[0] : (message ?? 'No se pudieron cargar las preguntas.'),
    );
  }

  return value as T;
}

function list(filters: QuestionFilters, page: number) {
  const params = query(filters, page);
  return payload<QuestionsResponse>(clientFetch(`/api/questions?${params}`), 'list').then(
    (value) => {
      if (
        !Array.isArray(value.data) ||
        !Number.isFinite(value.total) ||
        !Number.isFinite(value.page) ||
        !Number.isFinite(value.limit)
      )
        throw new Error('La respuesta de preguntas no tiene el formato esperado.');
      return value;
    },
  );
}

function stats(filters: QuestionFilters) {
  return payload<Record<string, number>>(
    clientFetch(`/api/questions/stats?${query(filters)}`),
    'stats',
  ).then((value) => {
    if (!value || Array.isArray(value) || typeof value !== 'object')
      throw new Error('La respuesta de estadísticas no tiene el formato esperado.');
    return value;
  });
}

export const questionsApi = {
  list,
  stats,
  detail: (id: string) => payload<QuestionItem>(clientFetch(`/api/questions/${id}`), 'detail'),
  reply: (id: string, body: string) =>
    payload<QuestionItem>(
      clientFetch(`/api/questions/${id}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      }),
      'reply',
    ),
  orderQuestions: (orderId: string) =>
    payload<QuestionItem[]>(clientFetch(`/api/orders/${orderId}/questions`), 'order-questions'),
  query,
};

import { type QuestionItem } from '../app/dashboard/questions/types';

export const jsonResponse = (body: unknown, status = 200) =>
  ({
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
    text: async () => JSON.stringify(body),
    headers: { get: () => null },
  }) as unknown as Response;

export const question: QuestionItem = {
  id: 'question-1',
  body: '<script>alert(1)</script> Necesito ayuda',
  status: 'OPEN',
  priority: 'HIGH',
  priorityScore: 50,
  createdAt: '2026-12-20T12:00:00.000Z',
  resolvedAt: null,
  order: {
    id: 'order-1',
    orderNumber: 'ORD-001',
    buyerName: 'Ana Pérez',
    buyerEmail: 'ana@example.com',
    totalAmount: 12000,
    currency: 'ARS',
  },
  orderItem: { id: 'item-1', productName: 'Vestido azul', sku: 'SKU-1' },
  replies: [],
};

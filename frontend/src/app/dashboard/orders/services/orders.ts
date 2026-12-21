import type { Order } from '../components/order-panel';
import { clientJson } from '../../../../lib/http/client-fetch';

function message(payload: unknown, fallback: string) {
  const value = payload as { message?: string | string[] };
  return Array.isArray(value.message) ? value.message[0] : value.message || fallback;
}

export async function getOrder(id: string): Promise<Order> {
  return clientJson<Order>(`/api/orders/${id}`);
}

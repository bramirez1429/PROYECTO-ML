
'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { orderStatusLabels, orderStatuses, type OrderStatus } from '../../config/order-status';
import { ordersText } from '../../config/orders';
import { questionsApi } from '../questions/services/questions';
import type { QuestionItem } from '../questions/types';
import OrderPanel, { OrderStatusBadge, type Order } from './components/order-panel';
import { getOrder } from './services/orders';
import { clientJson } from '../../../lib/http/client-fetch';

type ListResponse = {
  data: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
};
const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });
const date = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'America/Argentina/Buenos_Aires',
  hourCycle: 'h23',
});

export default function OrdersList() {
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [result, setResult] = useState<ListResponse | null>(null);
  const [selected, setSelected] = useState<Order | null>(null);
  const [orderQuestions, setOrderQuestions] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSearch(term), 300);
    return () => clearTimeout(timer);
  }, [term]);
  const load = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search) {
        if (search.toUpperCase().includes('SEED-')) params.set('orderNumber', search);
        else params.set('buyer', search);
      }
      if (status) params.set('status', status);
      if (from) params.set('dateFrom', from);
      if (to) params.set('dateTo', to);
      try {
        setResult(await clientJson<ListResponse>(`/api/orders?${params}`));
      } catch (reason) {
        setError((reason as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [search, status, from, to],
  );
  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);
  async function open(order: Order) {
    setError('');
    try {
      setSelected(await getOrder(order.id));
      setOrderQuestions(await questionsApi.orderQuestions(order.id));
    } catch (reason) {
      setError((reason as Error).message);
    }
  }
  async function updateStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const status = String(new FormData(event.currentTarget).get('status')) as OrderStatus;
    setUpdating(true);
    setError('');
    try {
      setSelected(
        await clientJson<Order>(`/api/orders/${selected.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        }),
      );
      await load(result?.page);
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setUpdating(false);
    }
  }
  function clear() {
    setTerm('');
    setSearch('');
    setStatus('');
    setFrom('');
    setTo('');
  }
  const orders = result?.data ?? [];
  return (
    <section className="orders-page">
      <div className="content-card orders-card">
        <p className="muted">
          {result?.total ?? 0} {result?.total === 1 ? ordersText.oneFound : ordersText.manyFound}
        </p>
        <div className="order-filters">
          <input
            aria-label={ordersText.searchLabel}
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder={ordersText.searchPlaceholder}
          />
          <select
            aria-label={ordersText.status}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">{ordersText.allStatuses}</option>
            {orderStatuses.map((item) => (
              <option key={item} value={item}>
                {orderStatusLabels[item]}
              </option>
            ))}
          </select>
          <input
            aria-label={ordersText.fromDate}
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
          <input
            aria-label={ordersText.toDate}
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
          <button className="secondary" onClick={clear}>
            {ordersText.clearFilters}
          </button>
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <div className="list-skeleton" aria-label={ordersText.loading} aria-busy="true">
            <span />
            <span />
            <span />
          </div>
        ) : orders.length === 0 ? (
          <p className="empty">{ordersText.empty}</p>
        ) : (
          <>
            <div className="product-table">
              <table>
                <thead>
                  <tr>
                    <th>{ordersText.order}</th>
                    <th>{ordersText.date}</th>
                    <th>{ordersText.buyer}</th>
                    <th>{ordersText.products}</th>
                    <th>{ordersText.total}</th>
                    <th>{ordersText.status}</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.orderNumber}</td>
                      <td>{date.format(new Date(order.createdAt))}</td>
                      <td>{order.buyerName}</td>
                      <td>{order.items?.length ?? ordersText.view}</td>
                      <td>{money.format(order.totalAmount)}</td>
                      <td>
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td>
                        <button className="table-action" onClick={() => void open(order)}>
                          {ordersText.view}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <button
                className="secondary"
                disabled={result?.page === 1}
                onClick={() => void load((result?.page ?? 1) - 1)}
              >
                <ChevronLeft size={17} /> {ordersText.previous}
              </button>
              <span>
                {ordersText.page} {result?.page} {ordersText.of} {result?.totalPages}
              </span>
              <button
                className="secondary"
                disabled={!result?.hasNextPage}
                onClick={() => void load((result?.page ?? 1) + 1)}
              >
                {ordersText.next} <ChevronRight size={17} />
              </button>
            </div>
          </>
        )}
      </div>
      {selected && (
        <OrderPanel
          order={selected}
          updating={updating}
          questions={orderQuestions}
          onClose={() => {
            setSelected(null);
            setOrderQuestions([]);
          }}
          onUpdate={updateStatus}
        />
      )}
    </section>
  );
}

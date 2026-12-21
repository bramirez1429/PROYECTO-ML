'use client';

import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import {
  orderStatusLabels,
  orderStatusTransitions,
  type OrderStatus,
} from '../../../config/order-status';
import { ordersText } from '../../../config/orders';
import { questionsApi } from '../../questions/services/questions';
import type { QuestionItem } from '../../questions/types';
import QuestionDrawer from '../../questions/components/QuestionDrawer';

export type OrderItem = {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};
export type Order = {
  id: string;
  orderNumber: string;
  buyerName: string;
  buyerEmail: string;
  status: OrderStatus;
  totalAmount: number;
  currency: string;
  createdAt: string;
  items?: OrderItem[];
};

type Props = {
  order: Order;
  onClose: () => void;
  highlightedItemId?: string;
  questions?: QuestionItem[];
  updating?: boolean;
  onUpdate?: (event: FormEvent<HTMLFormElement>) => void;
};

const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });
const date = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'America/Argentina/Buenos_Aires',
  hourCycle: 'h23',
});

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`order-status ${status.toLowerCase()}`}>{orderStatusLabels[status]}</span>
  );
}

export default function OrderPanel({
  order,
  onClose,
  highlightedItemId,
  questions,
  updating = false,
  onUpdate,
}: Props) {
  const [activeQuestion, setActiveQuestion] = useState<QuestionItem | null>(null);
  const allowed = onUpdate ? (orderStatusTransitions[order.status] ?? []) : [];
  const units = order.items?.reduce((total, item) => total + item.quantity, 0) ?? 0;

  async function reply(body: string) {
    if (!activeQuestion) return;
    const updated = await questionsApi.reply(activeQuestion.id, body);
    setActiveQuestion(await questionsApi.detail(updated.id));
  }

  return (
    <>
      <button
        className="order-panel-backdrop"
        aria-label={ordersText.closeDetails}
        onClick={onClose}
      />
      <aside className="order-panel" aria-label={ordersText.details}>
        <div className="panel-title">
          <div>
            <p className="section-eyebrow">{ordersText.details}</p>
            <h2>{order.orderNumber}</h2>
          </div>
          <button className="icon-button" aria-label={ordersText.closeDetails} onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <OrderStatusBadge status={order.status} />
        <section className="buyer-details">
          <strong>{order.buyerName}</strong>
          <span>{order.buyerEmail}</span>
          <span>{date.format(new Date(order.createdAt))}</span>
        </section>
        <h3>{ordersText.items}</h3>
        <div className="order-items">
          {order.items?.map((item) => (
            <div
              className={`order-item${item.id === highlightedItemId ? ' highlighted' : ''}`}
              key={item.id}
            >
              <div>
                <strong>{item.productName}</strong>
                <span>
                  {item.sku} · {ordersText.quantity} {item.quantity}
                </span>
              </div>
              <div>
                <span>
                  {money.format(item.unitPrice)} {ordersText.each}
                </span>
                <strong>{money.format(item.subtotal)}</strong>
              </div>
            </div>
          ))}
        </div>
        <div className="order-units">
          <span>Unidades totales</span>
          <strong>{units}</strong>
        </div>
        {questions && (
          <section className="order-questions">
            <h3>Preguntas del pedido</h3>
            {questions.length ? (
              questions.map((question) => (
                <button
                  className="secondary"
                  key={question.id}
                  onClick={() => void questionsApi.detail(question.id).then(setActiveQuestion)}
                >
                  {question.status === 'RESOLVED' ? 'Ver conversación' : 'Responder'}:{' '}
                  {question.body}
                </button>
              ))
            ) : (
              <p className="muted">No hay preguntas para este pedido.</p>
            )}
          </section>
        )}
        <div className="order-total">
          <span>{ordersText.total}</span>
          <strong>{money.format(order.totalAmount)}</strong>
        </div>
        {allowed.length > 0 && (
          <form className="status-form" onSubmit={onUpdate}>
            <label>
              {ordersText.updateStatus}
              <select name="status" defaultValue={allowed[0]}>
                {allowed.map((status) => (
                  <option key={status} value={status}>
                    {orderStatusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <button disabled={updating}>
              {updating ? ordersText.updating : ordersText.updateStatus}
            </button>
          </form>
        )}
      </aside>
      {activeQuestion && (
        <QuestionDrawer
          question={activeQuestion}
          onClose={() => setActiveQuestion(null)}
          onReply={reply}
        />
      )}
    </>
  );
}

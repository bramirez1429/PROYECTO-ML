'use client';
import { X } from 'lucide-react';
import type { QuestionItem } from '../types';
import PriorityBadge from './PriorityBadge';
import QuestionStatusBadge from './QuestionStatusBadge';
import ReplyForm from './ReplyForm';
const formatter = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Argentina/Buenos_Aires',
});
export default function QuestionDrawer({
  question,
  onClose,
  onReply,
}: {
  question: QuestionItem;
  onClose: () => void;
  onReply: (body: string) => Promise<void>;
}) {
  return (
    <>
      <button className="order-panel-backdrop" aria-label="Cerrar conversación" onClick={onClose} />
      <aside className="question-drawer" aria-label="Conversación de la pregunta">
        <div className="panel-title">
          <div>
            <p className="section-eyebrow">Consulta del comprador</p>
            <h2>{question.order.buyerName}</h2>
          </div>
          <button className="icon-button" aria-label="Cerrar" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="question-tags">
          <QuestionStatusBadge status={question.status} />
          <PriorityBadge priority={question.priority} />
        </div>
        <section className="drawer-info">
          <strong>{question.order.orderNumber}</strong>
          <span>{question.order.buyerEmail}</span>
          {question.orderItem && <span>Producto: {question.orderItem.productName}</span>}
          <span>{formatter.format(new Date(question.createdAt))}</span>
        </section>
        <section className="conversation">
          <div className="conversation-message buyer-message">
            <strong>Pregunta</strong>
            <p>{question.body}</p>
          </div>
          {question.replies?.map((reply) => (
            <div className="conversation-message seller-message" key={reply.id}>
              <strong>Tu respuesta</strong>
              <p>{reply.body}</p>
              <small>{formatter.format(new Date(reply.createdAt))}</small>
            </div>
          ))}
        </section>
        {question.status !== 'RESOLVED' && <ReplyForm onSubmit={onReply} />}
      </aside>
    </>
  );
}

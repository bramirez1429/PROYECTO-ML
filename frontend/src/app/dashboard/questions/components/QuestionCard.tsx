import type { QuestionItem } from '../types';
import PriorityBadge from './PriorityBadge';
import QuestionStatusBadge from './QuestionStatusBadge';
function elapsed(value: string) {
  const hours = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 3_600_000));
  return hours < 1
    ? 'Hace instantes'
    : hours < 24
      ? `Hace ${hours} h`
      : `Hace ${Math.floor(hours / 24)} d`;
}
export default function QuestionCard({
  question,
  onOpen,
  onViewOrder,
}: {
  question: QuestionItem;
  onOpen: (question: QuestionItem) => void;
  onViewOrder: (question: QuestionItem) => void;
}) {
  return (
    <article className="question-card">
      <div className="question-card-main">
        <div className="question-meta">
          <strong>{question.order.buyerName}</strong>
          <span>{question.order.orderNumber}</span>
          {question.orderItem && <span>{question.orderItem.productName}</span>}
          <span>{elapsed(question.createdAt)}</span>
        </div>
        <p>{question.body}</p>
        <div className="question-tags">
          <QuestionStatusBadge status={question.status} />
          <PriorityBadge priority={question.priority} />
        </div>
      </div>
      <div className="question-actions">
        <button className="text-action" onClick={() => onViewOrder(question)}>
          Ver pedido
        </button>
        <button onClick={() => onOpen(question)}>
          {question.status === 'RESOLVED' ? 'Ver conversación' : 'Responder'}
        </button>
      </div>
    </article>
  );
}

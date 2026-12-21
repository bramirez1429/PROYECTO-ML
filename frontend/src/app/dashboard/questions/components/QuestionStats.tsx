import type { QuestionStatus } from '../types';
const cards: Array<{ status: QuestionStatus; label: string }> = [
  { status: 'OPEN', label: 'Pendientes' },
  { status: 'IN_PROGRESS', label: 'En atención' },
  { status: 'RESOLVED', label: 'Resueltas' },
];
export default function QuestionStats({
  totals,
  active,
  onSelect,
}: {
  totals: Record<string, number>;
  active: string;
  onSelect: (status: string) => void;
}) {
  return (
    <div className="question-stats">
      {cards.map(({ status, label }) => (
        <button
          key={status}
          className={`question-stat${active === status ? ' active' : ''}`}
          onClick={() => onSelect(active === status ? '' : status)}
        >
          <span>{label}</span>
          <strong>{totals[status] ?? 0}</strong>
        </button>
      ))}
    </div>
  );
}

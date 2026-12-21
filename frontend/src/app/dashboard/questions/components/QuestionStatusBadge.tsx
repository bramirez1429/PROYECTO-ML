import type { QuestionStatus } from '../types';
const labels: Record<QuestionStatus, string> = {
  OPEN: 'Pendiente',
  IN_PROGRESS: 'En atención',
  RESOLVED: 'Resuelta',
};
export default function QuestionStatusBadge({ status }: { status: QuestionStatus }) {
  return <span className={`question-badge status-${status.toLowerCase()}`}>{labels[status]}</span>;
}

import type { QuestionPriority } from '../types';
const labels: Record<QuestionPriority, string> = {
  CRITICAL: 'Crítica',
  HIGH: 'Alta',
  MEDIUM: 'Media',
  LOW: 'Baja',
};
export default function PriorityBadge({ priority }: { priority: QuestionPriority }) {
  return (
    <span className={`question-badge priority-${priority.toLowerCase()}`}>{labels[priority]}</span>
  );
}

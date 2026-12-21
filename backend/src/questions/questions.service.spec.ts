import { QuestionPriority } from './enums/question-priority.enum';
import { QuestionPriorityService } from './services/question-priority.service';

describe('QuestionPriorityService', () => {
  const service = new QuestionPriorityService();
  const now = new Date('2026-12-20T12:00:00Z');

  it('normalizes accents and uses only the highest keyword tier', () => {
    expect(service.evaluate('Tengo un RECLAMO: no recibí mi pedido', now, 0, now)).toEqual({
      score: 50,
      priority: QuestionPriority.HIGH,
    });
  });

  it('uses the single matching wait range and order-value threshold', () => {
    const createdAt = new Date(now.getTime() - 25 * 3_600_000);
    expect(service.evaluate('Consulta de envío', createdAt, 250000, now)).toEqual({
      score: 45,
      priority: QuestionPriority.HIGH,
    });
  });

  it('classifies critical reports deterministically', () => {
    const createdAt = new Date(now.getTime() - 49 * 3_600_000);
    expect(service.evaluate('Fraude', createdAt, 500000, now)).toEqual({
      score: 110,
      priority: QuestionPriority.CRITICAL,
    });
  });
});

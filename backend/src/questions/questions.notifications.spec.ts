import { QuestionPriority } from './enums/question-priority.enum';
import { QuestionStatus } from './enums/question-status.enum';
import { QuestionsService } from './questions.service';

describe('QuestionsService notification integration', () => {
  function subject(
    current: QuestionPriority,
    next: QuestionPriority,
    status = QuestionStatus.OPEN,
  ) {
    const question = {
      id: 'question-1',
      body: 'consulta',
      createdAt: new Date(),
      priority: current,
      priorityScore: 0,
      status,
      order: { sellerId: 'seller-1', orderNumber: 'ORD-1', totalAmount: 1 },
    };
    const questions = { save: jest.fn().mockResolvedValue(question) };
    const repository = { pendingForRefresh: jest.fn().mockResolvedValue([question]) };
    const priorities = { evaluate: jest.fn().mockReturnValue({ priority: next, score: 50 }) };
    const notifications = { notifyPriority: jest.fn().mockResolvedValue(undefined) };
    const service = new QuestionsService(
      {} as never,
      {} as never,
      questions as never,
      {} as never,
      {} as never,
      repository as never,
      priorities as never,
      notifications as never,
    );
    return { service, notifications };
  }

  it('notifies when MEDIUM becomes HIGH and when HIGH becomes CRITICAL', async () => {
    const mediumToHigh = subject(QuestionPriority.MEDIUM, QuestionPriority.HIGH);
    await (mediumToHigh.service as any).refresh('seller-1');
    const highToCritical = subject(QuestionPriority.HIGH, QuestionPriority.CRITICAL);
    await (highToCritical.service as any).refresh('seller-1');
    expect(mediumToHigh.notifications.notifyPriority).toHaveBeenCalledWith(
      expect.objectContaining({ priority: QuestionPriority.HIGH }),
    );
    expect(highToCritical.notifications.notifyPriority).toHaveBeenCalledWith(
      expect.objectContaining({ priority: QuestionPriority.CRITICAL }),
    );
  });

  it('does not notify if the priority remains HIGH or the question is resolved', async () => {
    const unchanged = subject(QuestionPriority.HIGH, QuestionPriority.HIGH);
    await (unchanged.service as any).refresh('seller-1');
    const resolved = subject(
      QuestionPriority.MEDIUM,
      QuestionPriority.HIGH,
      QuestionStatus.RESOLVED,
    );
    await (resolved.service as any).refresh('seller-1');
    expect(unchanged.notifications.notifyPriority).not.toHaveBeenCalled();
    expect(resolved.notifications.notifyPriority).not.toHaveBeenCalled();
  });
});

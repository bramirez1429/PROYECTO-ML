import { QuestionPriority } from '../questions/enums/question-priority.enum';
import { NotificationPayloadDto } from './dto/notification-payload.dto';
import { NotificationDelivery } from './entities/notification-delivery.entity';
import { NotificationChannel } from './interfaces/notification-channel.interface';
import { NotificationsService } from './notifications.service';

type Delivery = NotificationDelivery;
class MemoryDeliveries {
  values: Delivery[] = [];
  create(value: Partial<Delivery>) {
    return value as Delivery;
  }
  async findOne({ where }: { where: Partial<Delivery> }) {
    return (
      this.values.find((item) =>
        Object.entries(where).every(([key, value]) => item[key as keyof Delivery] === value),
      ) ?? null
    );
  }
  async save(value: Partial<Delivery>) {
    const current = value.id ? this.values.find((item) => item.id === value.id) : undefined;
    const saved = { ...(current ?? { id: String(this.values.length + 1) }), ...value } as Delivery;
    if (current) Object.assign(current, saved);
    else this.values.push(saved);
    return saved;
  }
}

const payload = (priority: QuestionPriority): NotificationPayloadDto => ({
  sellerId: 'seller-1',
  recipient: 'seller-1@example.com',
  orderNumber: 'SEED-PED-012',
  questionId: 'question-1',
  priority: priority as QuestionPriority.HIGH | QuestionPriority.CRITICAL,
  timestamp: new Date('2026-12-20T12:00:00Z'),
});
const channel = (
  name: string,
  send = jest.fn().mockResolvedValue(undefined),
): NotificationChannel => ({ name, send });

describe('NotificationsService', () => {
  let deliveries: MemoryDeliveries;
  beforeEach(() => {
    deliveries = new MemoryDeliveries();
  });
  const service = (...channels: NotificationChannel[]) =>
    new NotificationsService(deliveries as never, channels);

  it.each([QuestionPriority.LOW, QuestionPriority.MEDIUM])(
    '%s does not generate a notification',
    async (priority) => {
      const email = channel('email');
      await service(email).notifyPriority(payload(priority));
      expect(email.send).not.toHaveBeenCalled();
    },
  );

  it.each([QuestionPriority.HIGH, QuestionPriority.CRITICAL])(
    '%s generates a notification for the seller recipient',
    async (priority) => {
      const email = channel('email');
      await service(email).notifyPriority(payload(priority));
      expect(email.send).toHaveBeenCalledWith(
        expect.objectContaining({ recipient: 'seller-1@example.com', priority }),
      );
    },
  );

  it('sends once for HIGH, once for CRITICAL, and never duplicates the same priority', async () => {
    const email = channel('email');
    const notifications = service(email);
    await notifications.notifyPriority(payload(QuestionPriority.HIGH));
    await notifications.notifyPriority(payload(QuestionPriority.HIGH));
    await notifications.notifyPriority(payload(QuestionPriority.CRITICAL));
    expect(email.send).toHaveBeenCalledTimes(2);
  });

  it('keeps idempotency after recreating the service', async () => {
    const email = channel('email');
    await service(email).notifyPriority(payload(QuestionPriority.HIGH));
    await service(email).notifyPriority(payload(QuestionPriority.HIGH));
    expect(email.send).toHaveBeenCalledTimes(1);
  });

  it('allows another channel to run when a channel fails and retries the failed delivery', async () => {
    const failing = channel('failing', jest.fn().mockRejectedValue(new Error('offline')));
    const email = channel('email');
    const notifications = service(failing, email);
    await notifications.notifyPriority(payload(QuestionPriority.HIGH));
    expect(email.send).toHaveBeenCalledTimes(1);
    expect(failing.send).toHaveBeenCalledTimes(1);
    (failing.send as jest.Mock).mockResolvedValue(undefined);
    await notifications.retryFailed(payload(QuestionPriority.HIGH));
    expect(failing.send).toHaveBeenCalledTimes(2);
    expect(email.send).toHaveBeenCalledTimes(1);
  });

  it('accepts a new test channel without changing Questions', async () => {
    const testChannel = channel('test');
    await service(testChannel).notifyPriority(payload(QuestionPriority.HIGH));
    expect(testChannel.send).toHaveBeenCalledTimes(1);
  });
});

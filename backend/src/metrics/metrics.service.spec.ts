import { MetricsRepository } from './metrics.repository';
import { MetricsService } from './metrics.service';

describe('MetricsService cache', () => {
  const repository = {
    sales: jest.fn(),
    statuses: jest.fn(),
    trends: jest.fn(),
    topProducts: jest.fn(),
    questions: jest.fn(),
  } as unknown as MetricsRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    (repository.trends as jest.Mock).mockResolvedValue([]);
  });

  it('keeps sellers isolated and coalesces concurrent reads', async () => {
    const service = new MetricsService(repository);
    await Promise.all([service.trends('seller-a'), service.trends('seller-a')]);
    await service.trends('seller-b');
    expect(repository.trends).toHaveBeenCalledTimes(2);
    expect(repository.trends).toHaveBeenNthCalledWith(
      1,
      'seller-a',
      expect.any(Date),
      expect.any(Date),
    );
    expect(repository.trends).toHaveBeenNthCalledWith(
      2,
      'seller-b',
      expect.any(Date),
      expect.any(Date),
    );
  });

  it('reloads only the invalidated seller entries', async () => {
    const service = new MetricsService(repository);
    await service.trends('seller-a');
    await service.trends('seller-b');
    service.invalidateSeller('seller-a');
    await service.trends('seller-a');
    await service.trends('seller-b');
    expect(repository.trends).toHaveBeenCalledTimes(3);
  });
});

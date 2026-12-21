import { render, screen } from '@testing-library/react';
import MetricsDashboard from './metrics-dashboard';
import { jsonResponse } from '../../../test/test-utils';

const responses: Record<string, unknown> = {
  overview: {
    revenue: 0,
    revenueChange: 8.3,
    orders: 0,
    ordersChange: -12.5,
    averageTicket: 0,
    averageTicketChange: 0,
    statusCounts: {},
  },
  questions: {
    pending: 0,
    inProgress: 0,
    unresolved: 0,
    criticalUnresolved: 0,
    highUnresolved: 0,
    firstResponseHours: null,
  },
  trends: [{ date: '2026-12-20', revenue: 0, orders: 0 }],
  'top-products': [],
};

describe('MetricsDashboard', () => {
  it('renders safe monetary, variation, and no-sales values', async () => {
    global.fetch = jest.fn((input: RequestInfo | URL) => {
      const key = String(input).split('/').pop()!;
      return Promise.resolve(jsonResponse(responses[key]));
    });
    render(<MetricsDashboard />);
    expect(await screen.findByText('Facturación semanal')).toBeInTheDocument();
    expect(screen.getByText(/\+8\.3%/)).toBeInTheDocument();
    expect(screen.getByText(/-12\.5%/)).toBeInTheDocument();
    expect(screen.getByText(/0\.0%/)).toBeInTheDocument();
    expect(screen.getByText('No hay ventas en este período.')).toBeInTheDocument();
    expect(screen.queryByText(/NaN|Infinity/)).not.toBeInTheDocument();
  });
});

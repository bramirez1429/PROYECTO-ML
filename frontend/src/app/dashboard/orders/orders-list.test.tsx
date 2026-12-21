import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrdersList from './orders-list';
import { jsonResponse } from '../../../test/test-utils';

const order = {
  id: 'order-1',
  orderNumber: 'ORD-001',
  buyerName: 'Ana Pérez',
  buyerEmail: 'ana@example.com',
  status: 'PENDING',
  totalAmount: 25000,
  currency: 'ARS',
  createdAt: '2026-12-20T12:00:00.000Z',
  items: [
    {
      id: 'item-1',
      productName: 'Vestido azul',
      sku: 'VEST-001',
      quantity: 2,
      unitPrice: 12500,
      subtotal: 25000,
    },
  ],
};

describe('OrdersList', () => {
  beforeEach(() => {
    global.fetch = jest.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === '/api/orders/order-1' && init?.method === 'PATCH')
        return Promise.resolve(jsonResponse({ ...order, status: 'PROCESSING' }));
      if (url === '/api/orders/order-1') return Promise.resolve(jsonResponse(order));
      if (url.includes('/questions')) return Promise.resolve(jsonResponse([]));
      return Promise.resolve(
        jsonResponse({
          data: [order],
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNextPage: false,
        }),
      );
    });
  });

  it('renders statuses, price and detail, then updates status', async () => {
    const user = userEvent.setup();
    render(<OrdersList />);
    expect(await screen.findByText('ORD-001')).toBeInTheDocument();
    expect(screen.getByText(/25\.000/)).toBeInTheDocument();
    for (const label of ['Pendiente', 'En preparación', 'Enviado', 'Entregado', 'Cancelado']) {
      expect(screen.getByRole('option', { name: label })).toBeInTheDocument();
    }
    await user.click(screen.getByRole('button', { name: 'Ver detalles' }));
    expect(
      await screen.findByRole('complementary', { name: 'Detalle del pedido' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Cant\. 2/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Actualizar estado' }));
    expect(
      await screen.findByText('En preparación', { selector: '.order-status' }),
    ).toBeInTheDocument();
  });
});

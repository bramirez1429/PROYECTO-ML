import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Catalog from './catalog';
import { jsonResponse } from '../../test/test-utils';

const products = {
  items: [
    {
      id: 'product-1',
      sku: 'VEST-001',
      name: 'Vestido azul',
      category: 'dresses',
      price: 12500,
      stock: 4,
      description: 'Lino fresco',
    },
  ],
  total: 1,
  page: 1,
  totalPages: 1,
};

describe('Catalog', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('renders products and sends search and category filters', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    global.fetch = jest.fn().mockResolvedValue(jsonResponse(products));
    render(<Catalog />);
    expect(await screen.findByText('Vestido azul')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Buscar productos'), 'VEST');
    await user.selectOptions(screen.getByLabelText('Categoría'), 'dresses');
    await act(async () => jest.advanceTimersByTime(300));
    await waitFor(() =>
      expect(global.fetch).toHaveBeenLastCalledWith(
        expect.stringContaining('search=VEST'),
        expect.any(Object),
      ),
    );
    expect(global.fetch).toHaveBeenLastCalledWith(
      expect.stringContaining('category=dresses'),
      expect.any(Object),
    );
  });

  it('shows empty and HTTP error states', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce(jsonResponse({ ...products, items: [], total: 0 }));
    const { unmount } = render(<Catalog />);
    expect(
      await screen.findByText('No hay productos que coincidan con los filtros seleccionados.'),
    ).toBeInTheDocument();
    unmount();
    global.fetch = jest.fn().mockResolvedValueOnce(jsonResponse({ message: 'No disponible' }, 500));
    render(<Catalog />);
    expect(await screen.findByRole('alert')).toHaveTextContent('No disponible');
  });

  it('appends the next product page when loading more', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce(jsonResponse({ ...products, total: 11, totalPages: 2 }))
      .mockResolvedValueOnce(
        jsonResponse({
          ...products,
          items: [{ ...products.items[0], id: 'product-2', name: 'Vestido rojo' }],
          page: 2,
          total: 11,
        }),
      );
    render(<Catalog />);
    await screen.findByText('Vestido azul');
    await user.click(screen.getByRole('button', { name: 'Cargar más' }));
    expect(await screen.findByText('Vestido rojo')).toBeInTheDocument();
  });
});

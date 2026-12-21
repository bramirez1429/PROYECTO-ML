import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuestionsPage from './page';
import { question } from '../../../test/test-utils';

const list = jest.fn();
const stats = jest.fn();
const detail = jest.fn();
const reply = jest.fn();
const orderQuestions = jest.fn();
const getOrder = jest.fn();

jest.mock('./services/questions', () => ({
  questionsApi: {
    list: (...args: unknown[]) => list(...args),
    stats: (...args: unknown[]) => stats(...args),
    detail: (...args: unknown[]) => detail(...args),
    reply: (...args: unknown[]) => reply(...args),
    orderQuestions: (...args: unknown[]) => orderQuestions(...args),
  },
}));
jest.mock('../orders/services/orders', () => ({
  getOrder: (...args: unknown[]) => getOrder(...args),
}));

describe('QuestionsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    list.mockResolvedValue({
      data: [question],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
      hasNextPage: false,
    });
    stats.mockResolvedValue({ OPEN: 1, IN_PROGRESS: 0, RESOLVED: 0 });
    detail.mockResolvedValue(question);
    reply.mockResolvedValue({ ...question, status: 'RESOLVED' });
    orderQuestions.mockResolvedValue([]);
    getOrder.mockResolvedValue({
      ...question.order,
      status: 'PENDING',
      createdAt: question.createdAt,
      items: [],
    });
  });

  it('filters, renders plain text, validates empty replies and opens its order', async () => {
    const user = userEvent.setup();
    render(<QuestionsPage />);
    expect(await screen.findByText('<script>alert(1)</script> Necesito ayuda')).toBeInTheDocument();
    expect(screen.queryByRole('script')).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Estado'), 'OPEN');
    await user.selectOptions(screen.getByLabelText('Prioridad'), 'HIGH');
    await user.click(screen.getByRole('button', { name: 'Responder' }));
    expect(
      await screen.findByRole('complementary', { name: 'Conversación de la pregunta' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Enviar respuesta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Escribí una respuesta');
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    await user.click(screen.getByRole('button', { name: 'Ver pedido' }));
    expect(
      await screen.findByRole('complementary', { name: 'Detalle del pedido' }),
    ).toBeInTheDocument();
  });

  it('updates question counters after a successful reply', async () => {
    const user = userEvent.setup();
    stats
      .mockResolvedValueOnce({ OPEN: 1, IN_PROGRESS: 0, RESOLVED: 0 })
      .mockResolvedValueOnce({ OPEN: 0, IN_PROGRESS: 0, RESOLVED: 1 });
    render(<QuestionsPage />);
    await user.click(await screen.findByRole('button', { name: 'Responder' }));
    await user.type(screen.getByLabelText('Tu respuesta'), 'Te ayudamos hoy.');
    await user.click(screen.getByRole('button', { name: 'Enviar respuesta' }));
    expect(await screen.findByRole('status')).toHaveTextContent('consulta quedó resuelta');
    expect(screen.getByRole('button', { name: /Resueltas 1/ })).toBeInTheDocument();
  });
});

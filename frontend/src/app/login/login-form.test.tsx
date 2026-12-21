
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginForm from './login-form';
import { jsonResponse } from '../../test/test-utils';

jest.mock('../../lib/navigation', () => ({ navigate: jest.fn() }));
import { navigate } from '../../lib/navigation';

describe('LoginForm', () => {
  beforeEach(() => jest.restoreAllMocks());

  it('renders required fields and the expired-session notice', () => {
    render(<LoginForm expired />);
    expect(screen.getByRole('heading')).toHaveTextContent('Iniciá sesión');
    expect(screen.getByRole('textbox', { name: 'Nombre de usuario' })).toBeRequired();
    expect(screen.getByLabelText('Contraseña')).toBeRequired();
    expect(screen.getByRole('alert')).toHaveTextContent('sesión ha expirado');
  });

  it('shows invalid credential errors and restores submission', async () => {
    const user = userEvent.setup();
    global.fetch = jest
      .fn()
      .mockResolvedValue(jsonResponse({ message: 'Credenciales inválidas' }, 401));
    render(<LoginForm />);
    await user.type(screen.getByLabelText('Nombre de usuario'), 'seller');
    await user.type(screen.getByLabelText('Contraseña'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales inválidas');
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeEnabled();
  });

  it('prevents double submission and redirects after success', async () => {
    let resolve!: (response: Response) => void;
    global.fetch = jest.fn().mockReturnValue(new Promise<Response>((done) => (resolve = done)));
    render(<LoginForm />);
    fireEvent.change(screen.getByLabelText('Nombre de usuario'), { target: { value: 'seller' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(screen.getByRole('button', { name: 'Iniciando sesión…' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Iniciando sesión…' }));
    expect(global.fetch).toHaveBeenCalledTimes(1);
    resolve(jsonResponse({ user: { id: 'seller-1' } }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/dashboard'));
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegisterForm from './register-form';
import { jsonResponse } from '../../test/test-utils';

jest.mock('../../lib/navigation', () => ({ navigate: jest.fn() }));

describe('RegisterForm', () => {
  beforeEach(() => jest.restoreAllMocks());

  it('renders required registration fields', () => {
    render(<RegisterForm />);
    expect(screen.getByRole('heading')).toHaveTextContent('Creá tu cuenta');
    expect(screen.getByLabelText('Nombre')).toBeRequired();
    expect(screen.getByLabelText('Nombre de usuario')).toBeRequired();
    expect(screen.getByLabelText('Contraseña')).toBeRequired();
  });

  it('shows backend errors and keeps the form available', async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn().mockResolvedValue(jsonResponse({ message: 'Usuario existente' }, 409));
    render(<RegisterForm />);
    await user.type(screen.getByLabelText('Nombre'), 'Ana');
    await user.type(screen.getByLabelText('Nombre de usuario'), 'ana_seller');
    await user.type(screen.getByLabelText('Contraseña'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario existente');
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeEnabled();
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LogoutButton from './logout-button';
import { jsonResponse } from '../../test/test-utils';

jest.mock('../../lib/navigation', () => ({ navigate: jest.fn() }));
import { navigate } from '../../lib/navigation';

describe('LogoutButton', () => {
  beforeEach(() => jest.restoreAllMocks());

  it('redirects after a successful logout', async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn().mockResolvedValue(jsonResponse({}, 204));
    render(<LogoutButton />);
    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(navigate).toHaveBeenCalledWith('/login');
  });

  it('displays an error when logout fails', async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn().mockResolvedValue(jsonResponse({}, 500));
    render(<LogoutButton />);
    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});

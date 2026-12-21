import { clientFetch } from './client-fetch';

jest.mock('../navigation', () => ({ navigate: jest.fn() }));
import { navigate } from '../navigation';
import { jsonResponse } from '../../test/test-utils';

describe('clientFetch', () => {
  beforeEach(() => jest.restoreAllMocks());

  it('redirects once and rejects when the session expires', async () => {
    global.fetch = jest.fn().mockResolvedValue(jsonResponse({}, 401));
    await expect(clientFetch('/api/private')).rejects.toThrow('sesión ha expirado');
    await expect(clientFetch('/api/private')).rejects.toThrow('sesión ha expirado');
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/login?expired=1');
  });
});

import { cookies } from 'next/headers';
import { authenticatedFetch } from '../../lib/http/api-client';

export type CurrentUser = {
  id: string;
  name: string | null;
  username: string | null;
  createdAt: string;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get('access_token')?.value;
  if (!token) return null;
  try {
    const response = await authenticatedFetch(token, '/auth/me');
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

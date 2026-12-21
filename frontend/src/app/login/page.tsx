import { redirect } from 'next/navigation';
import { getCurrentUser } from '../lib/auth';
import LoginForm from './login-form';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  if (await getCurrentUser()) redirect('/dashboard');
  return <LoginForm expired={(await searchParams).expired === '1'} />;
}

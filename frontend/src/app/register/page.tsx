import { redirect } from 'next/navigation';
import { getCurrentUser } from '../lib/auth';
import RegisterForm from './register-form';

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect('/dashboard');
  return <RegisterForm />;
}

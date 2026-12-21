'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { authText } from '../config/auth';
import { navigate } from '../../lib/navigation';

export default function LoginForm({ expired = false }: { expired?: boolean }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const values = new FormData(event.currentTarget);
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(values)),
    });
    if (!response.ok) {
      setError((await response.json()).message ?? authText.loginError);
      setLoading(false);
      return;
    }
    navigate('/dashboard');
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">Panel del vendedor</p>
        <h1>{authText.loginTitle}</h1>
        <p className="muted">{authText.loginDescription}</p>
        {expired && (
          <p className="error" role="alert">
            Tu sesión ha expirado. Volvé a iniciar sesión.
          </p>
        )}
        <form className="auth-form" onSubmit={submit}>
          <label>
            {authText.username}
            <input
              name="username"
              aria-label={authText.username}
              placeholder="Usuario"
              autoComplete="username"
              minLength={3}
              maxLength={30}
              required
            />
          </label>
          <label>
            {authText.password}
            <input
              name="password"
              aria-label={authText.password}
              placeholder="Ingresa tu contraseña"
              type="password"
              autoComplete="current-password"
              minLength={8}
              required
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button disabled={loading}>{loading ? authText.loggingIn : authText.login}</button>
        </form>
        <p className="auth-switch">
          {authText.newHere} <Link href="/register">{authText.register}</Link>
        </p>
      </section>
    </main>
  );
}

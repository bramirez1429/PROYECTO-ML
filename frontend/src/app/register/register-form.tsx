'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { authText } from '../config/auth';
import { navigate } from '../../lib/navigation';

export default function RegisterForm() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const values = new FormData(event.currentTarget);

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(Object.fromEntries(values)),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message ?? authText.registerError);
        return;
      }

      if (!data.user?.id) {
        setError(authText.invalidRegisterResponse);
        return;
      }

      navigate('/dashboard');
    } catch {
      setError(authText.registerError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">Panel del vendedor</p>
        <h1>{authText.registerTitle}</h1>
        <p className="muted">{authText.registerDescription}</p>

        <form className="auth-form" onSubmit={submit}>
          <label>
            {authText.name}
            <input name="name" autoComplete="name" maxLength={100} required />
          </label>

          <label>
            {authText.username}
            <input
              name="username"
              autoComplete="username"
              minLength={3}
              maxLength={30}
              pattern="[A-Za-z0-9_]+"
              required
            />
          </label>

          <label>
            {authText.password}
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? authText.registering : authText.register}
          </button>
        </form>

        <p className="auth-switch">
          {authText.existingAccount} <Link href="/login">{authText.login}</Link>
        </p>
      </section>
    </main>
  );
}

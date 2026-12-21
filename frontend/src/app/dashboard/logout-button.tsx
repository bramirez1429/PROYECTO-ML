'use client';

import { useState } from 'react';
import { authText } from '../config/auth';
import { navigate } from '../../lib/navigation';

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function logout() {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) {
        setError(authText.logoutError);
        setLoading(false);
        return;
      }

      navigate('/login');
    } catch {
      setError(authText.logoutError);
      setLoading(false);
    }
  }

  return (
    <>
      <button onClick={logout} disabled={loading}>
        {loading ? authText.loggingOut : authText.logout}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

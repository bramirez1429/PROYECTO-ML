'use client';
import { FormEvent, useState } from 'react';
export default function ReplyForm({ onSubmit }: { onSubmit: (body: string) => Promise<void> }) {
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!body.trim()) {
      setError('Escribí una respuesta antes de enviar.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await onSubmit(body.trim());
      setBody('');
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setSending(false);
    }
  }
  return (
    <form className="reply-form" onSubmit={submit}>
      <label>
        Tu respuesta
        <textarea
          maxLength={2000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Escribí una respuesta clara para el comprador..."
        />
      </label>
      <span className="character-count">{body.length}/2000</span>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button disabled={sending}>{sending ? 'Enviando…' : 'Enviar respuesta'}</button>
    </form>
  );
}

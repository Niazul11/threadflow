import { FormEvent, useState } from 'react';
import { api, session } from '../api';
import type { User } from '../types';
import { Button, ErrorText, Field, inputClass } from '../components/ui';

const DEMO_ACCOUNTS = [
  { email: 'admin@threadflow.com', role: 'Admin' },
  { email: 'merchandiser@threadflow.com', role: 'Merchandiser' },
  { email: 'supervisor@threadflow.com', role: 'Production' },
];

export default function Login({ onSignIn }: { onSignIn: (user: User) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      session.save(token);
      onSignIn(user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
            TF
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">ThreadFlow</h1>
          <p className="text-sm text-slate-500">Garment order and production tracking</p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <Field label="Email">
            <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Password">
            <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <ErrorText message={error} />
          <Button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm">
          <p className="mb-2 font-medium text-slate-700">Demo accounts (password: password123)</p>
          <div className="space-y-1">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                type="button"
                onClick={() => {
                  setEmail(a.email);
                  setPassword('password123');
                }}
                className="flex w-full justify-between rounded px-2 py-1 text-left hover:bg-slate-50"
              >
                <span className="text-slate-700">{a.email}</span>
                <span className="text-slate-400">{a.role}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import { CSSProperties, FormEvent, useState } from 'react';
import { Accessibility, Eye, EyeOff } from 'lucide-react';
import { api, session } from '../api';
import type { User } from '../types';
import { Button, ErrorText, Field, inputClass } from '../components/ui';
import { DisplaySettings, Logo } from '../components/Layout';

const DEMO_ACCOUNTS = [
  { email: 'admin@threadflow.com', role: 'Admin', can: 'Everything' },
  { email: 'merchandiser@threadflow.com', role: 'Merchandiser', can: 'Buyers, orders, shipments' },
  { email: 'supervisor@threadflow.com', role: 'Production', can: 'Sewing output, quality checks' },
];

const STEPS = ['Order booked', 'Sewn on the line', 'Quality checked', 'Shipped'];

export default function Login({ onSignIn }: { onSignIn: (user: User) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  async function signIn(emailValue: string, passwordValue: string) {
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: { email: emailValue, password: passwordValue },
      });
      session.save(token);
      onSignIn(user);
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    signIn(email, password);
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-loom p-12 text-loom-ink lg:flex">
        <Logo />
        <div>
          <h2 className="rise max-w-md text-4xl leading-[1.1] font-bold" style={{ fontStretch: '85%' }}>
            Every buyer order, from booking to the shipping container.
          </h2>
          <ol className="mt-10 space-y-0">
            {STEPS.map((step, i) => (
              // A stitch runs down the thread and lights each step as it arrives.
              <li key={step} style={{ '--at': `${0.6 + i * 1.1}s` } as CSSProperties} className="flex items-stretch gap-4">
                <span className="flex flex-col items-center" aria-hidden>
                  <span className="step-knot h-3.5 w-3.5 rounded-full border-[3px] border-chalk bg-loom" />
                  {i < STEPS.length - 1 && (
                    <span className="relative w-0 flex-1 border-l-2 border-dashed border-loom-muted/50">
                      <span className="step-thread absolute inset-y-0 -left-0.5 border-l-2 border-dashed border-chalk" />
                    </span>
                  )}
                </span>
                <span className="step-name -mt-1 pb-6 text-loom-ink">{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="text-sm text-loom-muted">A portfolio project by Md. Niazul Islam Naim.</p>
      </section>

      <section className="flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <span className="lg:hidden">
            <Logo light={false} />
          </span>
          <Button variant="quiet" onClick={() => setSettingsOpen(true)} aria-label="Display settings">
            <Accessibility size={18} aria-hidden /> <span className="hidden sm:inline">Display</span>
          </Button>
        </div>

        <main id="main" className="rise mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold">
            Sign in
          </h1>
          <p className="mt-2 text-muted">Use your factory account, or try one of the demo accounts below.</p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <Field label="Email">
              <input className={inputClass + ' h-11'} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="Password">
              <span className="relative block">
                <input
                  className={inputClass + ' h-11 pr-12'}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-1 flex h-9 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </Field>
            <ErrorText message={error} />
            <Button type="submit" disabled={loading} className="h-11 w-full text-base">
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-10">
            <h2 className="text-sm font-semibold">Demo accounts</h2>
            <p className="mt-1 text-sm text-muted">Each role sees different actions. Change anything you like, the demo starts fresh every day. The password for all three is password123.</p>
            <ul className="mt-3 space-y-2">
              {DEMO_ACCOUNTS.map((a) => (
                <li key={a.email}>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => signIn(a.email, 'password123')}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-left hover:border-brand"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">Sign in as {a.role}</span>
                      <span className="block truncate text-xs text-muted">{a.can}</span>
                    </span>
                    <span className="hidden shrink-0 text-xs text-muted sm:block">{a.email}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </main>
      </section>

      {settingsOpen && <DisplaySettings onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}

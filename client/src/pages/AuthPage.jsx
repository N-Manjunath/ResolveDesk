import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Alert, Button, Field } from '../components/ui';

const STEPS = ['You raise a complaint', 'It goes to an employee', 'They work on it', 'It gets resolved', 'You confirm and close'];

// One component serves both login and registration
export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, signIn } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), required: true });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { name, email, password } = form;
    try {
      await signIn(`/auth/${mode}`, isRegister ? { name, email, password } : { email, password });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <section className="bg-ink px-8 py-10 text-white md:flex md:flex-col md:justify-center md:px-16">
        <h1 className="text-4xl font-bold">ResolveDesk</h1>
        <p className="mt-2 text-lg opacity-80">Follow every complaint until it is fixed.</p>
        <ol className="mt-10 hidden border-l-2 border-amber md:block">
          {STEPS.map((step) => (
            <li key={step} className="relative pb-6 pl-6 before:absolute before:-left-[7px] before:top-1.5 before:size-3 before:rounded-full before:bg-amber">
              {step}
            </li>
          ))}
        </ol>
      </section>

      <main className="flex items-center justify-center px-6 py-10">
        <form onSubmit={submit} key={mode} className="w-full max-w-sm space-y-4">
          <h2 className="text-2xl font-bold">{isRegister ? 'Create your account' : 'Log in'}</h2>
          <Alert>{error}</Alert>
          {isRegister && <Field label="Name" autoComplete="name" minLength={2} {...bind('name')} />}
          <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
          <label className="block text-sm font-medium">
            Password
            <span className="relative mt-1 block">
              <input
                {...bind('password')}
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                minLength={isRegister ? 8 : undefined}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 pr-11 text-base focus:outline-2 focus:outline-signal disabled:bg-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-ink focus-visible:outline-2 focus-visible:outline-signal"
              >
                {showPassword ? (
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.3 3.2M6.2 6.2C4.3 7.5 3 9.4 2.5 12c1 2.5 4.5 7 9.5 7 1.1 0 2.1-.2 3-.6" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </span>
          </label>
          <Button disabled={busy}>{isRegister ? 'Create account' : 'Log in'}</Button>
          <p className="text-sm">
            <Link className="text-signal underline" to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'I already have an account' : 'Create a customer account'}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
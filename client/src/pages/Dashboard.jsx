import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/useAuth';
import { Alert } from '../components/ui';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard/stats').then((res) => setStats(res.data)).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-signal">{user.role} dashboard</p>
          <h1 className="text-3xl font-bold">Hello, {user.name}</h1>
        </div>
        {user.role === 'customer' && (
          <Link className="rounded-md bg-signal px-4 py-2 font-semibold text-white hover:brightness-110" to="/tickets/new">
            Raise a complaint
          </Link>
        )}
      </div>
      <Alert>{error}</Alert>
      {!stats && !error && <p className="mt-4">Loading your tickets…</p>}
      {stats && (
        <>
          <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <article className="rounded-lg bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-600">Total complaints</p>
              <p className="mt-1 text-3xl font-bold">{stats.tickets.total}</p>
            </article>
            {user.role !== 'customer' && (
              <article className="rounded-lg bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-600">Overdue</p>
                <p className="mt-1 text-3xl font-bold">{stats.overdue}</p>
              </article>
            )}
            {user.role === 'admin' && (
              <>
                <article className="rounded-lg bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-600">Customers</p>
                  <p className="mt-1 text-3xl font-bold">{stats.users.customers}</p>
                </article>
                <article className="rounded-lg bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-600">Active employees</p>
                  <p className="mt-1 text-3xl font-bold">{stats.users.employees}</p>
                </article>
              </>
            )}
          </section>
          <section className="mt-8 grid gap-6 lg:grid-cols-2">
            <div>
              <h2 className="text-xl font-bold">Complaints by status</h2>
              <dl className="mt-3 divide-y divide-slate-200 rounded-md bg-white px-4 shadow-sm">
            {Object.entries(stats.tickets.byStatus).map(([status, count]) => (
              <div key={status} className="flex justify-between py-3">
                <dt className="capitalize">{status.replace('_', ' ')}</dt>
                <dd className="font-semibold tabular-nums">{count}</dd>
              </div>
            ))}
              </dl>
            </div>
            {user.role === 'admin' && (
              <div>
                <h2 className="text-xl font-bold">Complaints by category</h2>
                <ul className="mt-3 divide-y divide-slate-200 rounded-md bg-white px-4 shadow-sm">
                  {stats.byCategory.length ? stats.byCategory.map((category) => (
                    <li key={category.name} className="flex justify-between py-3">
                      <span>{category.name}</span><strong>{category.count}</strong>
                    </li>
                  )) : <li className="py-3 text-slate-600">No complaints yet.</li>}
                </ul>
              </div>
            )}
          </section>
          {user.role === 'employee' && (
            <p className="mt-4 text-slate-700">
              Feedback received: {stats.feedback.count}
              {stats.feedback.average === null ? '' : ` · Average ${stats.feedback.average}/5`}
            </p>
          )}
        </>
      )}
    </>
  );
}
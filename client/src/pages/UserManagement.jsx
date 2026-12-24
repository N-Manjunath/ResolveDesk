import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/useAuth';
import { Alert, Button, Field } from '../components/ui';

const EMPTY_FORM = { name: '', email: '', password: '', role: 'employee' };

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [showTemporaryPassword, setShowTemporaryPassword] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let current = true;
    const params = new URLSearchParams({ limit: '100' });
    if (roleFilter) params.set('role', roleFilter);
    if (search) params.set('search', search);
    api(`/users?${params}`)
      .then((result) => {
        if (current) setUsers(result.data.users);
      })
      .catch((err) => {
        if (current) setError(err.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, [roleFilter, search, refresh]);

  async function createUser(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await api('/users', { method: 'POST', body: form });
      setForm(EMPTY_FORM);
      setShowTemporaryPassword(false);
      setNotice('User created.');
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateUser(id, changes) {
    setError('');
    setNotice('');
    try {
      await api(`/users/${id}`, { method: 'PATCH', body: changes });
      setNotice('User updated.');
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  function applySearch(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSearch(searchInput.trim());
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">User management</h1>
        <p className="mt-1 text-slate-600">Create accounts and manage roles or access.</p>
      </div>
      <Alert>{error}</Alert>
      {notice && <Alert tone="success">{notice}</Alert>}

      <form onSubmit={createUser} className="grid gap-3 rounded-lg bg-white p-5 shadow-sm sm:grid-cols-2">
        <h2 className="text-xl font-bold sm:col-span-2">Create a user</h2>
        <Field label="Name" minLength={2} maxLength={100} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        <Field label="Email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <label className="block text-sm font-medium">
          Temporary password
          <span className="relative mt-1 block">
            <input
              type={showTemporaryPassword ? 'text' : 'password'}
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              required
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 pr-11 text-base focus:outline-2 focus:outline-signal disabled:bg-slate-100"
            />
            <button
              type="button"
              onClick={() => setShowTemporaryPassword((visible) => !visible)}
              aria-label={showTemporaryPassword ? 'Hide temporary password' : 'Show temporary password'}
              aria-pressed={showTemporaryPassword}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-ink focus-visible:outline-2 focus-visible:outline-signal"
            >
              {showTemporaryPassword ? (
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
        <label className="block text-sm font-medium">
          Role
          <select className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="customer">Customer</option>
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <div className="sm:col-span-2"><Button disabled={busy}>{busy ? 'Creating…' : 'Create user'}</Button></div>
      </form>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-bold">Accounts</h2>
          <div className="flex flex-wrap gap-3">
            <form onSubmit={applySearch} className="flex items-end gap-2">
              <Field label="Search" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Name or email" />
              <Button>Search</Button>
            </form>
            <label className="block text-sm font-medium">
              Role
              <select className="mt-1 rounded-md border border-slate-300 bg-white px-3 py-2" value={roleFilter} onChange={(event) => {
                setLoading(true);
                setError('');
                setRoleFilter(event.target.value);
              }}>
                <option value="">All roles</option>
                <option value="customer">Customer</option>
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          </div>
        </div>

        {loading ? <p role="status">Loading users…</p> : users.length === 0 ? (
          <p className="rounded-lg bg-white p-5 text-slate-600 shadow-sm">No users found.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-100 text-slate-700">
                <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Account</th><th className="px-4 py-3">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((item) => {
                  const isSelf = item._id === currentUser._id;
                  return (
                    <tr key={item._id}>
                      <td className="px-4 py-3 font-medium">{item.name}{isSelf ? ' (you)' : ''}</td>
                      <td className="px-4 py-3">{item.email}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Role for ${item.name}`}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1"
                          value={item.role}
                          disabled={isSelf}
                          onChange={(event) => updateUser(item._id, { role: event.target.value })}
                        >
                          <option value="customer">Customer</option>
                          <option value="employee">Employee</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">{item.isActive ? 'Active' : 'Inactive'}</td>
                      <td className="px-4 py-3">
                        <Button disabled={isSelf} onClick={() => updateUser(item._id, { isActive: !item.isActive })}>
                          {item.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { Alert, Button, Field } from '../components/ui';

export default function NewTicket() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category: '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/categories?limit=100')
      .then((result) => {
        setCategories(result.data.categories);
        if (result.data.categories.length) {
          setForm((value) => ({ ...value, category: result.data.categories[0]._id }));
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await api('/tickets', { method: 'POST', body: form });
      navigate(`/tickets/${result.data.ticket._id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <div>
        <Link to="/tickets" className="text-sm text-signal underline">← My complaints</Link>
        <h1 className="mt-2 text-3xl font-bold">Raise a complaint</h1>
        <p className="mt-1 text-slate-600">Describe the problem so our team can help.</p>
      </div>
      <Alert>{error}</Alert>
      {loading ? <p role="status">Loading categories…</p> : categories.length === 0 ? (
        <p className="rounded-lg bg-white p-4 text-slate-700">There are no active categories yet. Please contact support.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4 rounded-lg bg-white p-5 shadow-sm">
          <Field
            label="Title"
            value={form.title}
            minLength={5}
            maxLength={150}
            required
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="A short summary of the problem"
          />
          <label className="block text-sm font-medium">
            Description
            <textarea
              className="mt-1 min-h-36 w-full rounded-md border border-slate-300 px-3 py-2"
              value={form.description}
              minLength={10}
              maxLength={5000}
              required
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="What happened, when did it start, and what have you tried?"
            />
          </label>
          <label className="block text-sm font-medium">
            Category
            <select
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2"
              value={form.category}
              required
              onChange={(event) => setForm({ ...form, category: event.target.value })}
            >
              {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
            </select>
          </label>
          <p className="text-sm text-slate-600">New complaints start with medium priority and open status.</p>
          <Button disabled={busy}>{busy ? 'Submitting…' : 'Submit complaint'}</Button>
        </form>
      )}
    </section>
  );
}

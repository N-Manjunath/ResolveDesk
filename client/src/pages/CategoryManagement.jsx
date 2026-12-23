import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Alert, Button, Field } from '../components/ui';

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState('');
  const [editForm, setEditForm] = useState({ name: '', description: '' });
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let current = true;
    api('/categories?limit=100')
      .then((result) => {
        if (current) setCategories(result.data.categories);
      })
      .catch((err) => {
        if (current) setError(err.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, [refresh]);

  async function createCategory(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await api('/categories', { method: 'POST', body: form });
      setForm({ name: '', description: '' });
      setNotice('Category created.');
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateCategory(id, changes, message) {
    setError('');
    setNotice('');
    try {
      await api(`/categories/${id}`, { method: 'PATCH', body: changes });
      setNotice(message);
      setEditId('');
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`Delete or deactivate "${category.name}"?`)) return;
    setError('');
    setNotice('');
    try {
      const result = await api(`/categories/${category._id}`, { method: 'DELETE' });
      setNotice(result.message);
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Categories</h1>
        <p className="mt-1 text-slate-600">Customers use active categories when submitting complaints.</p>
      </div>
      <Alert>{error}</Alert>
      {notice && <Alert tone="success">{notice}</Alert>}

      <form onSubmit={createCategory} className="grid gap-3 rounded-lg bg-white p-5 shadow-sm sm:grid-cols-2">
        <h2 className="text-xl font-bold sm:col-span-2">Add a category</h2>
        <Field label="Name" minLength={2} maxLength={50} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        <label className="block text-sm font-medium">
          Description (optional)
          <textarea className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" maxLength={500} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </label>
        <div className="sm:col-span-2"><Button disabled={busy}>{busy ? 'Creating…' : 'Add category'}</Button></div>
      </form>

      <section>
        <h2 className="mb-3 text-xl font-bold">Existing categories</h2>
        {loading ? <p role="status">Loading categories…</p> : categories.length === 0 ? (
          <p className="rounded-lg bg-white p-5 text-slate-600 shadow-sm">No categories found.</p>
        ) : (
          <ul className="space-y-3">
            {categories.map((category) => (
              <li key={category._id} className="rounded-lg bg-white p-4 shadow-sm">
                {editId === category._id ? (
                  <form onSubmit={(event) => {
                    event.preventDefault();
                    updateCategory(category._id, editForm, 'Category updated.');
                  }} className="grid gap-3 sm:grid-cols-2">
                    <Field label="Name" minLength={2} maxLength={50} required value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })} />
                    <label className="block text-sm font-medium">
                      Description
                      <textarea className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" maxLength={500} value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} />
                    </label>
                    <div className="flex gap-2 sm:col-span-2">
                      <Button>Save</Button>
                      <Button type="button" onClick={() => setEditId('')}>Cancel</Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{category.name} <span className="text-sm font-normal text-slate-500">{category.isActive ? '· Active' : '· Inactive'}</span></p>
                      {category.description && <p className="mt-1 text-sm text-slate-600">{category.description}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button onClick={() => {
                        setEditId(category._id);
                        setEditForm({ name: category.name, description: category.description || '' });
                      }}>Edit</Button>
                      <Button onClick={() => updateCategory(category._id, { isActive: !category.isActive }, category.isActive ? 'Category deactivated.' : 'Category activated.')}>
                        {category.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button onClick={() => deleteCategory(category)}>Delete</Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

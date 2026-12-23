import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/useAuth';
import { Alert, Button, Field } from '../components/ui';

const STATUSES = ['open', 'assigned', 'in_progress', 'resolved', 'reopened', 'closed', 'cancelled'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const titleCase = (value) => value.replaceAll('_', ' ');
const date = (value) => new Date(value).toLocaleDateString();

export default function TicketList() {
  const { user } = useAuth();
  const endpoint = user.role === 'admin' ? '/tickets' : user.role === 'employee' ? '/tickets/assigned' : '/tickets/my-tickets';
  const [tickets, setTickets] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', category: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    api('/categories?limit=100')
      .then((result) => {
        if (current) setCategories(result.data.categories);
      })
      .catch((err) => {
        if (current) setError(err.message);
      });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    let current = true;
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });

    api(`${endpoint}?${params}`)
      .then((result) => {
        if (!current) return;
        setTickets(result.data.tickets);
        setMeta(result.meta);
      })
      .catch((err) => {
        if (current) setError(err.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, [endpoint, filters, page]);

  function applyFilters(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError('');
    setFilters({
      search: searchInput.trim(),
      status: form.get('status') || '',
      priority: form.get('priority') || '',
      category: form.get('category') || '',
    });
    setPage(1);
  }

  function changePage(nextPage) {
    setLoading(true);
    setError('');
    setPage(nextPage);
  }

  const heading = user.role === 'admin'
    ? 'All complaints'
    : user.role === 'employee' ? 'Assigned complaints' : 'My complaints';

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{heading}</h1>
          <p className="mt-1 text-slate-600">{meta.total} complaint{meta.total === 1 ? '' : 's'}</p>
        </div>
        {user.role === 'customer' && (
          <Link to="/tickets/new" className="rounded-md bg-signal px-4 py-2 font-semibold text-white hover:brightness-110">
            Raise a complaint
          </Link>
        )}
      </div>

      <Alert>{error}</Alert>

      <form onSubmit={applyFilters} className="grid gap-3 rounded-lg bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Search" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Ticket number or words" />
        <label className="block text-sm font-medium">
          Status
          <select name="status" defaultValue="" className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2">
            <option value="">All statuses</option>
            {STATUSES.map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Priority
          <select name="priority" defaultValue="" className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2">
            <option value="">All priorities</option>
            {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Category
          <select name="category" defaultValue="" className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2">
            <option value="">All categories</option>
            {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select>
        </label>
        <div className="flex items-end"><Button>Apply filters</Button></div>
      </form>

      {loading ? <p role="status">Loading complaints…</p> : tickets.length === 0 ? (
        <p className="rounded-lg bg-white p-5 text-slate-600 shadow-sm">No complaints match these filters.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-3">Ticket</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                {user.role !== 'customer' && <th className="px-4 py-3">Customer</th>}
                {user.role === 'admin' && <th className="px-4 py-3">Assigned to</th>}
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {tickets.map((ticket) => (
                <tr key={ticket._id}>
                  <td className="px-4 py-3">
                    <Link className="font-semibold text-signal underline" to={`/tickets/${ticket._id}`}>
                      {ticket.ticketNumber} · {ticket.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{ticket.category?.name || '—'}</td>
                  <td className="px-4 py-3 capitalize">{titleCase(ticket.status)}</td>
                  <td className="px-4 py-3 capitalize">{ticket.priority}</td>
                  {user.role !== 'customer' && <td className="px-4 py-3">{ticket.createdBy?.name || '—'}</td>}
                  {user.role === 'admin' && <td className="px-4 py-3">{ticket.assignedTo?.name || 'Unassigned'}</td>}
                  <td className="px-4 py-3">{date(ticket.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Button disabled={page <= 1 || loading} onClick={() => changePage(page - 1)}>Previous</Button>
        <span className="text-sm text-slate-600">Page {meta.page || page} of {Math.max(meta.totalPages, 1)}</span>
        <Button disabled={page >= meta.totalPages || loading} onClick={() => changePage(page + 1)}>Next</Button>
      </div>
    </section>
  );
}

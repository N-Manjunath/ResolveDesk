import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/useAuth';
import { Alert, Button, Field } from '../components/ui';

const titleCase = (value) => value.replaceAll('_', ' ');
const idOf = (value) => (typeof value === 'object' && value ? value._id : value);
const dateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

async function fetchTicketDetails(id, role) {
  const results = await Promise.all([
    api(`/tickets/${id}`),
    api(`/tickets/${id}/comments?limit=100`),
    api(`/tickets/${id}/history?limit=100`),
    ...(role === 'customer' || role === 'admin' ? [api('/categories?limit=100')] : []),
    ...(role === 'admin' ? [api('/users?role=employee&limit=100')] : []),
  ]);
  let index = 3;
  const categories = role === 'customer' || role === 'admin'
    ? results[index++].data.categories
    : [];
  const employees = role === 'admin'
    ? results[index].data.users.filter((employee) => employee.isActive)
    : [];
  return {
    ticket: results[0].data.ticket,
    comments: results[1].data.comments,
    history: results[2].data.history,
    categories,
    employees,
  };
}

export default function TicketDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [categories, setCategories] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category: '' });
  const [dueDate, setDueDate] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState('');
  const [resolution, setResolution] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [comment, setComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [rating, setRating] = useState('5');
  const [review, setReview] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let current = true;
    fetchTicketDetails(id, user.role)
      .then((data) => {
        if (!current) return;
        const nextTicket = data.ticket;
        setTicket(nextTicket);
        setComments(data.comments);
        setHistory(data.history);
        setCategories(data.categories);
        setEmployees(data.employees);
        setForm({
          title: nextTicket.title,
          description: nextTicket.description,
          category: idOf(nextTicket.category),
        });
        setDueDate(dateInputValue(nextTicket.dueDate));
        setAssignee(idOf(nextTicket.assignedTo) || '');
        setPriority(nextTicket.priority);
        setError('');
      })
      .catch((err) => {
        if (current) setError(err.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, [id, user.role, refresh]);

  async function perform(action, successMessage) {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await action();
      setNotice(successMessage);
      setLoading(true);
      setRefresh((value) => value + 1);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function saveTicket(event) {
    event.preventDefault();
    await perform(() => api(`/tickets/${id}`, { method: 'PATCH', body: form }), 'Complaint updated.');
  }

  async function saveAdminChanges(event) {
    event.preventDefault();
    const savedDueDate = dateInputValue(ticket.dueDate);
    const actions = [];
    if (assignee && assignee !== (idOf(ticket.assignedTo) || '')) {
      actions.push(() => api(`/tickets/${id}/assign`, { method: 'PATCH', body: { employeeId: assignee } }));
    }
    if (priority !== ticket.priority) {
      actions.push(() => api(`/tickets/${id}/priority`, { method: 'PATCH', body: { priority } }));
    }
    if (dueDate && dueDate !== savedDueDate) {
      actions.push(() => api(`/tickets/${id}`, {
        method: 'PATCH',
        body: { dueDate: new Date(`${dueDate}T00:00:00`).toISOString() },
      }));
    }
    if (!actions.length) {
      setError('Make at least one change before saving.');
      return;
    }

    let updated = false;
    await perform(async () => {
      try {
        for (const action of actions) {
          await action();
          updated = true;
        }
      } catch (err) {
        if (updated) {
          setLoading(true);
          setRefresh((value) => value + 1);
        }
        throw err;
      }
    }, 'Complaint updated.');
  }

  async function setStatus(status, resolutionText) {
    const succeeded = await perform(
      () => api(`/tickets/${id}/status`, {
        method: 'PATCH',
        body: { status, ...(resolutionText ? { resolution: resolutionText } : {}) },
      }),
      `Complaint marked ${titleCase(status)}.`
    );
    if (succeeded) setResolution('');
  }

  async function submitReopen(event) {
    event.preventDefault();
    const succeeded = await perform(
      () => api(`/tickets/${id}/reopen`, { method: 'POST', body: { reason: reopenReason } }),
      'Complaint reopened.'
    );
    if (succeeded) setReopenReason('');
  }

  async function submitComment(event) {
    event.preventDefault();
    const succeeded = await perform(
      () => api(`/tickets/${id}/comments`, {
        method: 'POST',
        body: { message: comment, ...(user.role !== 'customer' ? { isInternal } : {}) },
      }),
      'Comment added.'
    );
    if (succeeded) {
      setComment('');
      setIsInternal(false);
    }
  }

  async function submitFeedback(event) {
    event.preventDefault();
    const succeeded = await perform(
      () => api(`/tickets/${id}/feedback`, { method: 'POST', body: { rating: Number(rating), review } }),
      'Thank you for your feedback.'
    );
    if (succeeded) setFeedbackSubmitted(true);
  }

  if (loading) return <p className="p-4" role="status">Loading complaint…</p>;
  if (!ticket) {
    return <section className="space-y-4"><Alert>{error || 'Complaint not found.'}</Alert><Link className="text-signal underline" to="/tickets">Back to complaints</Link></section>;
  }

  const isCustomer = user.role === 'customer';
  const isEmployee = user.role === 'employee';
  const isAdmin = user.role === 'admin';
  const canAdminManage = isAdmin && !['resolved', 'closed', 'cancelled'].includes(ticket.status);
  const canComment = !['closed', 'cancelled'].includes(ticket.status);
  const canCancel = (isCustomer && ticket.status === 'open') || (isAdmin && ['open', 'assigned'].includes(ticket.status));

  return (
    <section className="space-y-6">
      <div>
        <Link to={isEmployee ? '/assigned' : '/tickets'} className="text-sm text-signal underline">
          ← Back to complaints
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-signal">{ticket.ticketNumber}</p>
            <h1 className="text-3xl font-bold">{ticket.title}</h1>
          </div>
          <span className="rounded-full bg-slate-200 px-3 py-1 text-sm capitalize">{titleCase(ticket.status)}</span>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Created {new Date(ticket.createdAt).toLocaleString()} · {ticket.category?.name || 'No category'} · {ticket.priority} priority
        </p>
      </div>

      <Alert>{error}</Alert>
      {notice && <Alert tone="success">{notice}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <article className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">Complaint details</h2>
            <p className="mt-3 whitespace-pre-wrap text-slate-700">{ticket.description}</p>
            {ticket.resolution && (
              <div className="mt-4 rounded-md bg-green-50 p-4">
                <h3 className="font-semibold">Resolution</h3>
                <p className="mt-1 whitespace-pre-wrap">{ticket.resolution}</p>
              </div>
            )}
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              {ticket.createdBy?.name && <div><dt className="text-slate-500">Customer</dt><dd>{ticket.createdBy.name}</dd></div>}
              <div><dt className="text-slate-500">Assigned to</dt><dd>{ticket.assignedTo?.name || 'Unassigned'}</dd></div>
              {ticket.dueDate && <div><dt className="text-slate-500">Due date</dt><dd>{new Date(ticket.dueDate).toLocaleDateString()}</dd></div>}
            </dl>
          </article>

          {isCustomer && ticket.status === 'open' && (
            <form onSubmit={saveTicket} className="space-y-4 rounded-lg bg-white p-5 shadow-sm">
              <h2 className="text-xl font-bold">Edit open complaint</h2>
              <Field label="Title" minLength={5} maxLength={150} required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
              <label className="block text-sm font-medium">
                Description
                <textarea className="mt-1 min-h-28 w-full rounded-md border border-slate-300 px-3 py-2" minLength={10} maxLength={5000} required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </label>
              <label className="block text-sm font-medium">
                Category
                <select className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                  {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
                </select>
              </label>
              <Button disabled={busy}>Save changes</Button>
            </form>
          )}

          {canAdminManage && (
            <form onSubmit={saveAdminChanges} className="grid gap-4 rounded-lg bg-white p-5 shadow-sm sm:grid-cols-2">
              <h2 className="text-xl font-bold sm:col-span-2">Manage complaint</h2>
              <Field label="Due date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
              <label className="block text-sm font-medium">
                Assign to active employee
                <select className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2" value={assignee} onChange={(event) => setAssignee(event.target.value)}>
                  <option value="">Choose an employee</option>
                  {employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.name} ({employee.email})</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium">
                Priority
                <select className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2" value={priority} onChange={(event) => setPriority(event.target.value)}>
                  {['low', 'medium', 'high', 'urgent'].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <div className="sm:col-span-2">
                <Button disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button>
              </div>
            </form>
          )}

          <section className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">Comments</h2>
            {comments.length === 0 ? <p className="mt-3 text-slate-600">No comments yet.</p> : (
              <ul className="mt-4 space-y-3">
                {comments.map((item) => (
                  <li key={item._id} className={`rounded-md p-3 ${item.isInternal ? 'bg-amber-50' : 'bg-slate-50'}`}>
                    <div className="flex flex-wrap justify-between gap-2 text-sm">
                      <strong>{item.user?.name || 'User'}{item.isInternal ? ' · Internal note' : ''}</strong>
                      <time className="text-slate-500">{new Date(item.createdAt).toLocaleString()}</time>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap">{item.message}</p>
                  </li>
                ))}
              </ul>
            )}
            {canComment && (
              <form onSubmit={submitComment} className="mt-5 space-y-3">
                <label className="block text-sm font-medium">
                  Add a comment
                  <textarea className="mt-1 min-h-24 w-full rounded-md border border-slate-300 px-3 py-2" value={comment} maxLength={2000} required onChange={(event) => setComment(event.target.value)} />
                </label>
                {!isCustomer && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={isInternal} onChange={(event) => setIsInternal(event.target.checked)} />
                    Internal note (hidden from the customer)
                  </label>
                )}
                <Button disabled={busy}>Post comment</Button>
              </form>
            )}
          </section>

          <section className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">History</h2>
            {history.length === 0 ? <p className="mt-3 text-slate-600">No history available.</p> : (
              <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4">
                {history.map((item) => (
                  <li key={item._id}>
                    <p className="font-medium">{item.description || titleCase(item.action)}</p>
                    <p className="text-sm text-slate-500">
                      {item.performedBy?.name || 'User'} · {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="space-y-3 rounded-lg bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">Actions</h2>
            {isEmployee && ['assigned', 'reopened'].includes(ticket.status) && (
              <Button disabled={busy} onClick={() => setStatus('in_progress')}>Start work</Button>
            )}
            {isEmployee && ticket.status === 'in_progress' && (
              <form onSubmit={(event) => { event.preventDefault(); setStatus('resolved', resolution); }} className="space-y-3">
                <label className="block text-sm font-medium">
                  Resolution summary
                  <textarea className="mt-1 min-h-24 w-full rounded-md border border-slate-300 px-3 py-2" minLength={5} maxLength={5000} required value={resolution} onChange={(event) => setResolution(event.target.value)} />
                </label>
                <Button disabled={busy}>Mark resolved</Button>
              </form>
            )}
            {isCustomer && ticket.status === 'resolved' && (
              <Button disabled={busy} onClick={() => setStatus('closed')}>Confirm and close</Button>
            )}
            {isCustomer && ticket.status === 'resolved' && (
              <form onSubmit={submitReopen} className="space-y-2">
                <label className="block text-sm font-medium">
                  Reopen reason
                  <textarea className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" minLength={5} maxLength={500} required value={reopenReason} onChange={(event) => setReopenReason(event.target.value)} />
                </label>
                <Button disabled={busy}>Reopen complaint</Button>
              </form>
            )}
            {canCancel && (
              <Button disabled={busy} onClick={() => {
                if (window.confirm('Cancel this complaint?')) setStatus('cancelled');
              }}>
                Cancel complaint
              </Button>
            )}
            {!isEmployee && !isAdmin && ticket.status === 'open' && (
              <p className="text-sm text-slate-600">You can edit or cancel this complaint while it is open.</p>
            )}
            {isEmployee && !['assigned', 'reopened', 'in_progress'].includes(ticket.status) && (
              <p className="text-sm text-slate-600">There are no status actions available at this stage.</p>
            )}
          </section>

          {isCustomer && ['resolved', 'closed'].includes(ticket.status) && (
            <form onSubmit={submitFeedback} className="space-y-3 rounded-lg bg-white p-5 shadow-sm">
              <h2 className="text-xl font-bold">Your feedback</h2>
              {feedbackSubmitted ? <p className="text-green-700">Feedback submitted. Thank you!</p> : (
                <>
                  <label className="block text-sm font-medium">
                    Rating
                    <select className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2" value={rating} onChange={(event) => setRating(event.target.value)}>
                      {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
                    </select>
                  </label>
                  <label className="block text-sm font-medium">
                    Review (optional)
                    <textarea className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" maxLength={1000} value={review} onChange={(event) => setReview(event.target.value)} />
                  </label>
                  <Button disabled={busy}>Submit feedback</Button>
                </>
              )}
            </form>
          )}
        </aside>
      </div>
    </section>
  );
}

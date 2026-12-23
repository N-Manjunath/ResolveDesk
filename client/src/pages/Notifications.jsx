import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { Alert, Button } from '../components/ui';

const fetchNotifications = () => api('/notifications?limit=50');

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    fetchNotifications()
      .then((result) => {
        if (!current) return;
        setNotifications(result.data.notifications);
        setUnread(result.meta.unread);
        setError('');
      })
      .catch((err) => {
        if (current) setError(err.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, []);

  async function markRead(id) {
    setError('');
    try {
      await api(`/notifications/${id}/read`, { method: 'PATCH' });
      const result = await fetchNotifications();
      setNotifications(result.data.notifications);
      setUnread(result.meta.unread);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold">Notifications</h1>
        <p className="mt-1 text-slate-600">{unread} unread</p>
      </div>
      <Alert>{error}</Alert>
      {loading ? <p role="status">Loading notifications…</p> : notifications.length === 0 ? (
        <p className="rounded-lg bg-white p-5 text-slate-600 shadow-sm">You have no notifications.</p>
      ) : (
        <ul className="space-y-3">
          {notifications.map((notification) => (
            <li key={notification._id} className={`flex flex-wrap items-start justify-between gap-3 rounded-lg bg-white p-4 shadow-sm ${notification.isRead ? 'opacity-75' : 'border-l-4 border-signal'}`}>
              <div>
                <p className="font-semibold">{notification.title}</p>
                <p className="mt-1 text-slate-700">{notification.message}</p>
                <p className="mt-2 text-xs text-slate-500">{new Date(notification.createdAt).toLocaleString()}</p>
                {notification.ticket && (
                  <Link className="mt-2 inline-block text-sm text-signal underline" to={`/tickets/${notification.ticket}`}>
                    View complaint
                  </Link>
                )}
              </div>
              {!notification.isRead && (
                <Button onClick={() => markRead(notification._id)}>Mark as read</Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

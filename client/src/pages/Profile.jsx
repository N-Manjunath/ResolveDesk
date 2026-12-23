import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/useAuth';
import { Alert, Button, Field } from '../components/ui';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' });
  const [status, setStatus] = useState({});

  async function submit(e) {
    e.preventDefault();
    setStatus({});
    try {
      const res = await api('/auth/me', { method: 'PATCH', body: form });
      setUser(res.data.user);
      setStatus({ text: 'Profile saved', tone: 'success' });
    } catch (err) {
      setStatus({ text: err.message });
    }
  }

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  return (
    <form onSubmit={submit} className="max-w-md space-y-4">
      <h1 className="text-3xl font-bold">Profile</h1>
      <Alert tone={status.tone}>{status.text}</Alert>
      <Field label="Name" required minLength={2} {...bind('name')} />
      <Field label="Phone" type="tel" maxLength={20} {...bind('phone')} />
      <Field label="Email" value={user.email} disabled />
      <Button>Save profile</Button>
    </form>
  );
}
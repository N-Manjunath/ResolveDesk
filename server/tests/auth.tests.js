import test from 'node:test';
import assert from 'node:assert/strict';
import User from '../src/models/User.js';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

test('register, login and current user', async (t) => {
  // Fake database: one user held in memory
  let saved;
  t.mock.method(User, 'create', async (data) => (saved = new User(data)));
  t.mock.method(User, 'findOne', () => ({ select: async () => saved }));
  t.mock.method(User, 'findById', async () => saved);

  const server = app.listen(0);
  t.after(() => server.close());
  const url = `http://localhost:${server.address().port}/api/auth`;
  const post = (path, body) =>
    fetch(url + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  const details = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };
  const res = await post('/register', { ...details, role: 'admin' });
  assert.equal(res.status, 201);
  const { data } = await res.json();
  assert.equal(data.user.role, 'customer');
  assert.equal(data.user.password, undefined);

  await saved.constructor.schema.s.hooks.execPre('save', saved, []); // hash like save() would
  assert.equal((await post('/login', { ...details, password: 'wrongpass' })).status, 401);

  const login = await post('/login', details);
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie').split(';')[0];
  assert.equal((await fetch(url + '/me', { headers: { cookie } })).status, 200);
  assert.equal((await post('/register', {})).status, 422);
});
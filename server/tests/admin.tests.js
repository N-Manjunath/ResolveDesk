import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import Category from '../src/models/Category.js';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

test('category and user permissions', async (t) => {
  const person = new User({ name: 'Test', email: 't@example.com', password: 'secret123' });
  t.mock.method(User, 'findById', async () => person);
  t.mock.method(Category, 'create', async (data) => new Category(data));

  const server = app.listen(0);
  t.after(() => server.close());
  const url = `http://localhost:${server.address().port}/api`;
  const headers = {
    'Content-Type': 'application/json',
    cookie: `token=${jwt.sign({ sub: person.id }, 'test-secret')}`,
  };
  const send = async (method, path, body) =>
    (await fetch(url + path, { method, headers, body: JSON.stringify(body) })).status;

  assert.equal(await send('POST', '/categories', { name: 'Network' }), 403);
  assert.equal(await send('POST', '/users', {}), 403);

  person.role = 'admin';
  assert.equal(await send('POST', '/categories', { name: 'Network' }), 201);
  assert.equal(await send('POST', '/categories', {}), 422);
  assert.equal(await send('PATCH', '/categories/abc', { name: 'Billing' }), 422);
  assert.equal(await send('PATCH', `/users/${person.id}`, { isActive: false }), 400);
});
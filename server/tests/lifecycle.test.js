import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import Ticket from '../src/models/Ticket.js';
import TicketHistory from '../src/models/TicketHistory.js';
import Notification from '../src/models/Notification.js';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

test('full ticket lifecycle', async (t) => {
  const admin = new User({ role: 'admin' });
  const customer = new User({ role: 'customer' });
  const employee = new User({ role: 'employee' });
  const ticket = new Ticket({ title: 'Wifi is down', description: 'No network', category: admin._id, createdBy: customer._id });

  t.mock.method(User, 'findById', async (id) => [admin, customer, employee].find((u) => u.id === id));
  t.mock.method(User, 'exists', async () => true);
  t.mock.method(Ticket, 'findById', async () => ticket);
  t.mock.method(ticket, 'save', async () => ticket);
  t.mock.method(mongoose.connection, 'transaction', async (work) => work(null));
  const history = t.mock.method(TicketHistory, 'create', async () => []);

  t.mock.method(Notification, 'insertMany', async () => []);

  const server = app.listen(0);
  t.after(() => server.close());
  const url = `http://localhost:${server.address().port}/api/tickets/${ticket.id}`;
  const send = async (user, path, body, method = 'PATCH') =>
    (await fetch(url + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        cookie: `token=${jwt.sign({ sub: user.id }, 'test-secret')}`,
      },
      body: JSON.stringify(body),
    })).status;
  const setStatus = (user, status, resolution) => send(user, '/status', { status, resolution });

  assert.equal(await send(customer, '/assign', { employeeId: employee.id }), 403);
  assert.equal(await send(admin, '/assign', { employeeId: employee.id }), 200);
  assert.equal(await send(admin, '/priority', { priority: 'high' }), 200);
  assert.equal(await setStatus(customer, 'cancelled'), 409);
  assert.equal(await setStatus(employee, 'resolved', 'Restarted router'), 409);
  assert.equal(await setStatus(employee, 'in_progress'), 200);
  assert.equal(await setStatus(employee, 'resolved'), 422);
  assert.equal(await setStatus(employee, 'resolved', 'Restarted router'), 200);
  assert.equal(await setStatus(employee, 'closed'), 403);
  assert.equal(await send(customer, '/reopen', { reason: 'Still not working' }, 'POST'), 200);
  assert.equal(ticket.reopenedCount, 1);
  assert.equal(await setStatus(employee, 'in_progress'), 200);
  assert.equal(await setStatus(employee, 'resolved', 'Replaced router'), 200);
  assert.equal(await setStatus(customer, 'closed'), 200);
  assert.equal(await send(customer, '/reopen', { reason: 'Broken again' }, 'POST'), 409);
  assert.equal(history.mock.callCount(), 8);
});
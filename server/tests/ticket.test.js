import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import Ticket from '../src/models/Ticket.js';
import TicketHistory from '../src/models/TicketHistory.js';
import Category from '../src/models/Category.js';
import Notification from '../src/models/Notification.js';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

test('ticket creation and access rules', async (t) => {
  const owner = new User({ role: 'customer' });
  const stranger = new User({ role: 'customer' });
  const employee = new User({ role: 'employee' });
  const users = [owner, stranger, employee];
  const category = new mongoose.Types.ObjectId();
  let ticket;

  t.mock.method(User, 'findById', async (id) => users.find((u) => u.id === id));
  t.mock.method(Category, 'exists', async () => true);
  t.mock.method(mongoose.connection, 'transaction', async (work) => work(null));
  t.mock.method(Ticket, 'create', async ([data]) => [(ticket = new Ticket(data))]);
  t.mock.method(Ticket, 'findById', async () => {
    ticket.populate = async () => ticket;
    return ticket;
  });
  const history = t.mock.method(TicketHistory, 'create', async () => []);

  t.mock.method(Notification, 'insertMany', async () => []);
  t.mock.method(User, 'find', () => ({ select: () => ({ session: async () => [] }) }));

  const server = app.listen(0);
  t.after(() => server.close());
  const url = `http://localhost:${server.address().port}/api/tickets`;
  const send = async (user, method, path = '', body) =>
    (await fetch(url + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        cookie: `token=${jwt.sign({ sub: user.id }, 'test-secret')}`,
      },
      body: JSON.stringify(body),
    })).status;

  const details = { title: 'Wifi is down', description: 'No network since morning', category };
  assert.equal(await send(owner, 'POST', '', { ...details, priority: 'urgent', status: 'closed' }), 201);
  assert.equal(ticket.priority, 'medium');
  assert.equal(ticket.status, 'open');
  assert.equal(history.mock.callCount(), 1);

  const path = `/${ticket.id}`;
  assert.equal(await send(owner, 'GET', path), 200);
  assert.equal(await send(stranger, 'GET', path), 404);
  assert.equal(await send(employee, 'GET', path), 404);
  assert.equal(await send(owner, 'GET'), 403);
  assert.equal(await send(owner, 'PATCH', path, { dueDate: '2027-01-01' }), 403);
  ticket.status = 'assigned';
  assert.equal(await send(owner, 'PATCH', path, { title: 'New title here' }), 409);
});
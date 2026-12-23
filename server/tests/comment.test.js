import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import Ticket from '../src/models/Ticket.js';
import Comment from '../src/models/Comment.js';
import Notification from '../src/models/Notification.js';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

test('internal notes are hidden from customers', async (t) => {
  const customer = new User({ role: 'customer' });
  const employee = new User({ role: 'employee' });
  const ticket = new Ticket({ createdBy: customer._id, assignedTo: employee._id, status: 'assigned' });
  let filter;

  t.mock.method(User, 'findById', async (id) => [customer, employee].find((u) => u.id === id));
  t.mock.method(Ticket, 'findById', async () => ticket);
  t.mock.method(Comment, 'create', async ([data]) => [new Comment(data)]);
  t.mock.method(Comment, 'countDocuments', async () => 0);
  t.mock.method(Comment, 'find', (value) => {
    filter = value;
    const chain = { sort: () => chain, skip: () => chain, limit: () => chain, populate: async () => [] };
    return chain;
  });

  t.mock.method(Notification, 'insertMany', async () => []);
  t.mock.method(mongoose.connection, 'transaction', async (work) => work(null));

  const server = app.listen(0);
  t.after(() => server.close());
  const url = `http://localhost:${server.address().port}/api/tickets/${ticket.id}/comments`;
  const send = async (user, method, body) =>
    (await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        cookie: `token=${jwt.sign({ sub: user.id }, 'test-secret')}`,
      },
      body: JSON.stringify(body),
    })).status;

  assert.equal(await send(customer, 'POST', { message: 'Hi', isInternal: true }), 403);
  assert.equal(await send(employee, 'POST', { message: 'Note', isInternal: true }), 201);
  assert.equal(await send(customer, 'GET'), 200);
  assert.equal(filter.isInternal, false);
  assert.equal(await send(employee, 'GET'), 200);
  assert.equal(filter.isInternal, undefined);
});
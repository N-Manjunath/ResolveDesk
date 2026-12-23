import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import Ticket from '../src/models/Ticket.js';
import Feedback from '../src/models/Feedback.js';
import Notification from '../src/models/Notification.js';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

test('feedback rules and notification', async (t) => {
  const customer = new User({ role: 'customer' });
  const employee = new User({ role: 'employee' });
  const ticket = new Ticket({ createdBy: customer._id, assignedTo: employee._id, status: 'in_progress' });
  let given = false;

  t.mock.method(User, 'findById', async () => customer);
  t.mock.method(Ticket, 'findById', async () => ticket);
  t.mock.method(Feedback, 'exists', async () => given);
  t.mock.method(Feedback, 'create', async ([data]) => [new Feedback(data)]);
  t.mock.method(mongoose.connection, 'transaction', async (work) => work(null));
  const sent = t.mock.method(Notification, 'insertMany', async () => []);

  const server = app.listen(0);
  t.after(() => server.close());
  const url = `http://localhost:${server.address().port}/api/tickets/${ticket.id}/feedback`;
  const cookie = `token=${jwt.sign({ sub: customer.id }, 'test-secret')}`;
  const send = async (rating) =>
    (await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ rating }),
    })).status;

  assert.equal(await send(5), 409);
  ticket.status = 'resolved';
  assert.equal(await send(9), 422);
  assert.equal(await send(5), 201);
  assert.equal(sent.mock.calls[0].arguments[0][0].recipient, employee.id);
  given = true;
  assert.equal(await send(4), 409);
});
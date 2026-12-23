import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import Ticket from '../src/models/Ticket.js';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

test('customer stats cover only their own tickets', async (t) => {
  const customer = new User({ role: 'customer' });
  const matches = [];
  t.mock.method(User, 'findById', async () => customer);
  t.mock.method(Ticket, 'aggregate', async (pipeline) => {
    matches.push(pipeline[0].$match);
    return pipeline[1].$group._id === '$status' ? [{ _id: 'open', count: 2 }] : [];
  });

  const server = app.listen(0);
  t.after(() => server.close());
  const cookie = `token=${jwt.sign({ sub: customer.id }, 'test-secret')}`;
  const res = await fetch(`http://localhost:${server.address().port}/api/dashboard/stats`, { headers: { cookie } });
  const { data } = await res.json();

  assert.equal(data.tickets.total, 2);
  assert.equal(data.tickets.byStatus.closed, 0);
  assert.equal(data.users, undefined);
  assert.ok(matches.every((m) => m.createdBy.equals(customer._id)));
});
import mongoose from 'mongoose';
import Ticket from '../models/Ticket.js';
import TicketHistory from '../models/TicketHistory.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import { notify } from './notification.service.js';
import AppError from '../utils/AppError.js';
import escapeRegex from '../utils/escapeRegex.js';
import { getPagination, buildMeta } from '../utils/pagination.js';

const DETAILS = [
  { path: 'category', select: 'name' },
  { path: 'createdBy', select: 'name email' },
  { path: 'assignedTo', select: 'name email' },
];

async function checkCategory(id) {
  if (!(await Category.exists({ _id: id, isActive: true }))) {
    throw new AppError('Category not found or inactive', 422);
  }
}

// The one place that decides who may see a ticket.
// Others get 404, so they can't learn that the ticket exists.
export async function findAccessibleTicket(id, user) {
  const ticket = await Ticket.findById(id);
  const allowed =
    ticket &&
    (user.role === 'admin' ||
      (user.role === 'customer' && ticket.createdBy.equals(user._id)) ||
      (user.role === 'employee' && ticket.assignedTo?.equals(user._id)));

  if (!allowed) throw new AppError('Ticket not found', 404);
  return ticket;
}

export async function getTicket(id, user) {
  const ticket = await findAccessibleTicket(id, user);
  return ticket.populate(DETAILS);
}

export async function createTicket(data, user) {
  await checkCategory(data.category);
  let ticket;

  // The ticket and its history entry are saved together, or not at all
  await mongoose.connection.transaction(async (session) => {
    [ticket] = await Ticket.create([{ ...data, createdBy: user._id }], { session });
    await TicketHistory.create(
      [{ ticket: ticket._id, action: 'created', performedBy: user._id, description: 'Ticket created' }],
      { session }
    );
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id').session(session);
    await notify({
      recipients: admins.map((a) => a._id),
      actor: user,
      ticket,
      type: 'created',
      title: 'New ticket',
      message: `${ticket.ticketNumber}: ${ticket.title}`,
    }, session);
  });
  return ticket;
}

// owner is the fixed restriction for this list, e.g. { createdBy: userId }
export async function listTickets(query, owner = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = { ...owner };
  for (const key of ['status', 'priority', 'category']) {
    if (query[key]) filter[key] = query[key];
  }
  if (query.search) {
    const match = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ ticketNumber: match }, { title: match }, { description: match }];
  }

  const [tickets, total] = await Promise.all([
    Ticket.find(filter).sort(query.sort || '-createdAt').skip(skip).limit(limit).populate(DETAILS),
    Ticket.countDocuments(filter),
  ]);
  return { tickets, meta: buildMeta(page, limit, total) };
}

export async function updateTicket(id, changes, user) {
  const ticket = await findAccessibleTicket(id, user);
  const fields = Object.keys(changes);
  if (!fields.length) throw new AppError('Nothing to update', 422);

  const editable = {
    customer: ['title', 'description', 'category'],
    admin: ['dueDate'],
    employee: [],
  }[user.role];
  if (!fields.every((f) => editable.includes(f))) {
    throw new AppError('You cannot change these fields', 403);
  }
  if (user.role === 'customer' && ticket.status !== 'open') {
    throw new AppError('A ticket can only be edited while it is open', 409);
  }
  if (changes.category) await checkCategory(changes.category);

  const oldValue = Object.fromEntries(fields.map((f) => [f, ticket.get(f) ?? null]));
  ticket.set(changes);
  const changed = fields.filter((f) => ticket.isModified(f));
  if (!changed.length) return ticket;

  await mongoose.connection.transaction(async (session) => {
    await ticket.save({ session });
    await TicketHistory.create(
      [{
        ticket: ticket._id,
        action: 'updated',
        performedBy: user._id,
        oldValue,
        newValue: changes,
        description: `Updated: ${changed.join(', ')}`,
      }],
      { session }
    );
  });
  return ticket;
}
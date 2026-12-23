import mongoose from 'mongoose';
import TicketHistory from '../models/TicketHistory.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { findAccessibleTicket } from './ticket.service.js';
import { notify } from './notification.service.js';

// Who hears about each action. The person who did it is skipped.
const recipientsFor = (ticket, action) =>
  ({
    assigned: [ticket.assignedTo, ticket.createdBy],
    status_changed: [ticket.createdBy],
    resolved: [ticket.createdBy],
    closed: [ticket.assignedTo],
    reopened: [ticket.assignedTo],
    cancelled: [ticket.createdBy, ticket.assignedTo],
    priority_changed: [ticket.assignedTo],
  })[action];

// Saves the ticket, its history entry and notifications together
async function saveWithHistory(ticket, user, entry) {
  await mongoose.connection.transaction(async (session) => {
    await ticket.save({ session });
    await TicketHistory.create([{ ticket: ticket._id, performedBy: user._id, ...entry }], { session });
    await notify({
      recipients: recipientsFor(ticket, entry.action),
      actor: user,
      ticket,
      type: entry.action,
      title: `Ticket ${ticket.ticketNumber}`,
      message: entry.description,
    }, session);
  });
  return ticket;
}

export async function assignTicket(id, employeeId, user) {
  const ticket = await findAccessibleTicket(id, user);
  if (!['open', 'assigned', 'in_progress', 'reopened'].includes(ticket.status)) {
    throw new AppError(`A ${ticket.status} ticket cannot be assigned`, 409);
  }
  if (!(await User.exists({ _id: employeeId, role: 'employee', isActive: true }))) {
    throw new AppError('Choose an active employee', 422);
  }
  if (ticket.status !== 'reopened' && ticket.assignedTo?.equals(employeeId)) {
    throw new AppError('Ticket is already assigned to this employee', 409);
  }

  const oldValue = { assignedTo: ticket.assignedTo, status: ticket.status };
  ticket.set({ assignedTo: employeeId, assignedAt: new Date(), status: 'assigned' });

  return saveWithHistory(ticket, user, {
    action: 'assigned',
    oldValue,
    newValue: { assignedTo: ticket.assignedTo, status: 'assigned' },
    description: 'Ticket assigned',
  });
}

export async function changePriority(id, priority, user) {
  const ticket = await findAccessibleTicket(id, user);
  if (['closed', 'cancelled'].includes(ticket.status)) {
    throw new AppError(`A ${ticket.status} ticket cannot be changed`, 409);
  }
  if (ticket.priority === priority) return ticket;

  const oldValue = ticket.priority;
  ticket.priority = priority;
  return saveWithHistory(ticket, user, {
    action: 'priority_changed',
    oldValue,
    newValue: priority,
    description: `Priority changed from ${oldValue} to ${priority}`,
  });
}

// Which roles may request each status
const WHO = {
  in_progress: ['employee'],
  resolved: ['employee'],
  closed: ['customer'],
  cancelled: ['customer', 'admin'],
};

export async function changeStatus(id, { status, resolution }, user) {
  // Also checks ownership (customer) and assignment (employee)
  const ticket = await findAccessibleTicket(id, user);

  if (!WHO[status].includes(user.role)) {
    throw new AppError(`You cannot set a ticket to ${status}`, 403);
  }
  if (!ticket.canTransitionTo(status)) {
    throw new AppError(`Cannot change status from ${ticket.status} to ${status}`, 409);
  }
  if (status === 'cancelled' && user.role === 'customer' && ticket.status !== 'open') {
    throw new AppError('You can only cancel a ticket while it is open', 409);
  }

  const oldValue = ticket.status;
  ticket.status = status;
  if (status === 'resolved') ticket.set({ resolution, resolvedAt: new Date() });
  if (status === 'closed') ticket.closedAt = new Date();

  return saveWithHistory(ticket, user, {
    action: ['resolved', 'closed', 'cancelled'].includes(status) ? status : 'status_changed',
    oldValue,
    newValue: status,
    description: `Status changed from ${oldValue} to ${status}`,
  });
}

export async function reopenTicket(id, reason, user) {
  const ticket = await findAccessibleTicket(id, user);
  if (!ticket.canTransitionTo('reopened')) {
    throw new AppError('Only a resolved ticket can be reopened', 409);
  }

  const oldValue = { status: ticket.status, resolution: ticket.resolution };
  ticket.set({ status: 'reopened', resolution: undefined, resolvedAt: undefined });
  ticket.reopenedCount += 1;

  return saveWithHistory(ticket, user, {
    action: 'reopened',
    oldValue,
    newValue: { status: 'reopened' },
    description: `Reopened: ${reason}`,
  });
}
import mongoose from 'mongoose';
import Comment from '../models/Comment.js';
import AppError from '../utils/AppError.js';
import { getPagination, buildMeta } from '../utils/pagination.js';
import { findAccessibleTicket } from './ticket.service.js';
import { notify } from './notification.service.js';

export async function addComment(ticketId, { message, isInternal = false }, user) {
  const ticket = await findAccessibleTicket(ticketId, user);
  if (['closed', 'cancelled'].includes(ticket.status)) {
    throw new AppError(`You cannot comment on a ${ticket.status} ticket`, 409);
  }
  if (isInternal && user.role === 'customer') {
    throw new AppError('Customers cannot write internal notes', 403);
  }

  let comment;
  await mongoose.connection.transaction(async (session) => {
    [comment] = await Comment.create(
      [{ ticket: ticket._id, user: user._id, message, isInternal }],
      { session }
    );
    await notify({
      // Customers are not told about internal notes
      recipients: [ticket.assignedTo, isInternal ? null : ticket.createdBy],
      actor: user,
      ticket,
      type: 'comment',
      title: `Ticket ${ticket.ticketNumber}`,
      message: 'New comment added',
    }, session);
  });
  return comment;
}

export async function listComments(ticketId, query, user) {
  const ticket = await findAccessibleTicket(ticketId, user);
  const { page, limit, skip } = getPagination(query);

  // Filtered in the database, so internal notes never leave it for customers
  const filter = { ticket: ticket._id };
  if (user.role === 'customer') filter.isInternal = false;

  const [comments, total] = await Promise.all([
    Comment.find(filter).sort({ createdAt: 1 }).skip(skip).limit(limit).populate('user', 'name role'),
    Comment.countDocuments(filter),
  ]);
  return { comments, meta: buildMeta(page, limit, total) };
}
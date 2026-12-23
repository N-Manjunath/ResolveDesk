import mongoose from 'mongoose';
import Feedback from '../models/Feedback.js';
import AppError from '../utils/AppError.js';
import { findAccessibleTicket } from './ticket.service.js';
import { notify } from './notification.service.js';

export async function submitFeedback(ticketId, { rating, review }, user) {
  const ticket = await findAccessibleTicket(ticketId, user);
  if (!['resolved', 'closed'].includes(ticket.status)) {
    throw new AppError('Feedback can be given only after the ticket is resolved', 409);
  }
  if (await Feedback.exists({ ticket: ticket._id })) {
    throw new AppError('Feedback was already submitted for this ticket', 409);
  }

  let feedback;
  await mongoose.connection.transaction(async (session) => {
    [feedback] = await Feedback.create(
      [{ ticket: ticket._id, customer: user._id, employee: ticket.assignedTo, rating, review }],
      { session }
    );
    await notify({
      recipients: [ticket.assignedTo], actor: user, ticket, type: 'feedback',
      title: 'New feedback', message: `${ticket.ticketNumber} was rated ${rating}/5`,
    }, session);
  });
  return feedback;
}
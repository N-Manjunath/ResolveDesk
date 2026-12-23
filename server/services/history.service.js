import TicketHistory from '../models/TicketHistory.js';
import { getPagination, buildMeta } from '../utils/pagination.js';
import { findAccessibleTicket } from './ticket.service.js';

export async function listHistory(ticketId, query, user) {
  const ticket = await findAccessibleTicket(ticketId, user);
  const { page, limit, skip } = getPagination(query);
  const filter = { ticket: ticket._id };

  const find = TicketHistory.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit);
  // Customers get a simple timeline, without the raw old and new values
  if (user.role === 'customer') find.select('action description createdAt performedBy');

  const [history, total] = await Promise.all([
    find.populate('performedBy', 'name role'),
    TicketHistory.countDocuments(filter),
  ]);
  return { history, meta: buildMeta(page, limit, total) };
}
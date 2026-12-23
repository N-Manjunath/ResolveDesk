import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';
import { getPagination, buildMeta } from '../utils/pagination.js';

// Sends one notification to each recipient, never to the person who did the action
export async function notify({ recipients, actor, ticket, type, title, message }, session) {
  const ids = [...new Set(recipients.filter(Boolean).map(String))].filter((id) => id !== actor.id);
  if (!ids.length) return;

  await Notification.insertMany(
    ids.map((recipient) => ({ recipient, ticket: ticket._id, type, title, message })),
    { session }
  );
}

export async function listNotifications(query, user) {
  const { page, limit, skip } = getPagination(query);
  const filter = { recipient: user._id };

  const [notifications, total, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ ...filter, isRead: false }),
  ]);
  return { notifications, meta: { ...buildMeta(page, limit, total), unread } };
}

export async function markRead(id, user) {
  // recipient is in the filter, so nobody can mark another person's notification
  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipient: user._id },
    { isRead: true },
    { returnDocument: 'after' }
  );
  if (!notification) throw new AppError('Notification not found', 404);
  return notification;
}
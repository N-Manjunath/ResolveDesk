import * as service from '../services/notification.service.js';

export async function getNotifications(req, res) {
  const { notifications, meta } = await service.listNotifications(req.data, req.user);
  res.json({ success: true, message: 'Notifications', data: { notifications }, meta });
}

export async function markAsRead(req, res) {
  const notification = await service.markRead(req.data.id, req.user);
  res.json({ success: true, message: 'Marked as read', data: { notification } });
}
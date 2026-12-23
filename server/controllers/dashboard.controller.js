import { getStats } from '../services/dashboard.service.js';

export async function getDashboardStats(req, res) {
  const stats = await getStats(req.user);
  res.json({ success: true, message: 'Dashboard statistics', data: stats });
}
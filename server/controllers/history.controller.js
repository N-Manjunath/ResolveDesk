import { listHistory } from '../services/history.service.js';

export async function getHistory(req, res) {
  const { history, meta } = await listHistory(req.data.id, req.data, req.user);
  res.json({ success: true, message: 'Ticket history', data: { history }, meta });
}
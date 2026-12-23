import { submitFeedback } from '../services/feedback.service.js';

export async function addFeedback(req, res) {
  const feedback = await submitFeedback(req.data.id, req.data, req.user);
  res.status(201).json({ success: true, message: 'Feedback submitted', data: { feedback } });
}
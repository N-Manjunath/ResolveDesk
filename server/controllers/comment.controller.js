import * as service from '../services/comment.service.js';

export async function addComment(req, res) {
  const comment = await service.addComment(req.data.id, req.data, req.user);
  res.status(201).json({ success: true, message: 'Comment added', data: { comment } });
}

export async function getComments(req, res) {
  const { comments, meta } = await service.listComments(req.data.id, req.data, req.user);
  res.json({ success: true, message: 'Comments', data: { comments }, meta });
}
import * as service from '../services/user.service.js';

export async function getUsers(req, res) {
  const { users, meta } = await service.listUsers(req.data);
  res.json({ success: true, message: 'Users', data: { users }, meta });
}

export async function createUser(req, res) {
  const user = await service.createUser(req.data);
  res.status(201).json({ success: true, message: 'User created', data: { user } });
}

export async function updateUser(req, res) {
  const { id, ...changes } = req.data;
  const user = await service.updateUser(id, changes, req.user);
  res.json({ success: true, message: 'User updated', data: { user } });
}
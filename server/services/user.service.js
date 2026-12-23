import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import escapeRegex from '../utils/escapeRegex.js';
import { getPagination, buildMeta } from '../utils/pagination.js';

export async function listUsers(query) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.role) filter.role = query.role;
  if (query.search) {
    const match = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: match }, { email: match }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  return { users, meta: buildMeta(page, limit, total) };
}

export const createUser = (data) => User.create(data);

export async function updateUser(id, changes, currentUser) {
  // Prevents the admin from locking themselves out
  if (id === currentUser.id && (changes.role !== undefined || changes.isActive === false)) {
    throw new AppError('You cannot change your own role or deactivate yourself', 400);
  }
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found', 404);

  user.set(changes);
  return user.save();
}
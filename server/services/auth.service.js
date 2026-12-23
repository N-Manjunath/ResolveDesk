import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

export const signToken = (user) =>
  jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '1d' });

export async function registerCustomer({ name, email, password, phone }) {
  // Fields are picked one by one and role is fixed, so nobody can sign up as admin
  return User.create({ name, email, password, phone, role: 'customer' });
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');

  // Same message for both cases, so attackers can't find out which emails exist
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  if (!user.isActive) throw new AppError('Your account has been deactivated', 403);

  return user;
}
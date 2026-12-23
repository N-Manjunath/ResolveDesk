import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

export default async function authenticate(req, res, next) {
  const token = req.cookies?.token;
  if (!token) throw new AppError('Please log in', 401);

  // Throws if the token is forged or expired; errorHandler turns that into a 401
  const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });

  // Read the user each time, so deactivation and role changes apply immediately
  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw new AppError('Account not available', 401);

  req.user = user;
  next();
}
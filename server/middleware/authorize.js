import AppError from '../utils/AppError.js';

// Usage: authorize('admin') or authorize('employee', 'admin'). Must run after authenticate.
export default function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      throw new AppError('You do not have permission to do this', 403);
    }
    next();
  };
}
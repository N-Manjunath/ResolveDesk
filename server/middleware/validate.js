import { validationResult, matchedData } from 'express-validator';
import AppError from '../utils/AppError.js';

// Usage: validate([body('title').notEmpty(), ...])
export default function validate(rules) {
  return async (req, res, next) => {
    await Promise.all(rules.map((rule) => rule.run(req)));

    const result = validationResult(req);
    if (!result.isEmpty()) {
      const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
      throw new AppError('Validation failed', 422, errors);
    }

    // Only fields that have a rule. Controllers use this instead of req.body.
    req.data = matchedData(req);
    next();
  };
}
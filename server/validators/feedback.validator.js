import { body } from 'express-validator';
import { objectIdParam } from './common.js';

export const feedbackRules = [
  objectIdParam(),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be a whole number from 1 to 5').toInt(),
  body('review').optional().isString().trim().isLength({ max: 1000 }).withMessage('Review is too long'),
];
import { body, query } from 'express-validator';
import User from '../models/User.js';
import { registerRules } from './auth.validator.js';
import { objectIdParam, paginationRules } from './common.js';

const role = (field) => field.isIn(User.ROLES).withMessage('Invalid role');

export const listUserRules = [
  ...paginationRules,
  role(query('role').optional()),
  query('search').optional().isString().trim().isLength({ max: 100 }),
];
export const createUserRules = [...registerRules, role(body('role'))];
export const updateUserRules = [
  objectIdParam(),
  body('name').optional().isString().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('phone').optional().isString().trim().isLength({ max: 20 }).withMessage('Phone is too long'),
  role(body('role').optional()),
  body('isActive').optional().isBoolean({ strict: true }).withMessage('isActive must be true or false'),
];
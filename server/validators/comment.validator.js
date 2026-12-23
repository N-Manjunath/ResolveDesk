import { body } from 'express-validator';
import { objectIdParam, paginationRules } from './common.js';

export const addCommentRules = [
  objectIdParam(),
  body('message').isString().trim().isLength({ min: 1, max: 2000 }).withMessage('Message must be 1-2000 characters'),
  body('isInternal').optional().isBoolean({ strict: true }).withMessage('isInternal must be true or false'),
];
export const ticketListRules = [objectIdParam(), ...paginationRules];
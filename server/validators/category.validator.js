import { body } from 'express-validator';
import { objectIdParam, paginationRules } from './common.js';

const name = () =>
  body('name').isString().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters');
const description = () =>
  body('description').optional().isString().trim().isLength({ max: 500 }).withMessage('Description is too long');

export const listCategoryRules = paginationRules;
export const createCategoryRules = [name(), description()];
export const updateCategoryRules = [
  objectIdParam(),
  name().optional(),
  description(),
  body('isActive').optional().isBoolean({ strict: true }).withMessage('isActive must be true or false'),
];
export const deleteCategoryRules = [objectIdParam()];
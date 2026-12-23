import { param, query } from 'express-validator';

export const objectIdParam = (name = 'id') =>
  param(name).isMongoId().withMessage(`${name} is not a valid ID`);

export const paginationRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be 1 or more'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1-100'),
];
import { body, query } from 'express-validator';
import Ticket from '../models/Ticket.js';
import { objectIdParam, paginationRules } from './common.js';

export const SORT_OPTIONS = ['createdAt', '-createdAt', 'updatedAt', '-updatedAt', 'dueDate', '-dueDate'];

const title = () =>
  body('title').isString().trim().isLength({ min: 5, max: 150 }).withMessage('Title must be 5-150 characters');
const description = () =>
  body('description').isString().trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be 10-5000 characters');
const category = () => body('category').isMongoId().withMessage('Choose a valid category');

export const createTicketRules = [title(), description(), category()];
export const getTicketRules = [objectIdParam()];
export const updateTicketRules = [
  objectIdParam(),
  title().optional(),
  description().optional(),
  category().optional(),
  body('dueDate').optional().isISO8601().withMessage('dueDate must be a date such as 2026-12-31'),
];
export const listTicketRules = [
  ...paginationRules,
  query('status').optional().isIn(Object.keys(Ticket.TRANSITIONS)).withMessage('Invalid status'),
  query('priority').optional().isIn(Ticket.PRIORITIES).withMessage('Invalid priority'),
  query('category').optional().isMongoId().withMessage('Invalid category'),
  query('search').optional().isString().trim().isLength({ max: 100 }),
  query('sort').optional().isIn(SORT_OPTIONS).withMessage('Invalid sort'),
];

export const assignRules = [
  objectIdParam(),
  body('employeeId').isMongoId().withMessage('Choose a valid employee'),
];
export const priorityRules = [
  objectIdParam(),
  body('priority').isIn(Ticket.PRIORITIES).withMessage('Invalid priority'),
];
export const statusRules = [
  objectIdParam(),
  body('status')
    .isIn(['in_progress', 'resolved', 'closed', 'cancelled'])
    .withMessage('Status must be in_progress, resolved, closed or cancelled'),
  body('resolution')
    .if(body('status').equals('resolved'))
    .isString().trim().isLength({ min: 5, max: 5000 })
    .withMessage('Describe the resolution (5-5000 characters)'),
];
export const reopenRules = [
  objectIdParam(),
  body('reason').isString().trim().isLength({ min: 5, max: 500 }).withMessage('Give a reason (5-500 characters)'),
];
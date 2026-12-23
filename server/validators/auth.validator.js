import { body } from 'express-validator';

const email = () =>
  body('email').isString().trim().toLowerCase().isEmail().withMessage('Enter a valid email');

export const registerRules = [
  body('name').isString().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  email(),
  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    // bcrypt ignores everything after 72 bytes
    .custom((value) => Buffer.byteLength(String(value)) <= 72)
    .withMessage('Password is too long'),
  body('phone').optional().isString().trim().isLength({ max: 20 }).withMessage('Phone is too long'),
];

export const loginRules = [
  email(),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

export const profileRules = [
  body('name').isString().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('phone').optional().isString().trim().isLength({ max: 20 }).withMessage('Phone is too long'),
];
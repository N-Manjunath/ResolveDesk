import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, logout, getMe, updateMe } from '../controllers/auth.controller.js';
import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { registerRules, loginRules, profileRules } from '../validators/auth.validator.js';

const router = Router();

// Slows down password guessing
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' },
});

router.post('/register', limiter, validate(registerRules), register);
router.post('/login', limiter, validate(loginRules), login);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.patch('/me', authenticate, validate(profileRules), updateMe);

export default router;
import { Router } from 'express';
import { getNotifications, markAsRead } from '../controllers/notification.controller.js';
import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { listNotificationRules, markReadRules } from '../validators/notification.validator.js';

const router = Router();
router.use(authenticate);

router.get('/', validate(listNotificationRules), getNotifications);
router.patch('/:id/read', validate(markReadRules), markAsRead);

export default router;
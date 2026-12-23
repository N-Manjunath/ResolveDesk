import { Router } from 'express';
import * as controller from '../controllers/user.controller.js';
import authenticate from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import * as rules from '../validators/user.validator.js';

const router = Router();
router.use(authenticate, authorize('admin')); // every user route is admin only

router.get('/', validate(rules.listUserRules), controller.getUsers);
router.post('/', validate(rules.createUserRules), controller.createUser);
router.patch('/:id', validate(rules.updateUserRules), controller.updateUser);

export default router;
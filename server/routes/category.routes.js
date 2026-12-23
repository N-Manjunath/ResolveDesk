import { Router } from 'express';
import * as controller from '../controllers/category.controller.js';
import authenticate from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import * as rules from '../validators/category.validator.js';

const router = Router();
router.use(authenticate);

router.get('/', validate(rules.listCategoryRules), controller.getCategories);
router.post('/', authorize('admin'), validate(rules.createCategoryRules), controller.createCategory);
router.patch('/:id', authorize('admin'), validate(rules.updateCategoryRules), controller.updateCategory);
router.delete('/:id', authorize('admin'), validate(rules.deleteCategoryRules), controller.deleteCategory);

export default router;
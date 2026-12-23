import { Router } from 'express';
import * as controller from '../controllers/ticket.controller.js';
import authenticate from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import * as rules from '../validators/ticket.validator.js';
import { addComment, getComments } from '../controllers/comment.controller.js';
import { addFeedback } from '../controllers/feedback.controller.js';
import { feedbackRules } from '../validators/feedback.validator.js';
import { getHistory } from '../controllers/history.controller.js';
import { addCommentRules, ticketListRules } from '../validators/comment.validator.js';

const router = Router();
router.use(authenticate);

const list = validate(rules.listTicketRules);

router.post('/', authorize('customer'), validate(rules.createTicketRules), controller.createTicket);
router.get('/', authorize('admin'), list, controller.getAllTickets);

// These must stay above '/:id', or Express would read "my-tickets" as an ID
router.get('/my-tickets', authorize('customer'), list, controller.getMyTickets);
router.get('/assigned', authorize('employee'), list, controller.getAssignedTickets);

router.get('/:id', validate(rules.getTicketRules), controller.getTicket);
router.patch('/:id', authorize('customer', 'admin'), validate(rules.updateTicketRules), controller.updateTicket);

router.patch('/:id/assign', authorize('admin'), validate(rules.assignRules), controller.assignTicket);
router.patch('/:id/priority', authorize('admin'), validate(rules.priorityRules), controller.changePriority);
router.patch('/:id/status', validate(rules.statusRules), controller.changeStatus); // role checked in service
router.post('/:id/reopen', authorize('customer'), validate(rules.reopenRules), controller.reopenTicket);

router.post('/:id/comments', validate(addCommentRules), addComment);
router.get('/:id/comments', validate(ticketListRules), getComments);
router.get('/:id/history', validate(ticketListRules), getHistory);

router.post('/:id/feedback', authorize('customer'), validate(feedbackRules), addFeedback);

export default router;
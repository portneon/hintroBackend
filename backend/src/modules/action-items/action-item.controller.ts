import { Router, type Request, type Response, type NextFunction } from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import { actionItemService } from './action-item.service.js';
import {
  CreateActionItemSchema,
  UpdateStatusSchema,
  ActionItemFilterSchema,
} from '../../dto/action-item.dto.js';
import { ValidationError } from '../../errors/index.js';
import { sendSuccess } from '../../utils/response.js';

const router = Router();

// All action item routes are protected
router.use(authMiddleware);

/**
 * @swagger
 * /api/action-items:
 *   post:
 *     summary: Create a new action item manually
 *     tags: [Action Items]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [meetingId, task, assignee]
 *             properties:
 *               meetingId:
 *                 type: string
 *                 format: uuid
 *               task:
 *                 type: string
 *               assignee:
 *                 type: string
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Action item created
 *       400:
 *         description: Validation error
 */
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = CreateActionItemSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
      throw new ValidationError('Invalid action item data', errors);
    }

    const userId = (req as any).userId as string;
    const item = await actionItemService.create(parsed.data, userId);
    sendSuccess(res, item, 201);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/action-items/overdue:
 *   get:
 *     summary: Get all overdue action items
 *     tags: [Action Items]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of overdue action items
 */
router.get('/overdue', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).userId as string;
    const items = await actionItemService.findOverdue(userId);
    sendSuccess(res, { actionItems: items, count: items.length });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/action-items:
 *   get:
 *     summary: List action items with filters
 *     tags: [Action Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, IN_PROGRESS, COMPLETED]
 *       - in: query
 *         name: assignee
 *         schema:
 *           type: string
 *       - in: query
 *         name: meetingId
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Filtered and paginated action items
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const filters = ActionItemFilterSchema.parse(req.query);
    const userId = (req as any).userId as string;
    const result = await actionItemService.findAll(filters, userId);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/action-items/{id}/status:
 *   patch:
 *     summary: Update action item status
 *     tags: [Action Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, IN_PROGRESS, COMPLETED]
 *     responses:
 *       200:
 *         description: Status updated
 *       404:
 *         description: Action item not found
 */
router.patch('/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = UpdateStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.errors.map((e) => e.message);
      throw new ValidationError('Invalid status', errors);
    }

    const userId = (req as any).userId as string;
    const item = await actionItemService.updateStatus(req.params['id'] as string, parsed.data.status, userId);
    sendSuccess(res, item);
  } catch (err) {
    next(err);
  }
});

export default router;

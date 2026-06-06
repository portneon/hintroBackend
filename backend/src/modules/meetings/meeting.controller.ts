import { Router, type Request, type Response, type NextFunction } from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import { meetingService } from './meeting.service.js';
import { analysisService } from '../analysis/analysis.service.js';
import { CreateMeetingSchema, PaginationSchema } from '../../dto/meeting.dto.js';
import { ValidationError } from '../../errors/index.js';
import { sendSuccess } from '../../utils/response.js';

const router = Router();

// All meeting routes are protected
router.use(authMiddleware);

/**
 * @swagger
 * /api/meetings:
 *   post:
 *     summary: Create a new meeting with transcript
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, participants, transcript, meetingDate]
 *             properties:
 *               title:
 *                 type: string
 *               participants:
 *                 type: array
 *                 items:
 *                   type: string
 *               transcript:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     timestamp:
 *                       type: string
 *                     speaker:
 *                       type: string
 *                     text:
 *                       type: string
 *               meetingDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Meeting created successfully
 *       400:
 *         description: Validation error
 */
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = CreateMeetingSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
      throw new ValidationError('Invalid meeting data', errors);
    }

    const userId = (req as any).userId as string;
    const meeting = await meetingService.create(parsed.data, userId);
    sendSuccess(res, meeting, 201);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/meetings:
 *   get:
 *     summary: List all meetings (paginated)
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *         description: Paginated list of meetings
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pagination = PaginationSchema.parse(req.query);
    const userId = (req as any).userId as string;
    const result = await meetingService.findAll(userId, pagination);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/meetings/{id}:
 *   get:
 *     summary: Get a single meeting by ID
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Meeting details with analysis and action items
 *       404:
 *         description: Meeting not found
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).userId as string;
    const meeting = await meetingService.findById(req.params['id'] as string, userId);
    sendSuccess(res, meeting);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/meetings/{id}/analyze:
 *   post:
 *     summary: Run AI analysis on a meeting transcript
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Analysis results with citations
 *       404:
 *         description: Meeting not found
 */
router.post('/:id/analyze', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).userId as string;
    const analysis = await analysisService.analyze(req.params['id'] as string, userId);
    sendSuccess(res, analysis);
  } catch (err) {
    next(err);
  }
});

export default router;

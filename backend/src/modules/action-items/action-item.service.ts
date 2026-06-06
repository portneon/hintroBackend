import prisma from '../../config/database.js';
import { NotFoundError } from '../../errors/index.js';
import { logger } from '../../utils/logger.js';
import type { CreateActionItemInput, ActionItemFilterInput } from '../../dto/action-item.dto.js';
import type { ActionItemStatus } from '@prisma/client';

export class ActionItemService {
  /**
   * Create a new action item manually.
   */
  async create(input: CreateActionItemInput, userId: string) {
    // Verify the meeting exists and belongs to the user
    const meeting = await prisma.meeting.findUnique({
      where: { id: input.meetingId },
    });

    if (!meeting || meeting.userId !== userId) {
      throw new NotFoundError('Meeting not found');
    }

    const actionItem = await prisma.actionItem.create({
      data: {
        meetingId: input.meetingId,
        task: input.task,
        assignee: input.assignee,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
      },
    });

    logger.info(`Action item created: ${actionItem.id}`, { meetingId: input.meetingId });
    return actionItem;
  }

  /**
   * Update the status of an action item.
   */
  async updateStatus(id: string, status: ActionItemStatus, userId: string) {
    // Find and verify ownership
    const actionItem = await prisma.actionItem.findUnique({
      where: { id },
      include: { meeting: { select: { userId: true } } },
    });

    if (!actionItem || actionItem.meeting.userId !== userId) {
      throw new NotFoundError('Action item not found');
    }

    const updated = await prisma.actionItem.update({
      where: { id },
      data: { status },
    });

    logger.info(`Action item ${id} status updated to ${status}`);
    return updated;
  }

  /**
   * List action items with optional filters.
   */
  async findAll(filters: ActionItemFilterInput, userId: string) {
    const { page, limit, status, assignee, meetingId } = filters;
    const skip = (page - 1) * limit;

    const where: any = {
      meeting: { userId },
    };

    if (status) where.status = status;
    if (assignee) where.assignee = { contains: assignee };
    if (meetingId) where.meetingId = meetingId;

    const [items, total] = await Promise.all([
      prisma.actionItem.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          meeting: { select: { id: true, title: true } },
        },
      }),
      prisma.actionItem.count({ where }),
    ]);

    return {
      actionItems: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Find all overdue action items.
   * OVERDUE = status != COMPLETED AND dueDate < NOW()
   * This is computed at query time, never stored.
   */
  async findOverdue(userId?: string) {
    const where: any = {
      status: { not: 'COMPLETED' },
      dueDate: {
        lt: new Date(),
        not: null,
      },
    };

    // If userId is provided, scope to that user's meetings
    if (userId) {
      where.meeting = { userId };
    }

    const items = await prisma.actionItem.findMany({
      where,
      orderBy: { dueDate: 'asc' },
      include: {
        meeting: { select: { id: true, title: true, userId: true } },
      },
    });

    return items;
  }
}

export const actionItemService = new ActionItemService();

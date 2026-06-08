import prisma from '../../config/database.js';
import { NotFoundError } from '../../errors/index.js';
import { logger } from '../../utils/logger.js';
import type { CreateMeetingInput, PaginationInput } from '../../dto/meeting.dto.js';

export class MeetingService {
  /**
   * Create a new meeting with transcript.
   */
  async create(input: CreateMeetingInput, userId: string) {
    const meeting = await prisma.meeting.create({
      data: {
        userId,
        title: input.title,
        participants: input.participants,
        transcript: input.transcript,
        meetingDate: new Date(input.meetingDate),
      },
    });

    logger.info(`Meeting created: ${meeting.id}`, { userId });
    return meeting;
  }

  /**
   * Find a single meeting by ID.
   * Ensures the meeting belongs to the requesting user.
   */
  async findById(id: string, userId: string) {
    const meeting = await prisma.meeting.findUnique({
      where: { id },
      include: {
        analysis: {
          include: {
            citations: true,
          },
        },
        actionItems: {
          include: {
            reminders: {
              orderBy: { sentAt: 'desc' },
            },
          },
        },
      },
    });

    if (!meeting || meeting.userId !== userId) {
      throw new NotFoundError('Meeting not found');
    }

    return meeting;
  }

  /**
   * List all meetings for a user with pagination.
   */
  async findAll(userId: string, pagination: PaginationInput) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [meetings, total] = await Promise.all([
      prisma.meeting.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          analysis: { select: { id: true, createdAt: true } },
          _count: { select: { actionItems: true } },
        },
      }),
      prisma.meeting.count({ where: { userId } }),
    ]);

    return {
      meetings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export const meetingService = new MeetingService();

import { z } from 'zod';

export const CreateActionItemSchema = z.object({
  meetingId: z.string().uuid('Invalid meeting ID'),
  task: z.string().min(1, 'Task description is required'),
  assignee: z.string().min(1, 'Assignee is required'),
  dueDate: z.string().datetime('Invalid date format — use ISO 8601').optional(),
});

export const UpdateStatusSchema = z.object({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED'], {
    errorMap: () => ({ message: 'Status must be PENDING, IN_PROGRESS, or COMPLETED' }),
  }),
});

export const ActionItemFilterSchema = z.object({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).optional(),
  assignee: z.string().optional(),
  meetingId: z.string().uuid().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export type CreateActionItemInput = z.infer<typeof CreateActionItemSchema>;
export type UpdateStatusInput = z.infer<typeof UpdateStatusSchema>;
export type ActionItemFilterInput = z.infer<typeof ActionItemFilterSchema>;

import { z } from 'zod';

const TranscriptLineSchema = z.object({
  timestamp: z.string(),
  speaker: z.string(),
  text: z.string(),
});

export const CreateMeetingSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  participants: z.array(z.string()).min(1, 'At least one participant is required'),
  transcript: z.array(TranscriptLineSchema).min(1, 'Transcript must have at least one line'),
  meetingDate: z.string().datetime('Invalid date format — use ISO 8601'),
});

export const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export type CreateMeetingInput = z.infer<typeof CreateMeetingSchema>;
export type PaginationInput = z.infer<typeof PaginationSchema>;

export interface TranscriptLine {
  timestamp: string;
  speaker: string;
  text: string;
}

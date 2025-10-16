import { z } from 'zod';

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export const RenewalStatusSchema = z.enum([
  'planned',
  'advisory_sent',
  'evaluation',
  'renewing',
  'lost',
  'deferred',
]);

export type RenewalStatus = z.infer<typeof RenewalStatusSchema>;

export const TaskTypeSchema = z.enum([
  'email',
  'call',
  'prep',
  'quote',
  'meeting',
  'followup',
]);

export type TaskType = z.infer<typeof TaskTypeSchema>;

export const HealthScoreSchema = z.object({
  score: z.number().min(0).max(100),
  reasons: z.array(z.string()),
});

export type HealthScore = z.infer<typeof HealthScoreSchema>;

export interface PaginatedResult<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}

export const DateRangeSchema = z.object({
  start: z.coerce.date(),
  end: z.coerce.date(),
});

export type DateRange = z.infer<typeof DateRangeSchema>;

export const AdvisoryWindowSchema = z.object({
  targetDate: z.coerce.date(),
  windows: z.array(z.object({
    label: z.string(),
    occursAt: z.coerce.date(),
  })),
});

export type AdvisoryWindow = z.infer<typeof AdvisoryWindowSchema>;

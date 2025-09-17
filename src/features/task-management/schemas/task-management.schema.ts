import { z } from 'zod';

// Helper to convert empty strings to null
const emptyStringToNull = z.literal('').transform(() => null);

// User schema for virtual assistants
export const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  avatar: z.string().url().nullable().optional(),
  role: z.string(),
});

export const taskSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional().nullable(),
  status: z.enum(['todo', 'in_progress', 'completed', 'cancelled']).default('todo'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  dueDate: z.union([z.coerce.date(), emptyStringToNull]).optional().nullable(),
  notes: z.string().optional().nullable(),
  assignedTo: z.union([z.string().uuid(), emptyStringToNull]).optional().nullable(),
  relatedJobId: z.union([z.string().uuid(), emptyStringToNull]).optional().nullable(),
  relatedClientId: z.union([z.string().uuid(), emptyStringToNull]).optional().nullable(),
  // Add assigned user object for display
  assignedUser: userSchema.optional().nullable(),
});

export const taskQuerySchema = z.object({
  status: z.enum(['todo', 'in_progress', 'completed', 'cancelled']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  assignedTo: z.string().uuid().optional(),
  relatedJobId: z.string().uuid().optional(),
  relatedClientId: z.string().uuid().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().default(10),
});

export type Task = z.infer<typeof taskSchema>;
export type TaskQuery = z.infer<typeof taskQuerySchema>;
export type User = z.infer<typeof userSchema>;
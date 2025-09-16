// import { z } from 'zod';

// // Helper to convert empty strings to null
// const emptyStringToNull = z.literal('').transform(() => null);

// export const taskSchema = z.object({
//   id: z.string().optional(),
//   title: z.string().min(1, 'Title is required'),
//   description: z.string().optional().nullable(),
//   status: z.enum(['todo', 'in_progress', 'completed', 'cancelled']).default('todo'),
//   priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
//   dueDate: z.coerce.date().optional().nullable(),
//   notes: z.string().optional().nullable(),
//   assignedTo: z.string().uuid().optional().nullable(),
//   relatedJobId: z.string().uuid().optional().nullable(),
//   relatedClientId: z.string().uuid().optional().nullable(),
// });

// export const taskQuerySchema = z.object({
//   status: z.enum(['todo', 'in_progress', 'completed', 'cancelled']).optional(),
//   priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
//   assignedTo: z.string().uuid().optional(),
//   relatedJobId: z.string().uuid().optional(),
//   relatedClientId: z.string().uuid().optional(),
//   page: z.coerce.number().int().positive().default(1),
//   limit: z.coerce.number().int().positive().default(10),
// });

// export type Task = z.infer<typeof taskSchema>;
// export type TaskQuery = z.infer<typeof taskQuerySchema>;




// schemas/task-management.schema.ts
import { z } from 'zod';

// Helper to convert empty strings to null
const emptyStringToNull = z.literal('').transform(() => null);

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
import z from 'zod'

export const PaginationSchema = z.object({
    page: z.coerce.number().min(1).optional(),
    perPage: z.coerce.number().min(1).max(1000).optional()
})

export const CursorPaginationSchema = z.object({
    cursor: z.base64().optional()
})

export type Pagination = z.infer<typeof PaginationSchema>
export type CursorPagination = z.infer<typeof CursorPaginationSchema>

export const PaginationResponse = z.object({
    total: z.coerce.number().min(0),
    per_page: z.coerce.number().min(1),
    current_page: z.coerce.number().min(1),
    last_page: z.coerce.number().min(1),
    data: z.array(z.object())
})

export interface PaginationResponse<T = Record<string, unknown>>
    extends Omit<z.infer<typeof PaginationResponse>, 'data'> {
    data: T[]
}

import { clsx, type ClassValue } from 'clsx'
import { FieldError, FieldErrors, FieldValues } from 'react-hook-form'
import { twMerge } from 'tailwind-merge'
import { ZodError, ZodType } from 'zod'

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function wait(duration: number) {
    if (duration < 0) {
        throw new Error('Duration cannot be negative')
    }

    return new Promise((resolve) => {
        setTimeout(resolve, duration)
    })
}

export const zodToHookFormErrors = (zodError: ZodError): FieldErrors => {
    const errors: FieldErrors = {}

    for (const issue of zodError.issues) {
        const path = issue.path.join('.') || 'root'
        errors[path] = {
            type: issue.code,
            message: issue.message
        } as FieldError
    }

    return errors
}

export const zodResolver = (schema: ZodType) => {
    return async (
        values: FieldValues
    ): Promise<{
        values: FieldValues
        errors: FieldErrors
    }> => {
        try {
            const result = await schema.safeParseAsync(values)

            if (result.success) {
                return {
                    values: result.data as FieldValues,
                    errors: {}
                }
            } else {
                return {
                    values: {},
                    errors: zodToHookFormErrors(result.error)
                }
            }
        } catch (error) {
            console.error('Resolver error: ', error)
            return {
                values: {},
                errors: {
                    root: {
                        type: 'unknown',
                        message: 'An unknown error occurred during validation'
                    } as FieldError
                }
            }
        }
    }
}

export const initials = (name: string, limit = 2) => {
    return name
        .split(' ')
        .map((n) => n[0])
        .slice(0, limit)
        .join('')
        .toUpperCase()
}

export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'

    const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
    const k = 1024
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    const size = bytes / Math.pow(k, i)

    return `${size.toFixed(2)} ${units[i]}`
}

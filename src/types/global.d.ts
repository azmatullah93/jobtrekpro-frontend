import { QueryKey } from '@tanstack/react-query'

declare global {
  interface ImportMetaEnv {
    readonly VITE_APP_NAME?: string
    readonly VITE_API_URL?: string
  }
}

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      invalidateQueries?: QueryKey | ((data: unknown, error: Error | null) => QueryKey)
      successMessage?: string | ((data: unknown) => string)
      errorMessage?: string | ((error: Error) => string)
    }
  }
}

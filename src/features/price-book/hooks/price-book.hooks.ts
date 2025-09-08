import axios from '@/lib/axios'
import { PaginationResponse } from '@/lib/schemas'
import { wait } from '@/lib/utils'
import { ApiResponse } from '@/types/common'
import { useMutation, useQuery } from '@tanstack/react-query'
import { UploadModel } from '../../upload'
import { PriceBook, PriceBookModel } from '../schemas/price-book.schema'

export function usePriceBooks(params: Record<string, string | number> = {}) {
  return useQuery<PaginationResponse<PriceBookModel>>({
    queryKey: ['price-books', JSON.stringify(params)],
    queryFn: async () => {
      await wait(1000)
      const { data } = await axios.get<PaginationResponse<PriceBookModel>>('/price-book', { params })
      return data
    }
  })
}

export function usePriceBook(id: PriceBookModel['id'] | null) {
  return useQuery<ApiResponse<PriceBookModel>>({
    enabled: !!id,
    queryKey: ['price-book', id],
    queryFn: async () => {
      const { data } = await axios.get<ApiResponse<PriceBookModel>>(`/price-book/${id}`)
      return data
    }
  })
}

export function useCreatePriceBook() {
  return useMutation<ApiResponse<PriceBookModel>, Error, PriceBook>({
    mutationFn: async (priceBook: PriceBook) => {
      const { data } = await axios.post<ApiResponse<PriceBookModel>>('/price-book', priceBook)
      return data
    },
    meta: {
      invalidateQueries: ['price-books'],
      successMessage: 'Price book added',
      errorMessage: 'Could not add new price book'
    }
  })
}

export function useUpdatePriceBook() {
  return useMutation<ApiResponse<PriceBookModel>, Error, PriceBook & { id: PriceBookModel['id'] }>({
    mutationFn: async ({ id, ...priceBook }) => {
      const { data } = await axios.put<ApiResponse<PriceBookModel>>(`/price-book/${id}`, priceBook)
      return data
    },
    meta: {
      invalidateQueries: ['price-books'],
      successMessage: 'Price book updated',
      errorMessage: 'Could not update price book'
    }
  })
}

export function useDeletePriceBook() {
  return useMutation<ApiResponse<void>, Error, PriceBookModel['id']>({
    mutationFn: async (id) => {
      const { data } = await axios.delete<ApiResponse<void>>(`/price-book/${id}`)

      return data
    },
    meta: {
      invalidateQueries: ['price-books'],
      successMessage: 'Price book deleted',
      errorMessage: 'Could not delete price book'
    }
  })
}

export function useImportPriceBook() {
  return useMutation<ApiResponse<void>, Error, { file: UploadModel['id'] }>({
    mutationFn: async (csv) => {
      const { data } = await axios.post<ApiResponse<void>>('/price-book/import', csv)
      return data
    },
    meta: {
      invalidateQueries: ['price-books'],
      successMessage: 'Price book imported',
      errorMessage: 'Could not import price book'
    }
  })
}

import axios from '@/lib/axios'
import { ApiResponse } from '@/types/common'
import { useMutation, useQuery } from '@tanstack/react-query'
import { PriceBookItem, PriceBookItemModel } from '../schemas/price-book-item.schema'
import { PriceBookModel } from '../schemas/price-book.schema'

export function usePriceBookItems(priceBookId: PriceBookModel['id'], params: Record<string, string | number> = {}) {
  return useQuery<ApiResponse<PriceBookItemModel[]>>({
    enabled: !!priceBookId,
    queryKey: ['price-book-items', priceBookId],
    queryFn: async () => {
      const { data } = await axios.get(`/price-book/${priceBookId}/items`, { params })
      return data
    }
  })
}

export function usePriceBookItem(priceBookId: PriceBookModel['id'], itemId: PriceBookItemModel['id']) {
  return useQuery<ApiResponse<PriceBookItemModel>>({
    enabled: !!priceBookId && !!itemId,
    queryKey: ['price-book-item', priceBookId, itemId],
    queryFn: async () => {
      const { data } = await axios.get(`/price-book/${priceBookId}/items/${itemId}`)
      return data
    }
  })
}

export function useCreatePriceBookItem(priceBookId: PriceBookModel['id']) {
  return useMutation<ApiResponse<PriceBookItemModel>, Error, PriceBookItem>({
    mutationFn: async (priceBook) => {
      const { data } = await axios.post<ApiResponse<PriceBookItemModel>>(`/price-book/${priceBookId}/items`, priceBook)

      return data
    },
    meta: {
      invalidateQueries: ['price-book-items', priceBookId],
      successMessage: 'Price book item created',
      errorMessage: 'Could not create price book item'
    }
  })
}

export function useUpdatePriceBookItem(priceBookId: PriceBookModel['id']) {
  return useMutation<ApiResponse<PriceBookItemModel>, Error, PriceBookItem & { id: PriceBookItemModel['id'] }>({
    mutationFn: async ({ id, ...priceBookItem }) => {
      const { data } = await axios.put<ApiResponse<PriceBookItemModel>>(
        `/price-book/${priceBookId}/items/${id}`,
        priceBookItem
      )

      return data
    },
    meta: {
      invalidateQueries: ['price-book-items', priceBookId],
      successMessage: 'Price book item updated',
      errorMessage: 'Could not update price book item'
    }
  })
}

export function useDeletePriceBookItem(priceBookId: PriceBookModel['id']) {
  return useMutation<ApiResponse<void>, Error, PriceBookItemModel['id']>({
    mutationFn: async (id) => {
      const { data } = await axios.delete<ApiResponse<void>>(`/price-book/${priceBookId}/items/${id}`)

      return data
    },
    meta: {
      invalidateQueries: ['price-book-items', priceBookId],
      successMessage: 'Price book item deleted',
      errorMessage: 'Could not delete price book item'
    }
  })
}

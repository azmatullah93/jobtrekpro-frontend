import axios from '@/lib/axios'
import { wait } from '@/lib/utils'
import { ApiResponse } from '@/types/common'
import { useMutation, useQuery } from '@tanstack/react-query'
import { PriceBook, PriceBookItem, PriceBookItemModel, PriceBookModel } from './schema'

export function usePriceBooks() {
  return useQuery<ApiResponse<PriceBookModel[]>>({
    queryKey: ['price-books'],
    queryFn: async () => {
      await wait(1000)
      const { data } = await axios.get('/price-book')
      return data
    }
  })
}

export function useCreatePriceBook() {
  return useMutation({
    mutationFn: async (data: PriceBook) => {
      await axios.post('/price-book', data)
    },
    meta: {
      invalidateQueries: ['price-books'],
      successMessage: 'Price book added',
      errorMessage: 'Could not add new price book'
    }
  })
}

export function useUpdatePriceBook(id: PriceBookModel['id']) {
  return useMutation({
    mutationFn: async (data: PriceBook) => {
      await axios.put(`/price-book/${id}`, data)
    },
    meta: {
      invalidateQueries: ['price-books', `price-book-${id}`],
      successMessage: 'Price book updated',
      errorMessage: 'Could not update price book'
    }
  })
}

export function usePriceBookItems(id: PriceBookModel['id']) {
  return useQuery<ApiResponse<PriceBookItemModel[]>>({
    queryKey: ['price-book-items', id],
    queryFn: async () => {
      const { data } = await axios.get(`/price-book/${id}/items`)
      return data
    }
  })
}

export function useCreatePriceBookItem(id: PriceBookModel['id']) {
  return useMutation({
    mutationFn: async (data: PriceBookItem) => {
      await axios.post(`/price-book/${id}/items`, data)
      return data
    },
    meta: {
      invalidateQueries: ['price-book-items', id],
      successMessage: 'Price book item created',
      errorMessage: 'Could not create price book item'
    }
  })
}

export function useUpdatePriceBookItem(id: PriceBookModel['id'], itemId: PriceBookItemModel['id']) {
  return useMutation({
    mutationFn: async (data: PriceBookItem) => {
      await axios.put(`/price-book/${id}/items/${itemId}`, data)
    },
    meta: {
      invalidateQueries: ['price-book-items', id, `price-book-item-${itemId}`],
      successMessage: 'Price book item updated',
      errorMessage: 'Could not update price book item'
    }
  })
}

export function useDeletePriceBookItem(id: PriceBookModel['id'], itemId: PriceBookItemModel['id']) {
  return useMutation({
    mutationFn: async () => {
      await axios.delete(`/price-book/${id}/items/${itemId}`)
    },
    meta: {
      invalidateQueries: ['price-book-items', id, `price-book-item-${itemId}`],
      successMessage: 'Price book item deleted',
      errorMessage: 'Could not delete price book item'
    }
  })
}

export function useImportPriceBook() {
  return useMutation({
    mutationFn: async (data: { file: string }) => {
      await axios.post('/price-book/import', data)
    },
    meta: {
      invalidateQueries: ['price-books'],
      successMessage: 'Price book imported',
      errorMessage: 'Could not import price book'
    }
  })
}

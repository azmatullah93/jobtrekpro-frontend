import { PriceBookModel } from '../schemas'

export const OPEN_CREATE_PRICE_BOOK_MODAL = 'OPEN_CREATE_PRICE_BOOK_MODAL'

export const OPEN_UPDATE_PRICE_BOOK_MODAL = 'OPEN_UPDATE_PRICE_BOOK_MODAL'

export interface UpdatePriceBookModelPayload {
  id: PriceBookModel['id']
}

export const OPEN_DELETE_PRICE_BOOK_MODAL = 'OPEN_DELETE_PRICE_BOOK_MODAL'

export interface DeletePriceBookModelPayload {
  id: PriceBookModel['id']
}

export const OPEN_IMPORT_PRICE_BOOK_MODAL = 'OPEN_IMPORT_PRICE_BOOK_MODAL'
export const PRICE_BOOKS_IMPORTING = 'PRICE_BOOKS_IMPORTING'
export const PRICE_BOOKS_IMPORTED = 'PRICE_BOOKS_IMPORTED'

export const OPEN_MANAGE_PRICE_BOOK_MODAL = 'OPEN_MANAGE_PRICE_BOOK_MODAL'

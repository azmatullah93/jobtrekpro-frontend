import { PriceBookItemModel } from '../schemas'

export const OPEN_CREATE_PRICE_BOOK_ITEM_MODAL = 'OPEN_CREATE_PRICE_BOOK_ITEM_MODAL'

export const OPEN_UPDATE_PRICE_BOOK_ITEM_MODAL = 'OPEN_UPDATE_PRICE_BOOK_ITEM_MODAL'

export interface UpdatePriceBookItemModelPayload {
  id: PriceBookItemModel['id']
}

export const OPEN_DELETE_PRICE_BOOK_ITEM_MODAL = 'OPEN_DELETE_PRICE_BOOK_ITEM_MODAL'

export interface DeletePriceBookItemModelPayload {
  id: PriceBookItemModel['id']
}

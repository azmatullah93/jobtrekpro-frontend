import { Fragment } from 'react'
import { PriceBookModel } from '../../schemas'
import CreatePriceBookItemModal from './price-book-items/create-price-book-item-modal'
import DeletePriceBookItemModal from './price-book-items/delete-price-book-item-modal'
import UpdatePriceBookItemModal from './price-book-items/update-price-book-item-modal'

interface Props {
  priceBookId: PriceBookModel['id']
}

export default function PriceBookItemModals({ priceBookId }: Props) {
  return (
    <Fragment>
      <CreatePriceBookItemModal priceBookId={priceBookId} />
      <UpdatePriceBookItemModal priceBookId={priceBookId} />
      <DeletePriceBookItemModal priceBookId={priceBookId} />
    </Fragment>
  )
}

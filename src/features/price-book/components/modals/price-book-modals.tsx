import { Fragment } from 'react'
import CreatePriceBookModal from './price-book/create-price-book-modal'
import DeletePriceBookModal from './price-book/delete-price-book-modal'
import ImportPriceBookModal from './price-book/import-price-book-modal'
import ManagePriceBooksModal from './price-book/manage-price-books-modal'
import UpdatePriceBookModal from './price-book/update-price-book-modal'

export default function PriceBookModals() {
  return (
    <Fragment>
      <CreatePriceBookModal />
      <UpdatePriceBookModal />
      <DeletePriceBookModal />
      <ImportPriceBookModal />
      <ManagePriceBooksModal />
    </Fragment>
  )
}

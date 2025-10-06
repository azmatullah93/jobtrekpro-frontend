import { Fragment } from 'react'
import CreateJobModal from './job/create-job-modal'
import CreateEstimateModal from './estimate/create-estimate-modal'

export default function JobModals() {
  return (
    <Fragment>
      <CreateJobModal />
      <CreateEstimateModal />
    </Fragment>
  )
}

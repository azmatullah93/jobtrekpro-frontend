import { Button } from '@/components/ui/button'

interface InvoiceSummaryStepProps {
  onPrev: () => void
  onSubmit: () => void
  isStepValid?: boolean
  validationMessage?: string
}

export default function InvoiceSummaryStep({ onPrev, onSubmit, isStepValid = true, validationMessage = '' }: InvoiceSummaryStepProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Invoice Summary</h2>
        <p className="text-gray-600">Review and finalize the job details</p>
      </div>

      <div className="space-y-4">
        <div className="bg-gray-50 p-8 rounded-lg text-center">
          <p className="text-gray-500">Invoice summary will be implemented here</p>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Previous
        </Button>
        <Button 
          onClick={onSubmit}
          disabled={!isStepValid}
        >
          Create Job
          {!isStepValid && <span className="ml-2 text-xs">({validationMessage})</span>}
        </Button>
      </div>
    </div>
  )
}

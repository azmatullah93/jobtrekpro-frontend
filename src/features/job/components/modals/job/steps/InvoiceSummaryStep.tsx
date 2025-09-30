import { Button } from '@/components/ui/button'

interface InvoiceSummaryStepProps {
  onPrev: () => void
  onSubmit: () => void
  isStepValid?: boolean
  validationMessage?: string
  isLoading?: boolean
}

export default function InvoiceSummaryStep({ onPrev, onSubmit, isStepValid = true, validationMessage = '', isLoading = false }: InvoiceSummaryStepProps) {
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
        <Button variant="outline" onClick={onPrev} disabled={isLoading}>
          Previous
        </Button>
        <Button 
          onClick={onSubmit}
          disabled={!isStepValid || isLoading}
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Creating Job...
            </>
          ) : (
            'Create Job'
          )}
          {!isStepValid && !isLoading && <span className="ml-2 text-xs">({validationMessage})</span>}
        </Button>
      </div>
    </div>
  )
}

import { Button } from '@/components/ui/button'

interface ContractorAssignmentStepProps {
  onNext: () => void
  onPrev: () => void
}

export default function ContractorAssignmentStep({ onNext, onPrev }: ContractorAssignmentStepProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Assign Contractors</h2>
        <p className="text-gray-600">Select contractors and set priority order for this job</p>
      </div>

      <div className="space-y-4">
        <div className="bg-gray-50 p-8 rounded-lg text-center">
          <p className="text-gray-500">Contractor assignment form will be implemented here</p>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Previous
        </Button>
        <Button onClick={onNext}>
          Next: Invoice Summary
        </Button>
      </div>
    </div>
  )
}

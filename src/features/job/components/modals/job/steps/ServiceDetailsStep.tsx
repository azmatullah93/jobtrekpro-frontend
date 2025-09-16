import { Button } from '@/components/ui/button'

interface ServiceDetailsStepProps {
  onNext: () => void
  onPrev: () => void
}

export default function ServiceDetailsStep({ onNext, onPrev }: ServiceDetailsStepProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Service Details</h2>
        <p className="text-gray-600">Configure the service details for this job</p>
      </div>

      <div className="space-y-4">
        <div className="bg-gray-50 p-8 rounded-lg text-center">
          <p className="text-gray-500">Service details form will be implemented here</p>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Previous
        </Button>
        <Button onClick={onNext}>
          Next: Assign Contractors
        </Button>
      </div>
    </div>
  )
}

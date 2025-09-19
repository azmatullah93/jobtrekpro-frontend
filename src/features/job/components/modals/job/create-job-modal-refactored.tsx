import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useEvent } from '@/hooks'
import { OPEN_CREATE_JOB_MODAL } from '@/features/job/events/job.events'
import api from '@/lib/axios'
import { X } from 'lucide-react'

// Step Components
import ClientSelectionStep from './steps/ClientSelectionStep'
import TagsPreferencesStep from './steps/TagsPreferencesStep'
import ServiceDetailsStep from './steps/ServiceDetailsStep'
import ContractorAssignmentStep from './steps/ContractorAssignmentStep'
import InvoiceSummaryStep from './steps/InvoiceSummaryStep'

const steps = [
  'Select Client',
  'Tags & Preferences',
  'Service Details',
  'Assign Contractors (Priority List)',
  'Invoice Summary'
]

export default function CreateJobModal() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const { on } = useEvent()

  // Clients state
  const [clients, setClients] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [isLoadingClients, setIsLoadingClients] = useState(false)
  const [addClientOpen, setAddClientOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<any>(null)

  // Tags state
  const [selectedTags, setSelectedTags] = useState<Array<{name: string, color: string}>>([])
  const [customTags, setCustomTags] = useState<Array<{name: string, color: string}>>([])
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('#0051FE')
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showTagSuggestions, setShowTagSuggestions] = useState(false)
  
  // Advanced color picker state
  const [hue, setHue] = useState(220)
  const [saturation, setSaturation] = useState(100)
  const [lightness, setLightness] = useState(50)
  const [opacity, setOpacity] = useState(100)

  // Load clients on mount
  useEffect(() => {
    const loadClients = async () => {
      setIsLoadingClients(true)
      try {
        const response = await api.get('/clients')
        setClients(response.data.data || [])
      } catch (error) {
        console.error('Failed to load clients:', error)
      } finally {
        setIsLoadingClients(false)
      }
    }

    if (open) {
      loadClients()
    }
  }, [open])

  // Event listener for opening modal
  useEffect(() => {
    return on(OPEN_CREATE_JOB_MODAL, () => {
      setOpen(true)
    })
  }, [on])

  // Update color when HSL values change
  useEffect(() => {
    const hexColor = `#${Math.round(hue / 360 * 255).toString(16).padStart(2, '0')}${Math.round(saturation / 100 * 255).toString(16).padStart(2, '0')}${Math.round(lightness / 100 * 255).toString(16).padStart(2, '0')}`
    setNewTagColor(hexColor)
  }, [hue, saturation, lightness])

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1))
  const prev = () => setStep((s) => Math.max(s - 1, 0))

  const handleSubmit = () => {
    // Handle job creation
    console.log('Creating job with:', {
      client: selectedClient,
      tags: selectedTags,
      // Add other form data here
    })
    setOpen(false)
    setStep(0)
    // Reset form state
    setSelectedClient(null)
    setSelectedTags([])
  }

  const close = () => {
    setOpen(false)
    setStep(0)
    setSelectedClient(null)
    setSelectedTags([])
    setSearch('')
  }

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <ClientSelectionStep
            clients={clients}
            search={search}
            setSearch={setSearch}
            isLoadingClients={isLoadingClients}
            addClientOpen={addClientOpen}
            setAddClientOpen={setAddClientOpen}
            selectedClient={selectedClient}
            setSelectedClient={setSelectedClient}
            onNext={next}
          />
        )
      case 1:
        return (
          <TagsPreferencesStep
            selectedTags={selectedTags}
            setSelectedTags={setSelectedTags}
            customTags={customTags}
            setCustomTags={setCustomTags}
            newTagName={newTagName}
            setNewTagName={setNewTagName}
            newTagColor={newTagColor}
            setNewTagColor={setNewTagColor}
            showColorPicker={showColorPicker}
            setShowColorPicker={setShowColorPicker}
            showTagSuggestions={showTagSuggestions}
            setShowTagSuggestions={setShowTagSuggestions}
            hue={hue}
            setHue={setHue}
            saturation={saturation}
            setSaturation={setSaturation}
            lightness={lightness}
            setLightness={setLightness}
            opacity={opacity}
            setOpacity={setOpacity}
            onNext={next}
            onPrev={prev}
          />
        )
      case 2:
        return <ServiceDetailsStep onNext={next} onPrev={prev} />
      case 3:
        return <ContractorAssignmentStep onNext={next} onPrev={prev} />
      case 4:
        return <InvoiceSummaryStep onPrev={prev} onSubmit={handleSubmit} />
      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={(opened) => (opened ? setOpen(true) : close())}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto custom-scrollbar" closeButton={false}>
        <DialogHeader className="flex flex-row justify-between items-center mb-4">
          <DialogTitle className="text-3xl font-bold">Create New Job</DialogTitle>
          <Button type="button" size="icon" onClick={close} className="p-0 rounded-full size-10">
            <X className="!size-6" />
          </Button>
        </DialogHeader>

        {/* Progress Indicator */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Step {step + 1} of {steps.length}
            </span>
            <span className="text-sm text-gray-500">
              {Math.round(((step + 1) / steps.length) * 100)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((step + 1) / steps.length) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            {steps.map((stepName, index) => (
              <div
                key={index}
                className={`text-xs text-center ${
                  index <= step ? 'text-blue-600 font-medium' : 'text-gray-400'
                }`}
                style={{ width: `${100 / steps.length}%` }}
              >
                {stepName}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="min-h-[400px]">
          {renderStep()}
        </div>
      </DialogContent>
    </Dialog>
  )
}

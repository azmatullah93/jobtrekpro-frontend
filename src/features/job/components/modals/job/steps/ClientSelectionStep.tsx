import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import AddClientModal from '@/components/clients/AddClientModal'
import { Plus } from 'lucide-react'

interface ClientSelectionStepProps {
  clients: any[]
  search: string
  setSearch: (search: string) => void
  isLoadingClients: boolean
  addClientOpen: boolean
  setAddClientOpen: (open: boolean) => void
  selectedClient: any
  setSelectedClient: (client: any) => void
  onNext: () => void
}

export default function ClientSelectionStep({
  clients,
  search,
  setSearch,
  isLoadingClients,
  addClientOpen,
  setAddClientOpen,
  selectedClient,
  setSelectedClient,
  onNext
}: ClientSelectionStepProps) {
  const filteredClients = clients.filter(client =>
    client.name?.toLowerCase().includes(search.toLowerCase()) ||
    client.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Client</h2>
        <p className="text-gray-600">Choose the client for this job</p>
      </div>

      <div className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setAddClientOpen(true)}
            className="px-4"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Client
          </Button>
        </div>

        {isLoadingClients ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">Loading clients...</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {filteredClients.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {search ? 'No clients found matching your search.' : 'No clients available.'}
              </div>
            ) : (
              filteredClients.map((client) => (
                <div
                  key={client.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedClient?.id === client.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedClient(client)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">{client.name}</h3>
                      <p className="text-sm text-gray-500">{client.email}</p>
                    </div>
                    {selectedClient?.id === client.id && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          onClick={onNext}
          disabled={!selectedClient}
          className="px-8"
        >
          Next: Tags & Preferences
        </Button>
      </div>

      <AddClientModal
        open={addClientOpen}
        onOpenChange={setAddClientOpen}
        onClientAdded={(newClient) => {
          setSelectedClient(newClient)
          setAddClientOpen(false)
        }}
      />
    </div>
  )
}

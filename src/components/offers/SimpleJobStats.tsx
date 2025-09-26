import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { User, Mail, Clock } from 'lucide-react'

interface ContractorCount {
  contractor: {
    id: string
    email: string
    firstName: string | null
    lastName: string | null
  }
  count: number
  status: string
}

interface SimpleJobStatsProps {
  jobTitle: string
  contractorCounts: ContractorCount[]
  activeRequests: number
  noActiveRequests: boolean
}

export const SimpleJobStats: React.FC<SimpleJobStatsProps> = ({
  jobTitle,
  contractorCounts,
  activeRequests,
  noActiveRequests
}) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sent':
        return <Badge className="bg-blue-100 text-blue-800">Sent</Badge>
      case 'accepted':
        return <Badge className="bg-green-100 text-green-800">Accepted</Badge>
      case 'declined':
        return <Badge className="bg-red-100 text-red-800">Declined</Badge>
      case 'expired':
        return <Badge className="bg-gray-100 text-gray-800">Expired</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">{jobTitle}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status Message */}
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          {noActiveRequests ? (
            <div>
              <p className="text-lg font-medium text-gray-700">No active requests</p>
              <p className="text-sm text-gray-600">Total requests sent: {contractorCounts.length}</p>
            </div>
          ) : (
            <div>
              <p className="text-lg font-medium text-orange-600">{activeRequests} active request{activeRequests !== 1 ? 's' : ''}</p>
              <p className="text-sm text-gray-600">Total requests sent: {contractorCounts.length}</p>
            </div>
          )}
        </div>

        {/* Contractor List */}
        {contractorCounts.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-gray-700">Contractors:</h4>
            {contractorCounts.map((item, index) => {
              const contractorName = [item.contractor.firstName, item.contractor.lastName]
                .filter(Boolean)
                .join(' ') || 'Unknown Contractor'

              return (
                <div key={item.contractor.id} className="flex items-center justify-between p-3 bg-white border rounded-lg">
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-gray-500" />
                    <div>
                      <div className="font-medium text-gray-900">{contractorName}</div>
                      <div className="text-sm text-gray-600 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {item.contractor.email}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                      Sent {item.count} time{item.count !== 1 ? 's' : ''}
                    </Badge>
                    {getStatusBadge(item.status)}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Summary */}
        <div className="pt-3 border-t text-center text-sm text-gray-500">
          {contractorCounts.length === 0 ? (
            <p>No contractors have been contacted for this job yet</p>
          ) : (
            <p>
              This job has been sent to {contractorCounts.length} contractor{contractorCounts.length !== 1 ? 's' : ''} 
              {contractorCounts.some(item => item.count > 1) && ' (some multiple times)'}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default SimpleJobStats

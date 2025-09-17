import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useState } from 'react'
import { Participant, participants as defaultParticipants } from './participants'

export default function ParticipantsTable() {
  const [participants, setParticipants] = useState(defaultParticipants)

  const toggleParticipant = (participant: Participant) => {
    setParticipants(participants.map((p) => (p.name === participant.name ? { ...p, added: !p.added } : p)))
  }

  return (
    <Table>
      {/* <TableCaption>A list of your recent invoices.</TableCaption> */}
      <TableHeader>
        <TableRow className="bg-[#F6F7F9] !border-0">
          <TableHead className="uppercase text-[#6B7280] font-bold text-xs">NAMES</TableHead>
          <TableHead className="uppercase text-[#6B7280] font-bold text-xs">ROLES</TableHead>
          <TableHead className="uppercase text-[#6B7280] font-bold text-xs">ACTIONS</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {participants.map((participant, idx) => {
          return (
            <TableRow className="border-0" key={idx}>
              <TableCell>{participant.name}</TableCell>
              <TableCell>
                <div className="inline-flex h-8 w-28 items-center justify-center border-2 rounded-md border-[#6B7280] text-[#6B7280] font-bold">
                  {participant.role}
                </div>
              </TableCell>
              <TableCell>
                <Button
                  type="button"
                  variant={participant.added ? 'destructive' : 'default'}
                  size="sm"
                  className="h-8 w-24 rounded-sm"
                  onClick={() => toggleParticipant(participant)}
                >
                  <span>{participant.added ? 'Remove' : 'Add'}</span>
                </Button>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

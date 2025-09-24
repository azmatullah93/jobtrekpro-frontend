export type Role = 'admin' | 'contractor' | 'client' | 'va'

export interface Participant {
  name: string
  role: Role
  added: boolean
}

export const participants: Participant[] = [
  { name: 'John Doe', role: 'admin', added: true },
  { name: 'Jane Smith', role: 'contractor', added: false },
  { name: 'Alice Johnson', role: 'client', added: true },
  { name: 'Bob Brown', role: 'va', added: false }
]

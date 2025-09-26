import { PresenceContext } from '@/contexts/presence-context'
import { useContext } from 'react'

export const usePresence = () => {
    const context = useContext(PresenceContext)

    if (!context) {
        throw new Error('usePresence must be used within a PresenceProvider!')
    }

    return context
}

'use client'

import { UserModel, UserRole } from '@/features/user/user.schema'
import { createContext } from 'react'

export interface OnlineUser {
    id: string
    name: string
    role: UserRole
}

export interface PresenceContextType {
    online: OnlineUser[]
    lastSeen: Record<UserModel['id'], string | null>
    onlineCount: number
    isOnline: (id: string) => boolean
    isOffline: (id: string) => boolean
    getOnlineUser: (id: string) => OnlineUser | undefined
}

export const PresenceContext = createContext<PresenceContextType | null>(null)

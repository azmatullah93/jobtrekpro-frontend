'use client'

import { useAuth } from '@/contexts/AuthContext'
import { OnlineUser, PresenceContext } from '@/contexts/presence-context'
import { UserModel, UserRole } from '@/features/user/user.schema'
import api from '@/lib/axios'
import pusher from '@/lib/pusher'
import { ApiResponse } from '@/types/common'
import { useCounter, useInterval } from '@mantine/hooks'
import { useQuery } from '@tanstack/react-query'
import { PresenceChannel } from 'pusher-js'
import { useCallback, useEffect, useMemo, useState } from 'react'

interface PusherPresenceMember {
    id: string
    info: {
        name: string
        role: UserRole
    }
}

export default function PresenceProvider({ children }: { children: React.ReactNode }) {
    const { user } = useAuth()
    const [onlineUsers, setOnlineUsers] = useState<Record<string, OnlineUser>>({})
    const [lastSeen, setLastSeen] = useState<Record<UserModel['id'], string | null>>({})
    const [counter, { increment }] = useCounter()

    const { data: business } = useQuery({
        enabled: !!user?.id,
        queryKey: ['my-business', user?.id],
        queryFn: async () => {
            const { data } = await api.get<ApiResponse<{ id: string }>>('/business/my-business')
            return data.data
        }
    })

    const { data: lastSeenData, isLoading: lastSeenLoading } = useQuery({
        enabled: !!user?.id,
        queryKey: ['last-seen', user?.id, counter],
        queryFn: async () => {
            const { data } = await api.get<ApiResponse<Record<UserModel['id'], string | null>>>('/business/last-seen')
            return data.data
        }
    })

    const interval = useInterval(() => !lastSeenLoading && increment(), 1000)

    useEffect(() => {
        interval.start()

        return interval.stop
    }, [interval])

    useEffect(() => {
        if (lastSeenData) {
            setLastSeen(lastSeenData)
        }
    }, [lastSeenData])

    useEffect(() => {
        if (!business?.id || !user) return

        const channelId = `presence-business-${business.id}`
        const channel = pusher.subscribe(channelId) as PresenceChannel

        // console.log('subscribed to channel', channel)

        const handleSubscriptionSucceeded = () => {
            // console.log('subscription succeeded')

            const initialMembers: Record<string, OnlineUser> = {}
            channel.members.each((member: PusherPresenceMember) => {
                initialMembers[member.id] = { id: member.id, ...member.info }
            })

            // console.log('initial members', initialMembers)

            setOnlineUsers(initialMembers)
        }

        const handleMemberAdded = (member: PusherPresenceMember) => {
            // console.log('member added', member)

            setOnlineUsers((prev) => ({
                ...prev,
                [member.id]: { id: member.id, ...member.info }
            }))
        }

        const handleMemberRemoved = (member: PusherPresenceMember) => {
            // console.log('member removed', member)

            setOnlineUsers((prev) => {
                const { [member.id]: removed, ...rest } = prev
                return rest
            })
        }

        channel.bind('pusher:subscription_succeeded', handleSubscriptionSucceeded)
        channel.bind('pusher:member_added', handleMemberAdded)
        channel.bind('pusher:member_removed', handleMemberRemoved)

        return () => {
            channel.unbind('pusher:subscription_succeeded', handleSubscriptionSucceeded)
            channel.unbind('pusher:member_added', handleMemberAdded)
            channel.unbind('pusher:member_removed', handleMemberRemoved)
            pusher.unsubscribe(channelId)
        }
    }, [business?.id, user])

    const online = useMemo(() => Object.values(onlineUsers), [onlineUsers])
    const onlineCount = useMemo(() => online.length, [online])

    const isOnline = useCallback(
        (id: string): boolean => {
            return onlineUsers[id] !== undefined
        },
        [onlineUsers]
    )

    const isOffline = useCallback(
        (id: string): boolean => {
            return onlineUsers[id] === undefined
        },
        [onlineUsers]
    )

    const getOnlineUser = useCallback(
        (id: string): OnlineUser | undefined => {
            return onlineUsers[id]
        },
        [onlineUsers]
    )

    const value = useMemo(
        () => ({
            online,
            onlineCount,
            isOnline,
            isOffline,
            getOnlineUser,
            lastSeen
        }),
        [online, onlineCount, isOnline, isOffline, getOnlineUser, lastSeen]
    )

    return <PresenceContext.Provider value={value}>{children}</PresenceContext.Provider>
}

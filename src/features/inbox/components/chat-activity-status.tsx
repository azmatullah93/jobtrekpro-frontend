import { useInbox } from '@/features/inbox/hooks/use-inbox'
import { UserModel } from '@/features/user/user.schema'
import { usePresence } from '@/hooks/use-presence'
import moment from 'moment'

interface Props {
    userId: UserModel['id']
}

export default function ChatActivityStatus({ userId }: Props) {
    const { isOnline, lastSeen } = usePresence()
    const { typingUsers } = useInbox()

    // If users are typing, show typing status instead of online/last seen
    if (typingUsers.length > 0) {
        if (typingUsers.length === 1) {
            return `${typingUsers[0]} is typing...`
        } else {
            const otherCount = typingUsers.length - 1
            const otherText = otherCount === 1 ? 'other is' : 'others are'
            return `${typingUsers[0]} and ${otherCount} ${otherText} typing...`
        }
    }

    if (isOnline(userId)) {
        return 'Online'
    }

    if (!lastSeen[userId]) {
        return null
    }

    const diff = moment().diff(moment(lastSeen[userId]))

    if (diff <= 60_000) {
        return 'Last seen just now'
    }

    return `Last seen ${moment.duration(diff).humanize()} ago`
}

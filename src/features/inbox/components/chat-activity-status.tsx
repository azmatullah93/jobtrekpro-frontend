import { UserModel } from '@/features/user/user.schema'
import { usePresence } from '@/hooks/use-presence'
import moment from 'moment'

interface Props {
    userId: UserModel['id']
}

export default function ChatActivityStatus({ userId }: Props) {
    const { isOnline, lastSeen } = usePresence()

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

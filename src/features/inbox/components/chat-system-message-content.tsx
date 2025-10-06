import { useInbox } from '../hooks/use-inbox'
import { SystemMessageMeta } from '../schemas/system-message.schema'

function ChatSystemMessageContent({ meta }: { meta: SystemMessageMeta }) {
    const { contacts } = useInbox()
    const actor = meta.actor
        ? contacts.find((contact) => contact.role !== 'client' && contact.userId === meta.actor.id)
        : null

    if (meta.type === 'member_added' || meta.type === 'member_removed') {
        const target = meta.target
            ? contacts.find((contact) => contact.role !== 'client' && contact.userId === meta.target.id)
            : null

        console.log({ meta, actor, target })

        switch (meta.type) {
            case 'member_added':
                return `${target?.name} was added by ${actor?.name}`
            case 'member_removed':
                return `${target?.name} was removed by ${actor?.name}`
            default:
                return 'Unknown system message'
        }
    }

    switch (meta.type) {
        case 'group_created':
            return `${meta.actor.name} created the group`
        case 'group_updated':
            return `${actor?.name} updated the group settings`
    }
}

export default ChatSystemMessageContent

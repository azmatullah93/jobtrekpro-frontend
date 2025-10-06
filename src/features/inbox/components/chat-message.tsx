import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { cn, formatFileSize, initials } from '@/lib/utils'
import { ArrowDownToLine } from 'lucide-react'
import moment from 'moment'
import { ChatMessageModel } from '../schemas'
import { SystemMessageMeta } from '../schemas/system-message.schema'
import ChatSystemMessageContent from './chat-system-message-content'

interface Props {
    message: ChatMessageModel
}

export default function ChatMessage({ message }: Props) {
    const { user } = useAuth()

    if (message.type === 'System') {
        if (!message.metadata) {
            return null
        }

        return (
            <div className="flex items-start gap-x-6 max-w-[80%] mb-6 mx-auto justify-center">
                <p className="max-w-max px-3.5 py-2 rounded-md bg-muted text-black text-sm">
                    <ChatSystemMessageContent meta={message.metadata as unknown as SystemMessageMeta} />
                </p>
            </div>
        )
    }

    const sent = message.participant.participantType === 'user' && user.id === message.participant.user.id
    const system = false

    const name =
        message.participant.participantType === 'user'
            ? message.participant.user.profile.firstName
            : message.participant.client.name

    return (
        <div
            className={cn(
                'flex items-start gap-x-6 max-w-[80%] mb-6',
                sent ? 'ml-auto flex-row-reverse' : 'mr-auto flex-row justify-start'
            )}
        >
            <div className="relative size-14 shrink-0 bg-muted-foreground/40 rounded-full bg-blue-500">
                <span className="text-white font-medium text bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
                    {initials(name)}
                </span>
                {/* {image ? (
                        <img src={image} alt={name} className="size-full object-cover object-center" />
                    ) : (
                    <span className="text-white font-medium text bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
                        {initials(name)}
                    </span>
                )} */}
            </div>

            <div
                className={cn(
                    'py-2 px-4 rounded-sm grow max-w-max flex flex-col gap-y-2 border-2 border-transparent',
                    sent ? 'border-r-4' : 'border-l-4',
                    sent ? 'bg-[#DFE9FF]' : system ? 'bg-[#E4FAEC] border-[#02B25F]' : 'bg-[#F6F7F9]'
                )}
            >
                <div className="flex items-center gap-x-1">
                    <span className="font-medium text-sm">{sent ? 'You' : name}</span>
                    <span className="text-xs text-[#6B7280] font-semibold transform translate-y-px ml-1">
                        {moment(message.createdAt).format('h:mm A')}
                    </span>
                </div>
                <div className="flex justify-between items-start gap-x-2">
                    {message.type === 'File' ? (
                        <div className="flex gap-x-4 items-center">
                            <Button
                                size="icon"
                                className="bg-transparent hover:bg-primary text-black hover:text-white size-10"
                                asChild
                            >
                                <a href={message.files[0].url} target="_blank" rel="noopener noreferrer" download>
                                    <ArrowDownToLine className="!size-4" />
                                </a>
                            </Button>

                            <div className="flex flex-col">
                                <span className="font-medium text-sm truncate max-w-[250px] mb-1">
                                    {message.files[0].name}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {formatFileSize(message.files[0].size)}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <p>{message.content}</p>
                    )}

                    {/* <p>{message.content}</p> */}
                </div>
            </div>
        </div>
    )
}

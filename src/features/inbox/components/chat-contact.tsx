import { cn, initials } from '@/lib/utils'
import { ComponentProps } from 'react'

interface Props extends ComponentProps<'div'> {
  name: string
  avatar?: string
  lastMessage: string
  lastMessageTime: string
  unreadCount?: number
  online?: boolean
}

export default function ChatContact({
  name,
  avatar,
  lastMessage,
  lastMessageTime,
  unreadCount,
  online,
  ...props
}: Props) {
  return (
    <div
      className="h-20 flex items-stretch px-6 cursor-pointer hover:bg-[#F6F7F9] transition-colors py-1 border-b border-[#D1D5DB]"
      {...props}
    >
      <div className="flex items-center justify-between w-full">
        {/* Avatar */}
        <div className="relative size-14 shrink-0 bg-muted-foreground/40 rounded-full bg-blue-500">
          {avatar ? (
            <img src={avatar} alt={name} className="size-full object-cover object-center" />
          ) : (
            <span className="text-white font-medium text bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
              {initials(name)}
            </span>
          )}
          <div
            className={cn(
              'absolute bottom-0 right-0 bg-muted-foreground/40 border-[3px] border-white size-4 rounded-full',
              online ? 'bg-[#02B25F]' : 'bg-[#CECDCD]'
            )}
          />
        </div>

        {/* Name */}
        <div className="flex flex-col ml-4 gap-y-1 grow">
          <span className="text-lg font-semibold">{name}</span>
          <span className="text-[#6B7280] line-clamp-1">{lastMessage}</span>
        </div>

        <div className="flex flex-col justify-between items-end shrink-0 h-full pb-2.5">
          <span className="text-[#6B7280] font-medium text-sm">{lastMessageTime}</span>

          {unreadCount && unreadCount > 0 && (
            <div className="h-6 w-10 inline-flex items-center justify-center rounded-full bg-primary">
              <span className="fond-bold text-white text-sm">{unreadCount}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

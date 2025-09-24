import { cn, initials } from '@/lib/utils'
import { ReactNode } from 'react'

interface Props {
  name: string
  image?: string
  children: ReactNode
  time: string
  sent?: boolean
  system?: boolean
}

export default function ChatMessage({ name, image, sent, children, time, system }: Props) {
  return (
    <div
      className={cn(
        'flex items-start gap-x-6 max-w-[80%] mb-6',
        sent ? 'ml-auto flex-row-reverse' : 'mr-auto flex-row justify-start'
      )}
    >
      <div className="relative size-14 shrink-0 bg-muted-foreground/40 rounded-full bg-blue-500">
        {image ? (
          <img src={image} alt={name} className="size-full object-cover object-center" />
        ) : (
          <span className="text-white font-medium text bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
            {initials(name)}
          </span>
        )}
      </div>

      <div
        className={cn(
          'py-2 px-4 rounded-sm grow max-w-max flex flex-col gap-y-2 border-2 border-transparent',
          sent ? 'border-r-4' : 'border-l-4',
          sent ? 'bg-[#DFE9FF]' : system ? 'bg-[#E4FAEC] border-[#02B25F]' : 'bg-[#F6F7F9]'
        )}
      >
        {sent && (
          <div className="flex items-center gap-x-1">
            <span className="font-medium">You</span>
            <span className="text-xs text-[#6B7280] font-semibold transform translate-y-px">{time}</span>
          </div>
        )}
        <div className="flex justify-between items-start gap-x-2">
          <p>{children}</p>
          {!sent && <span className="shrink-0 text-xs text-[#6B7280] font-semibold mt-1">{time}</span>}
        </div>
      </div>
    </div>
  )
}

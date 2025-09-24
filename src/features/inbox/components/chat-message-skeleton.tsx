import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface Props {
  sent?: boolean
  className?: string
}

export default function ChatMessageSkeleton({ sent, className }: Props) {
  return (
    <div
      className={cn(
        'flex items-start gap-x-6 max-w-[80%] mb-6',
        sent ? 'ml-auto flex-row-reverse' : 'mr-auto flex-row justify-start'
      )}
    >
      <Skeleton className="size-14 shrink-0 rounded-full" />

      <Skeleton
        className={cn('h-14 w-96 rounded-sm grow border-transparent', sent ? 'border-r-4' : 'border-l-4', className)}
      />
    </div>
  )
}

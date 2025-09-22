import { Accordion, AccordionContent, AccordionItem } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useDisclosure } from '@mantine/hooks'
import { Loader2, Paperclip, Plus, Send, Smile } from 'lucide-react'
import { ComponentProps, useCallback, useState } from 'react'
import { useSendChatMessage } from '../hooks/chat-message.hooks'
import { ChatGroupModel } from '../schemas'

interface Props extends ComponentProps<'div'> {
  // onSend: () => void
  chatGroupId: ChatGroupModel['id']
}

export default function ChatMessageComposer({ chatGroupId, className, ...props }: Props) {
  const [attachmentsOpened, attachmentsHandlers] = useDisclosure()
  const { mutate, isPending } = useSendChatMessage(chatGroupId)

  const [text, setText] = useState('')
  const disabled = isPending || text.length === 0

  const sendMessage = useCallback(() => {
    if (!isPending && text.trim().length === 0) return

    mutate({ content: text, type: 'Text' })
    setText('')
  }, [mutate, text, isPending])

  return (
    <div className={cn('p-4 flex flex-col gap-y-4', className)} {...props}>
      <Accordion type="single" collapsible value={attachmentsOpened ? 'attachments' : ''}>
        <AccordionItem value="attachments" className="!border-none">
          <AccordionContent>
            <div className="gap-x-2 flex items-center">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="border border-[#D1D5DB] bg-white rounded-sm size-8"
                    >
                      <Paperclip className="!size-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Select files to attach</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="border border-[#D1D5DB] bg-white rounded-sm size-8"
                    >
                      <Smile className="!size-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Add emoji</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="relative">
        <Textarea
          placeholder="Type a message"
          className="h-24 bg-[#F6F7F9] rounded-sm border-none p-4 focus:!ring-0"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.shiftKey || e.ctrlKey)) {
              e.preventDefault()
              sendMessage()
            }
          }}
        />

        <div className="absolute bottom-4 right-4 gap-x-2 flex items-center">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  size="icon"
                  className="border border-[#D1D5DB] bg-white rounded-sm size-8"
                  onClick={attachmentsHandlers.toggle}
                >
                  <Plus className="!size-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Add Attachment</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  className="border border-primary bg-primary rounded-sm size-8"
                  disabled={disabled}
                  onClick={sendMessage}
                >
                  {isPending ? (
                    <Loader2 className="!size-5 text-white animate-spin" />
                  ) : (
                    <Send className="!size-5 text-white" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Send Message</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  )
}

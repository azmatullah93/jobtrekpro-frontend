import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useEvent } from '@/hooks'
import { initials } from '@/lib/utils'
import { Plus, Send } from 'lucide-react'
import { ChatContact, ChatMessage, GroupModals } from '../components'
import { OPEN_CREATE_INBOX_GROUP_MODAL } from '../events'

export default function Inbox() {
  const { emit } = useEvent()

  return (
    <div className="flex flex-col">
      <div className="flex justify-between">
        <div className="flex flex-col gap-y-2.5">
          <h1 className="text-3xl font-bold">Inbox</h1>
        </div>

        <div className="flex gap-x-4">
          <Button
            onClick={() => emit(OPEN_CREATE_INBOX_GROUP_MODAL)}
            size="lg"
            className="px-3.5 gap-x-2 font-bold text-black bg-blue-100 border-2 border-primary hover:bg-blue-100 hover:border-transparent"
          >
            <Plus className="size-5" />
            <span>New Group Chat</span>
          </Button>

          <Button size="lg" className="px-3.5 gap-x-2 font-bold">
            <Plus className="size-5" />
            <span>New Message</span>
          </Button>
        </div>
      </div>

      <GroupModals />

      <div className="bg-white rounded-2xl mt-10">
        <div className="flex h-[900px]">
          <div className="w-[450px] border-r border-border shrink-0 py-10 h-full">
            <div className="h-20 flex items-center px-6 border-b border-[#D1D5DB]">
              <h2 className="font-semibold text-2xl">Messages</h2>
            </div>

            <ChatContact
              name="Bella Alex"
              // avatar="https://via.placeholder.com/150"
              lastMessage="Hi Tom, I hope you're a jerk"
              lastMessageTime="2 hours ago"
            />

            <ChatContact
              name="Amna Javed"
              // avatar="https://via.placeholder.com/150"
              lastMessage="Tom I liked your concept, would you like to discuss it?"
              lastMessageTime="2 hours ago"
              unreadCount={2}
              online
            />

            <ChatContact
              name="System Notification"
              // avatar="https://via.placeholder.com/150"
              lastMessage="Invoice sent to client"
              lastMessageTime="10 Aug, 2025"
              unreadCount={1}
              online
            />

            <ChatContact
              name="Ava M"
              // avatar="https://via.placeholder.com/150"
              lastMessage="Thanks for the update!"
              lastMessageTime="10 Aug, 2025"
            />

            <ChatContact
              name="Luis Brandon"
              // avatar="https://via.placeholder.com/150"
              lastMessage="Job completed at 3PM"
              lastMessageTime="10 Aug, 2025"
            />

            <ChatContact
              name="Group Chat"
              // avatar="https://via.placeholder.com/150"
              lastMessage="Ava: Yes! The technician is here..."
              lastMessageTime="10 Aug, 2025"
            />
          </div>
          <div className="grow pt-10 flex flex-col">
            <div className="h-20 flex items-center gap-x-6 px-6 border-b border-[#D1D5DB]">
              <div className="relative size-14 shrink-0 bg-muted-foreground/40 rounded-full bg-blue-500">
                <span className="text-white font-medium text bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
                  {initials('Bella Alex')}
                </span>
                <div className="absolute bottom-0 right-0 border-[3px] border-white size-4 rounded-full bg-[#CECDCD]" />
              </div>

              {/* Name */}
              <div className="flex flex-col gap-y-1 items-start">
                <span className="text-lg font-semibold">Bella Alex</span>
                <span className="text-[#6B7280] line-clamp-1">Last seen 2 hour ago</span>
              </div>
            </div>

            <div className="h-14 px-10 flex items-center justify-between bg-[#F5F8FF]">
              <div className="rounded-md bg-white inline-flex items-center justify-center w-28 h-8">
                <span className="font-medium">Wed 01, Aug</span>
              </div>

              <div className="flex items-center gap-x-2 divide-x divide-[#D1D5DB]">
                <span className="text-primary font-medium">View Job</span>
                <span className="text-primary font-medium">Client Info</span>
              </div>
            </div>

            <div className="grow flex-col overflow-y-auto px-6 py-10">
              <ChatMessage name="Bella Alex" time="2:32 AM">
                Hi Tom, I hope you’re doing good.
                <br />I hope you’re available at 2:00 PM.
              </ChatMessage>

              <ChatMessage name="Tom" time="2:30 AM" sent>
                Hi, I’m doing great. I hope you’re doing good. I have read your project details and I’m looking forward
                to work on this project.
                <br />
                <br />
                I’m available between 3AM to 4PM.
                <br />
                <br />
                Thank you
              </ChatMessage>

              <ChatMessage name="Bella Alex" time="2:32 AM">
                Okay, That’s great! I’m sending the invoice, please check.
              </ChatMessage>

              <ChatMessage name="Bella Alex" time="2:33 AM" system>
                <strong>Bella</strong> has made the milestone payments. Now, it's your turn to ensure the job is
                completed on time and with high quality.
                <br />
                <br />
                <strong>Title</strong>: ‘Full Work Payment’
                <br />
                <strong>Amount</strong>: $350 AUD
              </ChatMessage>
            </div>

            <div className="border-t border-[#D1D5DB] p-4">
              <div className="relative">
                <Textarea
                  placeholder="Type a message"
                  className="h-24 bg-[#F6F7F9] rounded-sm border-none p-4 focus:!ring-0"
                />

                <div className="absolute bottom-4 right-4 gap-x-2 flex items-center">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="border border-[#D1D5DB] bg-white rounded-sm size-8"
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
                        <Button size="icon" className="border border-primary bg-primary rounded-sm size-8">
                          <Send className="!size-5 text-white" />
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
          </div>
        </div>
      </div>
    </div>
  )
}

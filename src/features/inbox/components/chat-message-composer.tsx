import { Accordion, AccordionContent, AccordionItem } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useAuth } from '@/contexts/AuthContext'
import { UploadModel, useCreateUpload, useDeleteUpload } from '@/features/upload'
import { cn } from '@/lib/utils'
import { useDebouncedCallback, useDisclosure, useFileDialog } from '@mantine/hooks'
import { Loader2, Paperclip, Plus, Send, Smile, X } from 'lucide-react'
import { ComponentProps, MouseEvent, useCallback, useState } from 'react'
import { useSendChatMessage } from '../hooks/chat-message.hooks'
import { useInbox } from '../hooks/use-inbox'
import { ChatGroupModel } from '../schemas'

interface Props extends ComponentProps<'div'> {
    // onSend: () => void
    chatGroupId: ChatGroupModel['id']
}

export default function ChatMessageComposer({ chatGroupId, className, ...props }: Props) {
    const [attachmentsOpened, attachmentsHandlers] = useDisclosure()
    const [uploadedFile, setUploadedFile] = useState<UploadModel | null>(null)
    const { user } = useAuth()
    const { chatChannel } = useInbox()

    const { mutate, isPending } = useSendChatMessage(chatGroupId)
    const { mutate: uploadFile, isPending: isUploading } = useCreateUpload()
    const { mutate: deleteUpload, isPending: isDeleting } = useDeleteUpload()

    // Debounced typing indicator
    const dispatchTypingEvent = useDebouncedCallback(
        useCallback(() => {
            console.log('Callback fired for typing event')

            if (chatChannel && user?.id && user.firstName) {
                console.log('dispatching typing event')

                chatChannel.trigger('client-typing', {
                    userId: user.id,
                    firstName: user.firstName
                })
            }
        }, [chatChannel, user?.id, user?.firstName]),
        500
    )

    const { open } = useFileDialog({
        accept: 'image/jpeg,image/jpg,image/png,image/gif,image/webp,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv',
        multiple: false,
        onChange: (files) => {
            if (files) {
                uploadFile(
                    { file: files[0] },
                    {
                        onSuccess: (data) => {
                            setUploadedFile(data.data)
                            console.log('file uploaded')
                        }
                    }
                )
            }
        }
    })

    const [text, setText] = useState('')
    const disabled = isPending || text.length === 0

    const sendMessage = useCallback(() => {
        if (isPending || isUploading) return

        if (uploadedFile) {
            mutate({ content: uploadedFile.id, type: 'File' })
            setUploadedFile(null)
            return
        }

        if (text.trim().length === 0) return

        mutate({ content: text, type: 'Text' })
        setText('')
    }, [mutate, text, isPending, uploadedFile, isUploading])

    const handleFileUpload = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()

        if (isUploading || uploadedFile) {
            return
        }

        open()
    }

    const handleUploadDelete = () => {
        if (!uploadedFile) return

        deleteUpload(uploadedFile.id, {
            onSuccess: () => setUploadedFile(null)
        })
    }

    return (
        <div className={cn('p-4 flex flex-col gap-y-4', className)} {...props}>
            <Accordion type="single" collapsible value={attachmentsOpened ? 'attachments' : ''}>
                <AccordionItem value="attachments" className="!border-none">
                    <AccordionContent>
                        <div className="flex flex-col">
                            {uploadedFile && (
                                <div className="flex size-20 relative">
                                    {isDeleting && (
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-md">
                                            <Loader2 className="size-8 text-white animate-spin" />
                                        </div>
                                    )}
                                    <img
                                        src={uploadedFile.url}
                                        alt={uploadedFile.name}
                                        className="size-20 object-cover rounded-md"
                                    />
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                type="button"
                                                size="icon"
                                                className="absolute top-1 right-1 transform translate-x-1/2 -translate-y-1/2 rounded-full size-6 disabled:hidden"
                                                onClick={handleUploadDelete}
                                                disabled={isDeleting}
                                            >
                                                <X className="size-4" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Remove image</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </div>
                            )}
                            <div className="gap-x-2 flex items-center">
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="secondary"
                                                size="icon"
                                                onClick={handleFileUpload}
                                                disabled={isUploading || !!uploadedFile}
                                                className="border border-[#D1D5DB] bg-white rounded-sm size-8"
                                            >
                                                {isUploading ? (
                                                    <Loader2 className="!size-5 animate-spin" />
                                                ) : (
                                                    <Paperclip className="!size-5" />
                                                )}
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
                    onKeyUp={(e) => {
                        if (e.key === 'Enter' && e.shiftKey && e.ctrlKey) {
                            return e.preventDefault()
                        }

                        dispatchTypingEvent()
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

import { useEffect, useRef, useState } from 'react'

interface UseWebSocketOptions {
    url: string
    onMessage?: (data: any) => void
    onOpen?: () => void
    onClose?: () => void
    onError?: (error: Event) => void
    reconnectInterval?: number
    maxReconnectAttempts?: number
}

export function useWebSocket({
    url,
    onMessage,
    onOpen,
    onClose,
    onError,
    reconnectInterval = 3000,
    maxReconnectAttempts = 5
}: UseWebSocketOptions) {
    const [isConnected, setIsConnected] = useState(false)
    const [reconnectAttempts, setReconnectAttempts] = useState(0)
    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    const connect = () => {
        try {
            const ws = new WebSocket(url)
            wsRef.current = ws

            ws.onopen = () => {
                setIsConnected(true)
                setReconnectAttempts(0)
                onOpen?.()
            }

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data)
                    onMessage?.(data)
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error)
                }
            }

            ws.onclose = () => {
                setIsConnected(false)
                onClose?.()

                // Attempt to reconnect
                if (reconnectAttempts < maxReconnectAttempts) {
                    reconnectTimeoutRef.current = setTimeout(() => {
                        setReconnectAttempts((prev) => prev + 1)
                        connect()
                    }, reconnectInterval)
                }
            }

            ws.onerror = (error) => {
                onError?.(error)
            }
        } catch (error) {
            console.error('Error creating WebSocket connection:', error)
        }
    }

    const disconnect = () => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current)
        }
        if (wsRef.current) {
            wsRef.current.close()
            wsRef.current = null
        }
        setIsConnected(false)
    }

    const sendMessage = (message: any) => {
        if (wsRef.current && isConnected) {
            wsRef.current.send(JSON.stringify(message))
        }
    }

    useEffect(() => {
        connect()
        return () => {
            disconnect()
        }
    }, [url])

    return {
        isConnected,
        sendMessage,
        disconnect,
        reconnectAttempts
    }
}

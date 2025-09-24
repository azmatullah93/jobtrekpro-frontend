import { useCallback, useState } from 'react'
import { ChatMessageModel } from '../schemas'
import { MessageStore } from '../stores'

export function useMessageStore(initial: ChatMessageModel[] = []) {
  const [store] = useState(() => new MessageStore(initial))
  const [, setVersion] = useState(0) // to force re-renders

  const push = useCallback(
    (msg: ChatMessageModel) => {
      store.push(msg)
      setVersion((v) => v + 1) // trigger rerender
    },
    [store]
  )

  const pushMany = useCallback(
    (msgs: ChatMessageModel[]) => {
      store.pushMany(msgs)
      setVersion((v) => v + 1)
    },
    [store]
  )

  const clear = useCallback(() => {
    store.clear()
    setVersion((v) => v + 1)
  }, [store])

  return {
    push,
    pushMany,
    clear,
    messages: store.getAll()
  }
}

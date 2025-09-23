import { ChatMessageModel } from '../schemas'

export class MessageStore {
  private messages: Map<string, ChatMessageModel>

  constructor(initial: ChatMessageModel[] = []) {
    this.messages = new Map(initial.map((m) => [m.id, m]))
  }

  push(msg: ChatMessageModel) {
    this.messages.set(msg.id, msg) // overwrite if exists
  }

  pushMany(msgs: ChatMessageModel[]) {
    for (const m of msgs) {
      this.push(m)
    }
  }

  getAll(): ChatMessageModel[] {
    return Array.from(this.messages.values()).sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    )
  }

  clear() {
    this.messages.clear()
  }
}

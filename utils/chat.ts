export interface Reaction { emoji: string; count: number; mine: boolean }
export interface Message {
  id: number
  user: string
  text: string
  mission?: boolean
  reactions: Reaction[]
}

export const REACTION_CHOICES = ['❤️', '🐢', '❗']

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function toggleReaction(message: Message, emoji: string): Message {
  const existing = message.reactions.find(r => r.emoji === emoji)
  let reactions: Reaction[]
  if (!existing) {
    reactions = [...message.reactions, { emoji, count: 1, mine: true }]
  } else if (existing.mine) {
    reactions = message.reactions
      .map(r => (r.emoji === emoji ? { ...r, count: r.count - 1, mine: false } : r))
      .filter(r => r.count > 0)
  } else {
    reactions = message.reactions.map(r => (r.emoji === emoji ? { ...r, count: r.count + 1, mine: true } : r))
  }
  return { ...message, reactions }
}

export function avatarColor(name: string): string {
  const palette = ['#22c55e', '#facc15', '#f97316', '#ec4899', '#38bdf8']
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return palette[hash % palette.length]
}

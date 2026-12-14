import { describe, expect, it } from 'vitest'
import { isValidEmail, toggleReaction, avatarColor, type Message } from '../utils/chat'

const base: Message = { id: 1, user: 'a', text: 'hi', reactions: [{ emoji: '❤️', count: 2, mine: false }] }

describe('isValidEmail', () => {
  it('accepts and rejects', () => {
    expect(isValidEmail(' a@b.co ')).toBe(true)
    expect(isValidEmail('nope')).toBe(false)
    expect(isValidEmail('a@b')).toBe(false)
  })
})

describe('toggleReaction', () => {
  it('adds a new reaction', () => {
    expect(toggleReaction(base, '🐢').reactions).toContainEqual({ emoji: '🐢', count: 1, mine: true })
  })
  it('increments an existing one then removes it again', () => {
    const on = toggleReaction(base, '❤️')
    expect(on.reactions[0]).toEqual({ emoji: '❤️', count: 3, mine: true })
    expect(toggleReaction(on, '❤️').reactions[0].count).toBe(2)
  })
  it('drops a reaction whose count reaches zero', () => {
    const on = toggleReaction({ ...base, reactions: [] }, '❗')
    expect(toggleReaction(on, '❗').reactions).toEqual([])
  })
})

describe('avatarColor', () => {
  it('is stable per name', () => {
    expect(avatarColor('x')).toBe(avatarColor('x'))
  })
})

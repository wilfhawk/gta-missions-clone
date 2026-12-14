import { describe, expect, it } from 'vitest'
import { addMission, toggleMission } from '../utils/missions'

describe('addMission', () => {
  it('prepends a trimmed mission with a new id', () => {
    const list = addMission([{ id: 3, title: 'old', done: true }], '  Buy milk ')
    expect(list[0]).toEqual({ id: 4, title: 'Buy milk', done: false })
    expect(list).toHaveLength(2)
  })
  it('ignores blank titles', () => {
    const list = [{ id: 1, title: 'a', done: false }]
    expect(addMission(list, '   ')).toBe(list)
  })
})

describe('toggleMission', () => {
  it('flips only the matching mission', () => {
    const list = [{ id: 1, title: 'a', done: false }, { id: 2, title: 'b', done: false }]
    expect(toggleMission(list, 2).map(m => m.done)).toEqual([false, true])
  })
})

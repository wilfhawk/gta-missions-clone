import { describe, expect, it } from 'vitest'
import {
  buildMission, createMissionId, decodeMission, encodeMission, isMissionId, progress,
  restoreMission, shareUrl, togglePassed, LIMITS
} from '../utils/missions'
import { welcomeMission } from '../utils/seed'

const quest = { title: 'Buy milk', icon: '🍴', lat: 25.77, lng: -80.19, place: 'Miami' }
const make = () => buildMission({ title: ' Snack run ', from: 'me', to: '', quests: [quest, { ...quest, title: 'Cake 🎂' }] })!
const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')

describe('ids', () => {
  it('creates valid ids deterministically from the random source', () => {
    const id = createMissionId(() => 0)
    expect(id).toBe('m_AAAAAAAAAAAAAAAA')
    expect(isMissionId(id)).toBe(true)
  })
  it('rejects malformed ids', () => {
    for (const bad of ['', 'x_12345678', 'm_short', 'm_<script>alert', 42, null]) expect(isMissionId(bad)).toBe(false)
  })
})

describe('buildMission', () => {
  it('trims, defaults the recipient and numbers quests', () => {
    const m = make()
    expect(m.title).toBe('Snack run')
    expect(m.to).toBe('Player One')
    expect(m.quests.map(q => q.id)).toEqual([1, 2])
  })
  it('rejects missing titles, no quests, too many quests and bad quests', () => {
    expect(buildMission({ title: ' ', quests: [quest] })).toBeNull()
    expect(buildMission({ title: 'a', quests: [] })).toBeNull()
    expect(buildMission({ title: 'a', quests: Array(LIMITS.quests + 1).fill(quest) })).toBeNull()
    expect(buildMission({ title: 'a', quests: [{ ...quest, lat: 91 }] })).toBeNull()
    expect(buildMission({ title: 'a', quests: [{ ...quest, lng: '1' }] })).toBeNull()
    expect(buildMission({ title: 'a', quests: [{ ...quest, icon: '💀' }] })).toBeNull()
  })
})

describe('progress', () => {
  it('tracks passed quests and clears when all are done', () => {
    let m = make()
    expect(progress(m)).toEqual({ passed: 0, total: 2, percent: 0, cleared: false })
    m = togglePassed(togglePassed(m, 1), 2)
    expect(progress(m)).toMatchObject({ passed: 2, percent: 100, cleared: true })
    expect(progress(togglePassed(m, 2)).passed).toBe(1)
  })
})

describe('share links', () => {
  it('round-trips a mission, including unicode, without progress', () => {
    const m = togglePassed(make(), 1)
    const decoded = decodeMission(encodeMission(m))!
    expect(decoded.id).toBe(m.id)
    expect(decoded.quests[1].title).toBe('Cake 🎂')
    expect(decoded.quests.every(q => !q.passed)).toBe(true)
  })
  it('builds a url with the id and data', () => {
    const m = make()
    expect(shareUrl('https://x.test', m)).toBe(`https://x.test/?s=${m.id}&d=${encodeMission(m)}`)
  })
  it('rejects garbage, oversized and tampered payloads', () => {
    expect(decodeMission('not-base64!!')).toBeNull()
    expect(decodeMission(undefined)).toBeNull()
    expect(decodeMission('a'.repeat(LIMITS.encoded + 1))).toBeNull()
    const bad = b64({ id: 'nope', title: 't', quests: [quest] })
    expect(decodeMission(bad)).toBeNull()
  })
  it('re-validates decoded content', () => {
    expect(decodeMission(b64({ id: 'm_Valid1234', title: 'x', quests: [{ ...quest, lat: 1e9 }] }))).toBeNull()
    const long = b64({ id: 'm_Valid1234', title: 'x'.repeat(500), quests: [quest] })
    expect(decodeMission(long)!.title).toHaveLength(LIMITS.title)
  })
})

describe('restoreMission', () => {
  it('keeps saved progress and drops invalid records', () => {
    const saved = JSON.parse(JSON.stringify(togglePassed(make(), 2)))
    expect(restoreMission(saved)!.quests.map(q => q.passed)).toEqual([false, true])
    expect(restoreMission({ id: 'bad' })).toBeNull()
    expect(restoreMission(null)).toBeNull()
  })
  it('the welcome mission is valid', () => {
    expect(welcomeMission().quests).toHaveLength(3)
  })
})

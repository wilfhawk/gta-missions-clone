export interface Quest {
  id: number
  title: string
  icon: string
  lat: number
  lng: number
  place: string
  passed: boolean
}

export interface Mission {
  id: string
  title: string
  from: string
  to: string
  quests: Quest[]
  createdAt: number
}

export type QuestInput = Pick<Quest, 'title' | 'icon' | 'lat' | 'lng' | 'place'>

export const QUEST_ICONS = ['🍴', '🛍️', '🎁', '❤️', '🏠', '💵', '🚗', '🎬']
export const LIMITS = { title: 80, name: 30, place: 80, quests: 10, encoded: 8000 }

const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'

export function createMissionId(random: () => number = Math.random): string {
  let id = ''
  for (let i = 0; i < 16; i++) id += ID_CHARS[Math.floor(random() * ID_CHARS.length)]
  return `m_${id}`
}

export function isMissionId(value: unknown): value is string {
  return typeof value === 'string' && /^m_[A-Za-z0-9]{8,32}$/.test(value)
}

const clean = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

const round = (n: number): number => Math.round(n * 1e5) / 1e5

function validQuest(raw: unknown): QuestInput | null {
  const q = raw as Record<string, unknown> | null
  const title = clean(q?.title, LIMITS.title)
  if (!q || !title || typeof q.icon !== 'string' || !QUEST_ICONS.includes(q.icon)) return null
  const { lat, lng } = q
  if (typeof lat !== 'number' || typeof lng !== 'number') return null
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  return { title, icon: q.icon, lat: round(lat), lng: round(lng), place: clean(q.place, LIMITS.place) }
}

export function buildMission(
  input: { title: unknown; from?: unknown; to?: unknown; quests: unknown },
  id: string = createMissionId(),
  now: number = Date.now()
): Mission | null {
  const title = clean(input?.title, LIMITS.title)
  if (!title || !isMissionId(id) || !Array.isArray(input.quests)) return null
  if (input.quests.length === 0 || input.quests.length > LIMITS.quests) return null
  const quests: Quest[] = []
  for (const raw of input.quests) {
    const q = validQuest(raw)
    if (!q) return null
    quests.push({ ...q, id: quests.length + 1, passed: false })
  }
  return {
    id,
    title,
    from: clean(input.from, LIMITS.name) || 'Player',
    to: clean(input.to, LIMITS.name) || 'Player One',
    quests,
    createdAt: now
  }
}

export function togglePassed(mission: Mission, questId: number): Mission {
  return { ...mission, quests: mission.quests.map(q => (q.id === questId ? { ...q, passed: !q.passed } : q)) }
}

export function progress(mission: Mission) {
  const total = mission.quests.length
  const passed = mission.quests.filter(q => q.passed).length
  return { passed, total, percent: total ? Math.round((passed / total) * 100) : 0, cleared: total > 0 && passed === total }
}

function toBase64Url(text: string): string {
  let binary = ''
  new TextEncoder().encode(text).forEach(b => (binary += String.fromCharCode(b)))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(data: string): string {
  const binary = atob(data.replace(/-/g, '+').replace(/_/g, '/'))
  return new TextDecoder().decode(Uint8Array.from(binary, c => c.charCodeAt(0)))
}

// Progress is deliberately left out so each recipient tracks their own.
export function encodeMission(mission: Mission): string {
  return toBase64Url(JSON.stringify({
    id: mission.id,
    title: mission.title,
    from: mission.from,
    to: mission.to,
    quests: mission.quests.map(({ title, icon, lat, lng, place }) => ({ title, icon, lat, lng, place }))
  }))
}

// Share links are untrusted input, so everything is re-validated on the way in.
export function decodeMission(data: unknown): Mission | null {
  if (typeof data !== 'string' || data.length === 0 || data.length > LIMITS.encoded) return null
  try {
    const raw = JSON.parse(fromBase64Url(data))
    return buildMission(raw, raw?.id)
  } catch {
    return null
  }
}

export function shareUrl(origin: string, mission: Mission): string {
  return `${origin}/?s=${mission.id}&d=${encodeMission(mission)}`
}

// Rebuilds a stored mission, keeping the saved progress and creation time.
export function restoreMission(raw: unknown): Mission | null {
  const stored = raw as { id?: unknown; createdAt?: unknown; quests?: { passed?: unknown }[] } | null
  const mission = buildMission(stored as never, stored?.id as string, typeof stored?.createdAt === 'number' ? stored.createdAt : 0)
  if (!mission) return null
  mission.quests.forEach((q, i) => (q.passed = stored?.quests?.[i]?.passed === true))
  return mission
}

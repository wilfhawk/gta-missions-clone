export interface Mission { id: number; title: string; done: boolean }

export function addMission(missions: Mission[], title: string): Mission[] {
  const clean = title.trim()
  if (!clean) return missions
  const id = missions.reduce((max, m) => Math.max(max, m.id), 0) + 1
  return [{ id, title: clean, done: false }, ...missions]
}

export function toggleMission(missions: Mission[], id: number): Mission[] {
  return missions.map(m => (m.id === id ? { ...m, done: !m.done } : m))
}

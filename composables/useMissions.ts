import { restoreMission, type Mission } from '~/utils/missions'
import { WELCOME_MISSION_ID, welcomeMission } from '~/utils/seed'

const KEY = 'quest-drop:missions'

export function useMissions() {
  const missions = useState<Mission[]>('missions', () => [])
  const ready = useState('missions-ready', () => false)

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(missions.value))
    } catch {
      // Storage can be full or blocked; progress just won't survive a reload.
    }
  }

  function load() {
    let saved: Mission[] = []
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
      if (Array.isArray(raw)) saved = raw.map(restoreMission).filter((m): m is Mission => m !== null)
    } catch {
      saved = []
    }
    if (!saved.some(m => m.id === WELCOME_MISSION_ID)) saved.push(welcomeMission())
    missions.value = saved
    ready.value = true
  }

  function add(mission: Mission) {
    missions.value = [mission, ...missions.value.filter(m => m.id !== mission.id)]
    persist()
  }

  function importShared(mission: Mission) {
    if (!missions.value.some(m => m.id === mission.id)) add(mission)
  }

  function update(id: string, change: (m: Mission) => Mission) {
    missions.value = missions.value.map(m => (m.id === id ? change(m) : m))
    persist()
  }

  return { missions, ready, load, add, importShared, update }
}

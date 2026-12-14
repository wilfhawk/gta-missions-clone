import { LIMITS } from '~/utils/missions'

const KEY = 'quest-drop:player'

export function usePlayer() {
  const player = useState<string | null>('player', () => null)

  function load() {
    try {
      player.value = localStorage.getItem(KEY)
    } catch {
      player.value = null
    }
  }

  function signIn(name: string) {
    player.value = name.trim().slice(0, LIMITS.name) || 'Player'
    try {
      localStorage.setItem(KEY, player.value)
    } catch {
      // Not persisting is fine; the session still works.
    }
  }

  function signOut() {
    player.value = null
    try {
      localStorage.removeItem(KEY)
    } catch {
      // Nothing to clean up if storage is unavailable.
    }
  }

  return { player, load, signIn, signOut }
}

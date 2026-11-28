import { seedData } from '../data/seedData.js'

const STORAGE_KEY = 'flowboard_state_v1'

function isValidState(state) {
  return (
    state &&
    typeof state === 'object' &&
    Array.isArray(state.boards) &&
    state.boards.length > 0 &&
    typeof state.activeBoardId === 'string'
  )
}

export const storage = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return seedData
      const parsed = JSON.parse(raw)
      if (!isValidState(parsed)) return seedData
      return parsed
    } catch {
      return seedData
    }
  },

  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) {
      console.warn('[FlowBoard] Failed to persist state:', e)
    }
  },

  reset() {
    localStorage.removeItem(STORAGE_KEY)
    return seedData
  },
}

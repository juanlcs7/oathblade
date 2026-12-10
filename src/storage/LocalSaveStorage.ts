import {
  hydrateWorldFromSaveData,
  parseAndMigrateSaveData,
  serializeWorldToSaveData,
  type SaveSlotData,
} from '../core/persistence/SaveSystem'
import type { WorldManager } from '../core/world/WorldManager'

export const STORAGE_KEY = 'oathblade_save_v1'

export function saveWorldToLocalStorage(world: WorldManager): SaveSlotData {
  const data = serializeWorldToSaveData(world, new Date().toISOString())
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Ignore quota/storage unavailability errors gracefully.
  }
  return data
}

export function loadWorldFromLocalStorage(): SaveSlotData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = parseAndMigrateSaveData(raw)
    return parsed.ok ? parsed.data : null
  } catch {
    return null
  }
}

export function clearLocalStorageSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage access errors gracefully.
  }
}

export function exportSaveAsJson(world: WorldManager): string {
  return JSON.stringify(serializeWorldToSaveData(world, new Date().toISOString()), null, 2)
}

export function importSaveFromJson(rawJson: string, world: WorldManager): { ok: boolean; error?: string } {
  const parsed = parseAndMigrateSaveData(rawJson)
  if (!parsed.ok) return { ok: false, error: parsed.error }
  hydrateWorldFromSaveData(world, parsed.data)
  saveWorldToLocalStorage(world)
  return { ok: true }
}

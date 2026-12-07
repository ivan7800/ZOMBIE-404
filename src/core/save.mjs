import { validateSave } from "./rules.mjs";
export const SAVE_KEY = "zombie404-save-v1";
export const CURRENT_KEY = "zombie404-save-v2";
export const BACKUP_KEY = "zombie404-save-backup";
export const SLOT_KEY = "zombie404-active-slot";
export const SLOT_COUNT = 3;
function validSlot(slot) { return Number.isInteger(slot) && slot >= 1 && slot <= SLOT_COUNT; }
export function activeSlot(storage) {
  try { const n = Number((storage ?? globalThis.localStorage).getItem(SLOT_KEY)); return validSlot(n) ? n : 1; } catch { return 1; }
}
export function selectSlot(slot, storage) {
  if (!validSlot(slot)) return false;
  try { (storage ?? globalThis.localStorage).setItem(SLOT_KEY, String(slot)); return true; } catch { return false; }
}
function keysFor(slot) {
  if (slot === 1) return {current: CURRENT_KEY, backup: BACKUP_KEY, legacy: SAVE_KEY};
  return {current: `${CURRENT_KEY}-slot-${slot}`, backup: `${BACKUP_KEY}-slot-${slot}`, legacy: `${SAVE_KEY}-slot-${slot}`};
}

function read(storage, key) {
  try {
    const raw = storage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : null;
    return validateSave(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function loadGame(storage, slot) {
  try {
    storage ??= globalThis.localStorage;
    slot ??= activeSlot(storage);
    if (!validSlot(slot)) return null;
    const keys = keysFor(slot);
    return read(storage, keys.current) ?? read(storage, keys.backup) ?? read(storage, keys.legacy);
  } catch {
    return null;
  }
}

export function saveGame(state, storage) {
  if (!validateSave(state)) return false;
  try {
    storage ??= globalThis.localStorage;
    const keys = keysFor(activeSlot(storage));
    const key = state.version === 2 ? keys.current : keys.legacy;
    const next = JSON.stringify(state);
    const previous = state.version === 2 ? read(storage, key) : null;
    if (previous && !state.gameOver) {
      try {
        storage.setItem(keys.backup, JSON.stringify(previous));
      } catch {
        /* main slot still gets a write attempt */
      }
    }
    storage.setItem(key, next);
    // A terminal v2 save must also replace the living recovery snapshot.
    // Otherwise a corrupt primary could resurrect a lost community.
    if (state.version === 2 && state.gameOver) {
      try {
        storage.setItem(keys.backup, next);
      } catch {
        // If possible, invalidate the old snapshot instead of reviving it.
        try { storage.removeItem(keys.backup); } catch {}
      }
      try { storage.removeItem(keys.legacy); } catch {}
    }
    return true;
  } catch {
    return false;
  }
}
export function clearGame(storage) {
  try {
    storage ??= globalThis.localStorage;
    for (const key of Object.values(keysFor(activeSlot(storage))))
      storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

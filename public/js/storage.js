/**
 * Remembers the user's preferences and already-seen places in localStorage
 * (bonus feature "mémorisation"). Every access is guarded: storage may be blocked.
 */
// Storage keys keep the original 'goodmaps' prefix so saved preferences survive the rename.
const PREFS_KEY = 'goodmaps.prefs.v1';
const SEEN_KEY = 'goodmaps.seen.v1';
const MAX_SEEN = 30;

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the app still works, it just won't remember */
  }
}

export const storage = {
  getPrefs: () => read(PREFS_KEY, null),
  setPrefs: (prefs) => write(PREFS_KEY, prefs),

  getSeen: () => read(SEEN_KEY, []),
  addSeen(names) {
    const seen = [...new Set([...names, ...this.getSeen()])].slice(0, MAX_SEEN);
    write(SEEN_KEY, seen);
  },
  clearSeen: () => write(SEEN_KEY, []),

  clearAll() {
    try {
      localStorage.removeItem(PREFS_KEY);
      localStorage.removeItem(SEEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

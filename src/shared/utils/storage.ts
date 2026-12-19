export function readSession(key: string): unknown {
  try {
    const stored = sessionStorage.getItem(key);
    return stored === null ? null : JSON.parse(stored);
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function removeSession(key: string) {
  try {
    sessionStorage.removeItem(key);
  } catch {}
}

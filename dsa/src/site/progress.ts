const KEY = 'dsa-progress';

export function readProgress(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function isComplete(id: string): boolean {
  return readProgress().includes(id);
}

export function setComplete(id: string, complete: boolean): void {
  const set = new Set(readProgress());
  if (complete) set.add(id);
  else set.delete(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch {
    /* ignore */
  }
}

export function toggleComplete(id: string): boolean {
  const complete = !isComplete(id);
  setComplete(id, complete);
  return complete;
}

export function countComplete(): number {
  return readProgress().length;
}

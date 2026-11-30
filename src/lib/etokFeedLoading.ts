/** Only the visible video and, once ready, its immediate successor need media. */
export function shouldLoadFeedMedia(index: number, activeIndex: number, activeReady: boolean): boolean {
  return index === activeIndex || (activeReady && index === activeIndex + 1);
}

/** Short-lived, viewer-keyed metadata only. Never persist playback URLs. */
export function createFeedCache<T>(ttl = 15000) {
  const entries = new Map<string, { value: T; expires: number }>();
  let generation = 0;
  return {
    get(key: string): T | undefined {
      const entry = entries.get(key);
      if (!entry || entry.expires <= Date.now()) { entries.delete(key); return undefined; }
      return entry.value;
    },
    set(key: string, value: T, started: number) {
      if (started === generation) entries.set(key, { value, expires: Date.now() + ttl });
    },
    generation: () => generation,
    clear() { generation += 1; entries.clear(); },
  };
}
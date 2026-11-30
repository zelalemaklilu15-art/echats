import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFeedCache, shouldLoadFeedMedia } from '@/lib/etokFeedLoading';

afterEach(() => vi.useRealTimers());
describe('feed media priority', () => {
  it('starts only the visible video before playback is ready', () => {
    expect(Array.from({ length: 50 }, (_, i) => i).filter(i => shouldLoadFeedMedia(i, 0, false))).toEqual([0]);
  });
  it('prefetches only the immediate successor after readiness', () => {
    expect(Array.from({ length: 50 }, (_, i) => i).filter(i => shouldLoadFeedMedia(i, 4, true))).toEqual([4, 5]);
  });
});
describe('viewer-scoped metadata reuse', () => {
  it('does not reuse one viewer feed for another viewer', () => {
    const cache = createFeedCache<string[]>();
    cache.set('viewer-a:fyp', ['video-a'], cache.generation());
    expect(cache.get('viewer-a:fyp')).toEqual(['video-a']);
    expect(cache.get('viewer-b:fyp')).toBeUndefined();
  });
  it('expires metadata after 15 seconds', () => {
    vi.useFakeTimers();
    const cache = createFeedCache<string[]>();
    cache.set('a', ['video'], cache.generation());
    vi.advanceTimersByTime(15000);
    expect(cache.get('a')).toBeUndefined();
  });
  it('rejects delayed writes after access invalidation', () => {
    const cache = createFeedCache<string[]>();
    const started = cache.generation();
    cache.set('a', ['video'], started);
    cache.clear();
    cache.set('a', ['stale'], started);
    expect(cache.get('a')).toBeUndefined();
  });
});
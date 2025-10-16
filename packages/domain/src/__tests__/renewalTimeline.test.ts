import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildRenewalTimeline, describeTimeline } from '../renewalTimeline';

describe('buildRenewalTimeline', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('builds default timeline', () => {
    const endDate = new Date('2024-12-31T00:00:00Z');
    vi.setSystemTime(new Date('2024-10-01T00:00:00Z'));
    const timeline = buildRenewalTimeline({ endDate });

    expect(timeline.targetDate.toISOString()).toBe('2024-10-02T00:00:00.000Z');
    expect(timeline.windows).toHaveLength(7);
    expect(timeline.noticeDate).toBeUndefined();
    expect(timeline.tDays).toBe(91);
    expect(describeTimeline(timeline)).toContain('Advisory on 2024-10-02');
  });

  it('respects custom config', () => {
    const endDate = new Date('2025-03-01T00:00:00Z');
    vi.setSystemTime(new Date('2024-12-01T00:00:00Z'));
    const timeline = buildRenewalTimeline({
      endDate,
      config: { advisoryOffsetDays: 60, notifications: [60, 30], noticePeriodDays: 45 },
    });

    expect(timeline.targetDate.toISOString()).toBe('2024-12-31T00:00:00.000Z');
    expect(timeline.noticeDate?.toISOString()).toBe('2025-01-15T00:00:00.000Z');
    expect(timeline.windows).toHaveLength(2);
  });
});

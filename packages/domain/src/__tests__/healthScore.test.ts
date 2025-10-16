import { describe, expect, it } from 'vitest';
import { computeHealthScore } from '../healthScore';

describe('computeHealthScore', () => {
  it('returns a score and reasons', () => {
    const result = computeHealthScore({
      usage: 0.8,
      supportTicketsOpen: 1,
      executiveEngagement: 0.7,
      contractComplexity: 0.3,
      paymentDelinquencyDays: 0,
      budgetAlignment: 0.9,
    });

    expect(result.score).toBeGreaterThan(70);
    expect(result.reasons).toHaveLength(0);
  });

  it('flags risks when metrics are poor', () => {
    const result = computeHealthScore({
      usage: 0.2,
      supportTicketsOpen: 6,
      executiveEngagement: 0.1,
      contractComplexity: 0.9,
      paymentDelinquencyDays: 45,
      budgetAlignment: 0.2,
    });

    expect(result.score).toBeLessThan(40);
    expect(result.reasons).toContain('Usage below 50% of licensed capacity');
  });
});

import { describe, expect, it } from 'vitest';
import { forecastRenewalProbability } from '../forecast';

describe('forecastRenewalProbability', () => {
  it('returns higher probability for strong metrics', () => {
    const probability = forecastRenewalProbability({
      healthScore: 85,
      daysToRenewal: 45,
      budgetConfirmed: true,
      execSponsor: true,
      quoteDelivered: true,
      priorRenewals: 3,
      churnEvents: 0,
    });

    expect(probability).toBeGreaterThan(70);
  });

  it('returns lower probability for weak metrics', () => {
    const probability = forecastRenewalProbability({
      healthScore: 30,
      daysToRenewal: 10,
      budgetConfirmed: false,
      execSponsor: false,
      quoteDelivered: false,
      priorRenewals: 0,
      churnEvents: 2,
    });

    expect(probability).toBeLessThan(40);
  });
});

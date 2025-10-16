import { logistic } from './util';

export interface ForecastInput {
  healthScore: number; // 0-100
  daysToRenewal: number;
  budgetConfirmed: boolean;
  execSponsor: boolean;
  quoteDelivered: boolean;
  priorRenewals: number;
  churnEvents: number;
}

export const forecastRenewalProbability = (input: ForecastInput): number => {
  const normalizedHealth = (input.healthScore - 50) / 10; // center at 0
  const renewalMomentum = Math.max(-3, Math.min(3, (90 - input.daysToRenewal) / 30));
  const budget = input.budgetConfirmed ? 0.8 : -0.5;
  const sponsor = input.execSponsor ? 0.6 : -0.7;
  const quote = input.quoteDelivered ? 0.4 : -0.4;
  const history = (input.priorRenewals - input.churnEvents) * 0.2;

  const z = normalizedHealth + renewalMomentum + budget + sponsor + quote + history;
  return Math.round(logistic(z) * 100);
};

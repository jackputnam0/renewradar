import { clamp } from './util';

export interface HealthScoreInput {
  usage: number; // 0-1
  supportTicketsOpen: number;
  executiveEngagement: number; // 0-1
  contractComplexity: number; // 0-1
  paymentDelinquencyDays: number;
  budgetAlignment: number; // 0-1
}

export interface HealthScoreResult {
  score: number;
  reasons: string[];
}

export const computeHealthScore = (input: HealthScoreInput): HealthScoreResult => {
  const weights = {
    usage: 0.25,
    support: 0.15,
    engagement: 0.2,
    complexity: 0.1,
    payment: 0.15,
    budget: 0.15,
  } as const;

  let score = 0;
  const reasons: string[] = [];

  const usageScore = clamp(input.usage, 0, 1) * weights.usage * 100;
  score += usageScore;
  if (input.usage < 0.5) {
    reasons.push('Usage below 50% of licensed capacity');
  }

  const supportScore = Math.max(0, 1 - input.supportTicketsOpen / 5) * weights.support * 100;
  score += supportScore;
  if (input.supportTicketsOpen > 3) {
    reasons.push('Multiple active support tickets');
  }

  const engagementScore = clamp(input.executiveEngagement, 0, 1) * weights.engagement * 100;
  score += engagementScore;
  if (input.executiveEngagement < 0.3) {
    reasons.push('Limited executive sponsorship');
  }

  const complexityScore = (1 - clamp(input.contractComplexity, 0, 1)) * weights.complexity * 100;
  score += complexityScore;
  if (input.contractComplexity > 0.6) {
    reasons.push('Complex contract structure may delay renewal');
  }

  const paymentScore = Math.max(0, 1 - input.paymentDelinquencyDays / 30) * weights.payment * 100;
  score += paymentScore;
  if (input.paymentDelinquencyDays > 0) {
    reasons.push('Outstanding invoices or delayed payments');
  }

  const budgetScore = clamp(input.budgetAlignment, 0, 1) * weights.budget * 100;
  score += budgetScore;
  if (input.budgetAlignment < 0.5) {
    reasons.push('Budget alignment is uncertain');
  }

  return { score: Math.round(score), reasons };
};

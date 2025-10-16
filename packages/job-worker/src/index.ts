import { Worker, Queue, QueueScheduler } from 'bullmq';
import { env } from '@renewradar/config';
import { prisma } from '@renewradar/db';
import { buildRenewalTimeline, computeHealthScore } from '@renewradar/domain';
import Pino from 'pino';

const connection = { connection: { url: env.REDIS_URL } };
const logger = Pino({ name: 'job-worker' });

export const renewalQueue = new Queue('renewal', connection);
export const healthQueue = new Queue('health', connection);
export const artifactQueue = new Queue('artifact', connection);

new QueueScheduler('renewal', connection);
new QueueScheduler('health', connection);
new QueueScheduler('artifact', connection);

new Worker(
  'renewal',
  async (job) => {
    logger.info({ jobId: job.id }, 'Processing renewal tick');
    const renewals = await prisma.renewal.findMany({
      where: { status: { in: ['planned', 'advisory_sent', 'evaluation', 'renewing'] } },
      include: { subscription: true },
    });

    for (const renewal of renewals) {
      if (!renewal.subscription) continue;
      const timeline = buildRenewalTimeline({
        endDate: renewal.subscription.endDate,
        config: { noticePeriodDays: renewal.subscription.noticePeriodDays },
      });

      await prisma.renewal.update({
        where: { id: renewal.id },
        data: {
          advisoryDate: timeline.targetDate,
          nextActionAt: timeline.windows[1]?.occursAt ?? timeline.targetDate,
        },
      });
    }
  },
  connection,
);

new Worker(
  'health',
  async () => {
    logger.info('Recomputing health scores');
    const accounts = await prisma.account.findMany({ include: { subscriptions: true } });

    for (const account of accounts) {
      const subscriptionCount = account.subscriptions.length;
      const result = computeHealthScore({
        usage: subscriptionCount > 0 ? 0.75 : 0.3,
        supportTicketsOpen: 1,
        executiveEngagement: 0.6,
        contractComplexity: Math.min(1, subscriptionCount / 5),
        paymentDelinquencyDays: 0,
        budgetAlignment: 0.8,
      });

      await prisma.account.update({
        where: { id: account.id },
        data: { healthScore: result.score },
      });
    }
  },
  connection,
);

new Worker(
  'artifact',
  async (job) => {
    logger.info({ jobId: job.id }, 'Rendering artifact');
    await new Promise((resolve) => setTimeout(resolve, 100));
  },
  connection,
);

export async function enqueueRenewalTick() {
  await renewalQueue.add('tick', {});
}

export async function enqueueHealthRecalc() {
  await healthQueue.add('recalc', {});
}

export async function enqueueArtifactRender(payload: { accountId: string; kind: string }) {
  await artifactQueue.add('render', payload);
}

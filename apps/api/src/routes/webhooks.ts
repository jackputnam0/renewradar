import { FastifyPluginAsync } from 'fastify';
import { prisma } from '@renewradar/db';
import { computeHealthScore } from '@renewradar/domain';
import { z } from 'zod';

const telemetrySchema = z.object({
  subscriptionId: z.string(),
  usage: z.number(),
  execEngagement: z.number().min(0).max(1),
  tickets: z.number().int().nonnegative(),
});

export const webhooksRoutes: FastifyPluginAsync = async (app) => {
  app.post('/telemetry', {
    handler: async (request) => {
      const { subscriptionId, usage, execEngagement, tickets } = telemetrySchema.parse(request.body);
      const subscription = await prisma.subscription.findUnique({
        where: { id: subscriptionId },
        include: { account: true },
      });

      if (!subscription) {
        return app.httpErrors.notFound('Subscription not found');
      }

      const result = computeHealthScore({
        usage,
        supportTicketsOpen: tickets,
        executiveEngagement: execEngagement,
        contractComplexity: 0.4,
        paymentDelinquencyDays: 0,
        budgetAlignment: 0.7,
      });

      await prisma.account.update({
        where: { id: subscription.accountId },
        data: { healthScore: result.score },
      });

      return { ok: true, healthScore: result };
    },
  });

  app.post('/crm', {
    handler: async (request) => {
      z.record(z.any()).parse(request.body);
      return { ok: true };
    },
  });
};

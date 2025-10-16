import { FastifyPluginAsync } from 'fastify';
import { prisma } from '@renewradar/db';
import { buildRenewalTimeline, forecastRenewalProbability } from '@renewradar/domain';
import { z } from 'zod';

export const accountsRoutes: FastifyPluginAsync = async (app) => {
  const paramsSchema = z.object({ id: z.string() });

  app.get('/:id', {
    handler: async (request) => {
      const { id } = paramsSchema.parse(request.params);
      const account = await prisma.account.findUnique({
        where: { id },
        include: {
          contacts: true,
          subscriptions: { include: { renewal: true, vendor: true, product: true } },
          evaluations: true,
          meetings: true,
          tasks: true,
        },
      });

      if (!account) {
        return app.httpErrors.notFound('Account not found');
      }

      const renewals = account.subscriptions
        .filter((subscription) => subscription.renewal)
        .map((subscription) => {
          const renewal = subscription.renewal!;
          const timeline = buildRenewalTimeline({
            endDate: subscription.endDate,
            config: { noticePeriodDays: subscription.noticePeriodDays },
          });

          const probability = forecastRenewalProbability({
            healthScore: account.healthScore,
            daysToRenewal: timeline.tDays,
            budgetConfirmed: true,
            execSponsor: account.contacts.some((contact) => contact.isExec),
            quoteDelivered: ['renewing', 'advisory_sent'].includes(renewal.status),
            priorRenewals: 3,
            churnEvents: 0,
          });

          return {
            id: renewal.id,
            status: renewal.status,
            advisoryDate: renewal.advisoryDate,
            nextActionAt: renewal.nextActionAt,
            forecastProbability: probability,
            subscription: {
              id: subscription.id,
              product: subscription.product?.name,
              vendor: subscription.vendor?.name,
              endDate: subscription.endDate,
            },
            timeline,
          };
        });

      return {
        id: account.id,
        name: account.name,
        ownerUserId: account.ownerUserId,
        healthScore: account.healthScore,
        renewalRisk: account.renewalRisk,
        contacts: account.contacts,
        subscriptions: account.subscriptions,
        renewals,
        evaluations: account.evaluations,
        meetings: account.meetings,
        tasks: account.tasks,
      };
    },
  });
};

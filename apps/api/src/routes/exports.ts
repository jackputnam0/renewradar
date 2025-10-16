import { FastifyPluginAsync } from 'fastify';
import { prisma } from '@renewradar/db';
import { enqueueArtifactRender } from '@renewradar/job-worker';
import { z } from 'zod';

export const exportsRoutes: FastifyPluginAsync = async (app) => {
  app.post('/qbr/:accountId', {
    handler: async (request) => {
      const params = z.object({ accountId: z.string() }).parse(request.params);
      const account = await prisma.account.findUnique({
        where: { id: params.accountId },
        include: {
          subscriptions: { include: { renewal: true } },
          meetings: true,
        },
      });

      if (!account) {
        return app.httpErrors.notFound('Account not found');
      }

      const qbr = {
        id: `qbr-${account.id}-${Date.now()}`,
        account: account.name,
        summary: `Renewal pipeline for ${account.name}`,
        renewals: account.subscriptions.map((subscription) => ({
          sku: subscription.sku,
          endsAt: subscription.endDate,
          status: subscription.renewal?.status ?? 'planned',
        })),
        meetings: account.meetings,
      };

      await enqueueArtifactRender({ accountId: account.id, kind: 'qbr' });

      return qbr;
    },
  });
};

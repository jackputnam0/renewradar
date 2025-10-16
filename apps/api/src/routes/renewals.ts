import { FastifyPluginAsync } from 'fastify';
import { prisma } from '@renewradar/db';
import { buildRenewalTimeline } from '@renewradar/domain';
import { z } from 'zod';

const querySchema = z.object({
  window: z.string().default('90d'),
  owner: z.string().optional(),
  status: z.string().optional(),
});

const advanceSchema = z.object({
  status: z.enum(['planned', 'advisory_sent', 'evaluation', 'renewing', 'lost', 'deferred']),
  note: z.string().optional(),
});

export const renewalsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', {
    handler: async (request) => {
      const { owner, status } = querySchema.parse(request.query ?? {});

      const renewals = await prisma.renewal.findMany({
        where: {
          ...(owner ? { ownerUserId: owner } : {}),
          ...(status ? { status: status as any } : {}),
        },
        include: { subscription: true, owner: true },
      });

      return renewals.map((renewal) => ({
        id: renewal.id,
        status: renewal.status,
        advisoryDate: renewal.advisoryDate,
        nextActionAt: renewal.nextActionAt,
        owner: renewal.owner?.name,
        timeline: renewal.subscription
          ? buildRenewalTimeline({
              endDate: renewal.subscription.endDate,
              config: { noticePeriodDays: renewal.subscription.noticePeriodDays },
            })
          : null,
      }));
    },
  });

  const paramsSchema = z.object({ id: z.string() });

  app.post('/:id/advance', {
    handler: async (request) => {
      const { id } = paramsSchema.parse(request.params);
      const { status, note } = advanceSchema.parse(request.body);

      const renewal = await prisma.renewal.update({
        where: { id },
        data: { status, notes: note, updatedAt: new Date() },
        include: { subscription: true },
      });

      await prisma.activityLog.create({
        data: {
          orgId: renewal.orgId,
          actorUserId: renewal.ownerUserId,
          action: 'renewal.advance',
          entityType: 'renewal',
          entityId: renewal.id,
          diff: { status },
        },
      });

      return renewal;
    },
  });
};

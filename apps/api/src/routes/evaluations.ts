import { FastifyPluginAsync } from 'fastify';
import { prisma } from '@renewradar/db';
import { enqueueArtifactRender } from '@renewradar/job-worker';
import { z } from 'zod';

const evaluationSchema = z.object({
  accountId: z.string(),
  renewalId: z.string().optional(),
  contenders: z.array(z.string()),
  criteria: z.array(z.string()),
  plan: z.record(z.any()).optional(),
  timeline: z.record(z.any()).optional(),
});

export const evaluationsRoutes: FastifyPluginAsync = async (app) => {
  app.post('/', {
    handler: async (request) => {
      const body = evaluationSchema.parse(request.body);
      const evaluation = await prisma.evaluation.create({
        data: {
          orgId: 'demo-org',
          accountId: body.accountId,
          renewalId: body.renewalId,
          contenders: body.contenders,
          criteria: body.criteria,
          plan: body.plan ?? {},
          timeline: body.timeline ?? {},
        },
      });

      if (body.renewalId) {
        await prisma.renewal.update({
          where: { id: body.renewalId },
          data: { status: 'evaluation' },
        });
      }

      return evaluation;
    },
  });

  app.get('/:id/brief', {
    handler: async (request) => {
      const params = z.object({ id: z.string() }).parse(request.params);
      const evaluation = await prisma.evaluation.findUnique({ where: { id: params.id } });
      if (!evaluation) {
        return app.httpErrors.notFound('Evaluation not found');
      }

      const brief = {
        id: evaluation.id,
        contenders: evaluation.contenders,
        criteria: evaluation.criteria,
        plan: evaluation.plan,
        timeline: evaluation.timeline,
      };

      await enqueueArtifactRender({ accountId: evaluation.accountId, kind: 'comparison-brief' });

      return brief;
    },
  });
};

import { FastifyPluginAsync } from 'fastify';
import { proposeMeetingSlots } from '@renewradar/integrations';
import { z } from 'zod';

const proposeSchema = z.object({
  accountId: z.string(),
  timezone: z.string().default('America/Denver'),
  attendees: z.array(z.string().email()),
  durationMinutes: z.number().default(45),
  startWindow: z.string(),
  endWindow: z.string(),
});

export const meetingsRoutes: FastifyPluginAsync = async (app) => {
  app.post('/propose', {
    handler: async (request) => {
      const payload = proposeSchema.parse(request.body);
      const slots = proposeMeetingSlots({
        accountTimezone: payload.timezone,
        attendees: payload.attendees,
        durationMinutes: payload.durationMinutes,
        startWindow: new Date(payload.startWindow),
        endWindow: new Date(payload.endWindow),
      });

      return slots;
    },
  });
};

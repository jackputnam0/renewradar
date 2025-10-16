import { FastifyPluginAsync } from 'fastify';
import { sendEmail, SendEmailSchema } from '@renewradar/integrations';

export const emailsRoutes: FastifyPluginAsync = async (app) => {
  app.post('/send', {
    schema: { body: SendEmailSchema },
    handler: async (request) => {
      const payload = SendEmailSchema.parse(request.body);
      const result = await sendEmail(payload);
      return result;
    },
  });
};

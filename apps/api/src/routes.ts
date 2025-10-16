import { FastifyInstance } from 'fastify';
import { accountsRoutes } from './routes/accounts';
import { renewalsRoutes } from './routes/renewals';
import { evaluationsRoutes } from './routes/evaluations';
import { meetingsRoutes } from './routes/meetings';
import { emailsRoutes } from './routes/emails';
import { importsRoutes } from './routes/imports';
import { exportsRoutes } from './routes/exports';
import { webhooksRoutes } from './routes/webhooks';

export async function registerRoutes(app: FastifyInstance) {
  await app.register(accountsRoutes, { prefix: '/accounts' });
  await app.register(renewalsRoutes, { prefix: '/renewals' });
  await app.register(evaluationsRoutes, { prefix: '/evaluations' });
  await app.register(meetingsRoutes, { prefix: '/meetings' });
  await app.register(emailsRoutes, { prefix: '/emails' });
  await app.register(importsRoutes, { prefix: '/imports' });
  await app.register(exportsRoutes, { prefix: '/exports' });
  await app.register(webhooksRoutes, { prefix: '/webhooks' });
}

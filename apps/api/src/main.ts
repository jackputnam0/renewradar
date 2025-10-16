import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { ZodTypeProvider } from '@fastify/type-provider-zod';
import { env } from '@renewradar/config';
import { registerRoutes } from './routes';

async function bootstrap() {
  const app = Fastify({
    logger: true,
  }).withTypeProvider<ZodTypeProvider>();

  await app.register(cors, { origin: true });
  await app.register(swagger, {
    openapi: {
      info: { title: 'RenewRadar API', version: '0.1.0' },
    },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  await registerRoutes(app);

  await app.listen({ port: env.API_PORT, host: '0.0.0.0' });
  console.log(`API listening on ${env.API_PORT}`);
}

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});

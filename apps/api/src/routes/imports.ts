import { FastifyPluginAsync } from 'fastify';
import { prisma } from '@renewradar/db';
import { z } from 'zod';

const importSchema = z.object({
  dryRun: z.boolean().default(true),
  records: z.array(
    z.object({
      accountId: z.string(),
      productId: z.string().optional(),
      vendorId: z.string().optional(),
      sku: z.string(),
      qty: z.number(),
      startDate: z.string(),
      endDate: z.string(),
      termMonths: z.number(),
      autoRenew: z.boolean(),
      noticePeriodDays: z.number().default(30),
      sellPrice: z.number(),
    }),
  ),
});

export const importsRoutes: FastifyPluginAsync = async (app) => {
  app.post('/subscriptions', {
    handler: async (request) => {
      const { dryRun, records } = importSchema.parse(request.body);
      const results: { sku: string; status: string }[] = [];

      if (!dryRun) {
        await prisma.$transaction(
          records.map((record) =>
            prisma.subscription.upsert({
              where: { orgId_sku: { orgId: 'demo-org', sku: record.sku } },
              update: {
                qty: record.qty,
                startDate: new Date(record.startDate),
                endDate: new Date(record.endDate),
                termMonths: record.termMonths,
                autoRenew: record.autoRenew,
                noticePeriodDays: record.noticePeriodDays,
                sellPrice: record.sellPrice,
              },
              create: {
                orgId: 'demo-org',
                accountId: record.accountId,
                productId: record.productId,
                vendorId: record.vendorId,
                sku: record.sku,
                qty: record.qty,
                startDate: new Date(record.startDate),
                endDate: new Date(record.endDate),
                termMonths: record.termMonths,
                autoRenew: record.autoRenew,
                noticePeriodDays: record.noticePeriodDays,
                msrp: record.sellPrice,
                cost: record.sellPrice * 0.75,
                sellPrice: record.sellPrice,
                gm: 20.0,
              },
            }),
          ),
        );
      }

      for (const record of records) {
        results.push({ sku: record.sku, status: dryRun ? 'validated' : 'imported' });
      }

      return { dryRun, results };
    },
  });
};

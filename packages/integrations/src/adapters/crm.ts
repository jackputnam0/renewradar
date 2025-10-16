import { z } from 'zod';
import { withBackoff } from '../baseAdapter';

type UpsertAccountInput = {
  id: string;
  name: string;
  ownerEmail: string;
};

const responseSchema = z.object({
  success: z.boolean(),
  crmId: z.string(),
});

export async function upsertCrmAccount(input: UpsertAccountInput): Promise<string> {
  const result = await withBackoff({
    execute: async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      return { success: true, crmId: `crm-${input.id}` };
    },
  });

  const parsed = responseSchema.parse(result);
  return parsed.crmId;
}

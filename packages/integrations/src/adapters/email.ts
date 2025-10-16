import { z } from 'zod';

export const SendEmailSchema = z.object({
  to: z.array(z.string().email()),
  subject: z.string(),
  body: z.string(),
  style: z.enum(['default', 'no-dashes']).default('default'),
});

export type SendEmailInput = z.infer<typeof SendEmailSchema>;

export interface EmailResult {
  id: string;
  queuedAt: Date;
}

export async function sendEmail(input: SendEmailInput): Promise<EmailResult> {
  const sanitizedBody = input.style === 'no-dashes' ? input.body.replace(/\u2014|\u2013|-/g, ' ') : input.body;
  return {
    id: `email_${Date.now()}`,
    queuedAt: new Date(),
  };
}

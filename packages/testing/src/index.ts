import { faker } from '@faker-js/faker';

export const buildAccount = () => ({
  name: faker.company.name(),
  ownerUserId: `user_${faker.string.alphanumeric(8)}`,
});

export const buildRenewal = () => ({
  status: 'planned' as const,
  advisoryDate: faker.date.soon({ days: 60 }),
  notes: faker.lorem.sentence(),
});

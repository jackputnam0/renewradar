import { PrismaClient } from '@prisma/client';
import { addDays, subDays } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  const org = await prisma.organization.upsert({
    where: { id: 'demo-org' },
    update: {},
    create: {
      id: 'demo-org',
      name: 'RenewRadar Demo Org',
      industry: 'IT Reseller',
      timezone: 'America/Denver',
      domains: ['renewradar.io'],
    },
  });

  const jack = await prisma.user.upsert({
    where: { email: 'jack@renewradar.io' },
    update: {},
    create: {
      id: 'user-jack',
      orgId: org.id,
      name: 'Jack Lawson',
      email: 'jack@renewradar.io',
      role: 'account_manager',
      timezone: 'America/Denver',
    },
  });

  const salesEngineer = await prisma.user.upsert({
    where: { email: 'sam@renewradar.io' },
    update: {},
    create: {
      id: 'user-sam',
      orgId: org.id,
      name: 'Sam Patel',
      email: 'sam@renewradar.io',
      role: 'sales_engineer',
      timezone: 'America/Denver',
    },
  });

  const rapid7 = await prisma.vendor.upsert({
    where: { id: 'vendor-rapid7' },
    update: {},
    create: {
      id: 'vendor-rapid7',
      orgId: org.id,
      name: 'Rapid7',
      programTiers: ['Select', 'Elite'],
      telemetryAdapter: 'rapid7',
    },
  });

  const veeam = await prisma.vendor.upsert({
    where: { id: 'vendor-veeam' },
    update: {},
    create: {
      id: 'vendor-veeam',
      orgId: org.id,
      name: 'Veeam',
      programTiers: ['Gold'],
    },
  });

  const druva = await prisma.vendor.upsert({
    where: { id: 'vendor-druva' },
    update: {},
    create: {
      id: 'vendor-druva',
      orgId: org.id,
      name: 'Druva',
      programTiers: ['Premier'],
    },
  });

  const rapid7Insight = await prisma.product.upsert({
    where: { id: 'product-rapid7-insightidr' },
    update: {},
    create: {
      id: 'product-rapid7-insightidr',
      orgId: org.id,
      vendorId: rapid7.id,
      name: 'Rapid7 InsightIDR',
      category: 'SIEM',
      skuPattern: 'R7-IDR-*',
    },
  });

  const veeamBackup = await prisma.product.upsert({
    where: { id: 'product-veeam-backup' },
    update: {},
    create: {
      id: 'product-veeam-backup',
      orgId: org.id,
      vendorId: veeam.id,
      name: 'Veeam Backup & Replication',
      category: 'Backup',
      skuPattern: 'VEEAM-BACKUP-*',
    },
  });

  const druvaPhoenix = await prisma.product.upsert({
    where: { id: 'product-druva-phoenix' },
    update: {},
    create: {
      id: 'product-druva-phoenix',
      orgId: org.id,
      vendorId: druva.id,
      name: 'Druva Phoenix',
      category: 'Backup',
      skuPattern: 'DRUVA-PHOENIX-*',
    },
  });

  const renoAirport = await prisma.account.upsert({
    where: { id: 'account-reno-airport' },
    update: {},
    create: {
      id: 'account-reno-airport',
      orgId: org.id,
      name: 'Reno-Tahoe Airport Authority',
      ownerUserId: jack.id,
      healthScore: 72,
      renewalRisk: 'medium',
      notes: 'Key account with DR mandate.',
    },
  });

  const rapid7Account = await prisma.account.upsert({
    where: { id: 'account-rapid7' },
    update: {},
    create: {
      id: 'account-rapid7',
      orgId: org.id,
      name: 'Rapid7 Internal',
      ownerUserId: jack.id,
      healthScore: 88,
      renewalRisk: 'low',
    },
  });

  await prisma.contact.upsert({
    where: { id: 'contact-reno-cio' },
    update: {},
    create: {
      id: 'contact-reno-cio',
      accountId: renoAirport.id,
      name: 'Maria Hernandez',
      title: 'CIO',
      email: 'maria.hernandez@renoairport.aero',
      phone: '+1-775-555-1000',
      isExec: true,
    },
  });

  const now = new Date();

  const renoSubscription = await prisma.subscription.upsert({
    where: { id: 'sub-reno-veeam' },
    update: {},
    create: {
      id: 'sub-reno-veeam',
      orgId: org.id,
      accountId: renoAirport.id,
      productId: veeamBackup.id,
      vendorId: veeam.id,
      sku: 'VEEAM-BACKUP-ADV',
      qty: 250,
      startDate: subDays(now, 275),
      endDate: addDays(now, 95),
      termMonths: 12,
      autoRenew: true,
      noticePeriodDays: 60,
      msrp: 125000,
      cost: 85000,
      sellPrice: 110000,
      gm: 22.0,
      supportTier: 'Premium',
    },
  });

  const renoRenewal = await prisma.renewal.upsert({
    where: { id: 'renewal-reno-veeam' },
    update: {},
    create: {
      id: 'renewal-reno-veeam',
      orgId: org.id,
      subscriptionId: renoSubscription.id,
      status: 'planned',
      advisoryDate: subDays(renoSubscription.endDate, 90),
      nextActionAt: subDays(renoSubscription.endDate, 75),
      ownerUserId: jack.id,
      notes: 'Prep evaluation path vs Druva.',
    },
  });

  const evaluation = await prisma.evaluation.upsert({
    where: { id: 'eval-reno-backup' },
    update: {},
    create: {
      id: 'eval-reno-backup',
      orgId: org.id,
      accountId: renoAirport.id,
      renewalId: renoRenewal.id,
      contenders: ['Veeam', 'Druva'],
      criteria: ['RPO/RTO', 'Cloud retention', 'Cost'],
      plan: {
        owner: salesEngineer.name,
        pocStart: addDays(now, 14),
        pocEnd: addDays(now, 45),
      },
      timeline: {
        kickoff: addDays(now, 7),
        decision: addDays(now, 60),
      },
      status: 'active',
      outcome: null,
    },
  });

  await prisma.subscription.upsert({
    where: { id: 'sub-rapid7-insight' },
    update: {},
    create: {
      id: 'sub-rapid7-insight',
      orgId: org.id,
      accountId: rapid7Account.id,
      productId: rapid7Insight.id,
      vendorId: rapid7.id,
      sku: 'R7-IDR-500',
      qty: 500,
      startDate: subDays(now, 200),
      endDate: addDays(now, 190),
      termMonths: 24,
      autoRenew: false,
      noticePeriodDays: 90,
      msrp: 250000,
      cost: 180000,
      sellPrice: 225000,
      gm: 20.0,
      supportTier: 'Elite',
    },
  });

  await prisma.renewal.upsert({
    where: { id: 'renewal-rapid7-insight' },
    update: {},
    create: {
      id: 'renewal-rapid7-insight',
      orgId: org.id,
      subscriptionId: 'sub-rapid7-insight',
      status: 'advisory_sent',
      advisoryDate: subDays(addDays(now, 190), 90),
      nextActionAt: addDays(now, 14),
      ownerUserId: jack.id,
      forecastProbability: 78,
    },
  });

  await prisma.meeting.createMany({
    data: [
      {
        id: 'meeting-reno-qbr',
        orgId: org.id,
        accountId: renoAirport.id,
        subject: 'QBR Prep',
        startsAt: addDays(now, 7),
        endsAt: addDays(now, 7 + 0.041),
        attendees: [jack.email, 'maria.hernandez@renoairport.aero'],
        notes: 'Review DR runbooks.',
      },
    ],
    skipDuplicates: true,
  });

  await prisma.emailTemplate.createMany({
    data: [
      {
        id: 'template-renewal-advisory',
        orgId: org.id,
        name: 'Renewal Advisory',
        variables: ['accountName', 'productName', 'tDays', 'options'],
        bodyMarkdown:
          'Hi {{contactName}},\n\nHope you are doing well. Your {{productName}} subscription renews in {{tDays}} days. Here are the paths we can take:\n\n{{options}}\n\nLet me know what works best so we can line up next steps.\n\nThanks,\nJack',
        stylePrefs: { noDashes: true },
      },
      {
        id: 'template-eval-invite',
        orgId: org.id,
        name: 'Evaluation Invite',
        variables: ['accountName', 'contenders', 'pocWindow'],
        bodyMarkdown:
          'Hi team,\n\nThanks for exploring options together. I suggest a focused evaluation covering: {{contenders}} with a POC from {{pocWindow}}. Success looks like clear RPO/RTO and adoption playbook.\n\nLooking forward to collaborating.\n',
        stylePrefs: { noDashes: true },
      },
    ],
    skipDuplicates: true,
  });

  await prisma.integrationAccount.createMany({
    data: [
      {
        id: 'integration-salesforce',
        orgId: org.id,
        kind: 'crm',
        auth: { type: 'oauth', clientId: 'sf-client' },
        scopes: ['accounts', 'opportunities'],
        status: 'connected',
      },
      {
        id: 'integration-google-calendar',
        orgId: org.id,
        kind: 'calendar',
        auth: { type: 'oauth', clientId: 'google-client' },
        scopes: ['calendar.events'],
        status: 'connected',
      },
    ],
    skipDuplicates: true,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

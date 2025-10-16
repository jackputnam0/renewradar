# RenewRadar

RenewRadar is a proactive renewal management and sales enablement platform for IT reseller account teams. The repository is structured as a pnpm workspace with a Fastify + Prisma backend, a React + Vite frontend, shared domain libraries, and background job workers powered by BullMQ.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/) 8+
- [Docker](https://www.docker.com/)

### Installation

```bash
pnpm install
```

### Environment Variables

Copy `.env.example` to `.env` in the project root and update values as needed.

```bash
cp .env.example .env
```

### Running Services

Start the database, Redis, and supporting services:

```bash
docker compose up -d
```

Run database migrations and seed demo data:

```bash
pnpm --filter db prisma migrate deploy
pnpm seed
```

Start the backend API:

```bash
pnpm --filter api dev
```

Start the frontend:

```bash
pnpm --filter web dev
```

### Demo Scenarios

After seeding data, the following flows are available via the web UI and REST API:

1. **Renewal Board** populated with Reno Airport and Rapid7 accounts, including advisory dates and recommended next actions.
2. **Renewal Advisory** emails can be generated from the renewal sidebar and dispatched through the mock email integration.
3. **Evaluation Workspace** can be launched from a renewal to compare contenders, capture criteria, and export a comparison brief.
4. **QBR Generator** produces HTML and PDF artifacts accessible via the Account 360 page and `/exports/qbr/:accountId` endpoint.
5. **Health Score** recalculates when telemetry is imported through `/webhooks/telemetry` or the mock importer.
6. **Meeting Proposals** return suggested times in the account timezone via `/meetings/propose`.
7. **Email Composer** enforces the “no dashes” writing guideline for Jack’s communications.

### Tests and Quality Gates

Run the full test suite, including unit, integration, and end-to-end checks:

```bash
pnpm test
```

Perform static analysis:

```bash
pnpm lint
pnpm typecheck
```

### Documentation

- API reference available at `http://localhost:4000/docs` after starting the API server.
- Component documentation via Storybook: `pnpm --filter web storybook`.
- Playbooks and templates reside in `packages/content` as MDX files.

### Repository Layout

```
apps/
  api/         Fastify API server
  web/         React front-end
packages/
  config/      Shared configuration and environment helpers
  content/     Playbooks, email templates, and QBR outlines
  db/          Prisma schema, migrations, and seed data
  domain/      Business logic for renewals, health scoring, and forecasting
  integrations/Mock + real integration adapters
  job-worker/  Background job processor
  shared/      Shared DTOs, validation schemas, and utility types
  testing/     Test utilities and fixtures
```

### License

MIT

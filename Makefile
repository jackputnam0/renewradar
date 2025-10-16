include .env

.PHONY: install up down seed migrate lint test typecheck format

install:
pnpm install

up:
docker compose up -d
down:
docker compose down

migrate:
pnpm --filter db prisma migrate deploy

seed:
pnpm seed

lint:
pnpm lint

test:
pnpm test

typecheck:
pnpm typecheck

format:
pnpm format

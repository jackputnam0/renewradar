import { createRouter, Router, RootRoute, Outlet } from '@tanstack/react-router';
import { createHomeRoute } from './routes/home';
import { createRenewalBoardRoute } from './routes/renewals';
import { createAccountRoute } from './routes/account';

const rootRoute = new RootRoute({
  component: () => (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">RenewRadar</h1>
        </header>
        <div className="flex gap-3 text-sm text-slate-500">
          <a href="/" className="underline">
            My Day
          </a>
          <a href="/renewals" className="underline">
            Renewal Board
          </a>
        </div>
        <Outlet />
      </div>
    </div>
  ),
});

const homeRoute = createHomeRoute(rootRoute);
const renewalBoardRoute = createRenewalBoardRoute(rootRoute);
const accountRoute = createAccountRoute(rootRoute);

const routeTree = rootRoute.addChildren([homeRoute, renewalBoardRoute, accountRoute]);

export const router = createRouter({ routeTree }) as Router<typeof routeTree>;

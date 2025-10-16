import { AnyRoute, Route } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@renewradar/ui';

async function fetchAccount(id: string) {
  const response = await fetch(`/api/accounts/${id}`);
  if (!response.ok) throw new Error('Failed to load account');
  return response.json();
}

export const createAccountRoute = (parent: AnyRoute) => {
  const route = new Route({
    getParentRoute: () => parent,
    path: '/accounts/$accountId',
    component: AccountPage,
  });

  function AccountPage() {
    const { accountId } = route.useParams();
    const { data, isLoading } = useQuery({
      queryKey: ['account', accountId],
      queryFn: () => fetchAccount(accountId),
    });

    if (isLoading || !data) {
      return <div>Loading account...</div>;
    }

    return (
      <div className="space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">{data.name}</h2>
            <p className="text-sm text-slate-500">Health: {data.healthScore}</p>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700">
            Renewal risk: {data.renewalRisk}
          </span>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          <Card title="Subscriptions">
            <ul className="space-y-2">
              {data.subscriptions.map((subscription: any) => (
                <li key={subscription.id} className="rounded-md bg-white p-3 shadow">
                  <p className="font-medium">{subscription.productId ?? subscription.sku}</p>
                  <p className="text-sm text-slate-500">
                    Ends {new Date(subscription.endDate).toLocaleDateString()} | Qty {subscription.qty}
                  </p>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Upcoming Meetings">
            <ul className="space-y-2">
              {data.meetings.map((meeting: any) => (
                <li key={meeting.id} className="rounded-md bg-white p-3 shadow">
                  <p className="font-medium">{meeting.subject}</p>
                  <p className="text-sm text-slate-500">{new Date(meeting.startsAt).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>
    );
  }

  return route;
};

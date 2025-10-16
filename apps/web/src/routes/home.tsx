import { AnyRoute, Route } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Card, Stat } from '@renewradar/ui';

async function fetchMyDay() {
  const response = await fetch('/api/renewals');
  if (!response.ok) throw new Error('Failed to load renewals');
  const renewals = await response.json();
  return {
    renewals,
    meetings: [
      {
        id: 'meeting-reno-qbr',
        subject: 'QBR Prep',
        startsAt: new Date().toISOString(),
      },
    ],
  };
}

export const createHomeRoute = (parent: AnyRoute) =>
  new Route({
    getParentRoute: () => parent,
    path: '/',
    component: Home,
  });

function Home() {
  const { data, isLoading } = useQuery({ queryKey: ['my-day'], queryFn: fetchMyDay });

  if (isLoading || !data) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Active Renewals" value={data.renewals.length} hint="Across advisory, evaluation, renewing" />
        <Stat label="Meetings this Week" value={data.meetings.length} hint="Goal: 10 vendor<>customer" />
        <Stat label="On-track" value={data.renewals.filter((r: any) => r.status !== 'lost').length} />
        <Stat label="At Risk" value={data.renewals.filter((r: any) => r.status === 'evaluation').length} />
      </section>

      <Card title="Top Renewals" actions={<a href="/renewals" className="text-sm text-blue-600">View Board</a>}>
        <ul className="space-y-2">
          {data.renewals.slice(0, 5).map((renewal: any) => (
            <li key={renewal.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium">{renewal.id}</p>
                <p className="text-sm text-slate-500">Status: {renewal.status}</p>
              </div>
              <span className="text-sm text-slate-500">Advisory: {new Date(renewal.advisoryDate).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

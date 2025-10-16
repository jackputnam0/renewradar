import { AnyRoute, Route } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@renewradar/ui';

async function fetchRenewals() {
  const response = await fetch('/api/renewals');
  if (!response.ok) throw new Error('Failed to load renewals');
  return response.json();
}

export const createRenewalBoardRoute = (parent: AnyRoute) =>
  new Route({
    getParentRoute: () => parent,
    path: '/renewals',
    component: RenewalBoard,
  });

const columns: Record<string, string> = {
  planned: 'Planned',
  advisory_sent: 'Advisory Sent',
  evaluation: 'Evaluation',
  renewing: 'Renewing',
  lost: 'Closed Lost',
  deferred: 'Deferred',
};

function RenewalBoard() {
  const { data, isLoading } = useQuery({ queryKey: ['renewals'], queryFn: fetchRenewals });

  if (isLoading || !data) {
    return <div>Loading board...</div>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {Object.entries(columns).map(([key, label]) => (
        <Card key={key} title={label}>
          <ul className="space-y-2">
            {data
              .filter((renewal: any) => renewal.status === key)
              .map((renewal: any) => (
                <li key={renewal.id} className="rounded-md bg-slate-50 p-2">
                  <p className="font-medium">{renewal.owner ?? 'Unassigned'}</p>
                  <p className="text-sm text-slate-500">Advisory: {new Date(renewal.advisoryDate).toLocaleDateString()}</p>
                  {renewal.timeline && (
                    <p className="text-xs text-slate-400">Next: {new Date(renewal.timeline.targetDate).toLocaleDateString()}</p>
                  )}
                </li>
              ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

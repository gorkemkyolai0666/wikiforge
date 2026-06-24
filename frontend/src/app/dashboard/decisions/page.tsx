'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatDateTime, label, statusBadgeVariant } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner, ErrorState, EmptyState } from '@/components/states';
import { GitBranch } from 'lucide-react';

interface ApprovalStep {
  id: string; status: string; comment: string; stepOrder: number;
  teamMember: { user: { name: string } };
}
interface Decision {
  id: string; title: string; description: string; status: string; createdAt: string;
  page?: { title: string } | null;
  approvalSteps: ApprovalStep[];
}

export default function DecisionsPage() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { setDecisions(await api.decisions.list() as Decision[]); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Karar Kaydı</h1>
        <p className="text-sm text-muted-foreground">ADR ve onay iş akışları — tüm planlarda açık</p>
      </div>
      {!decisions.length ? (
        <EmptyState title="Henüz karar kaydı yok" description="Wiki sayfalarına bağlı kararlar burada görünür." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {decisions.map((d) => (
            <Card key={d.id}>
              <CardHeader className="flex-row items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <GitBranch className="mt-0.5 h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="font-display text-base">{d.title}</CardTitle>
                    {d.page && <p className="text-xs text-muted-foreground">📄 {d.page.title}</p>}
                  </div>
                </div>
                <Badge variant={statusBadgeVariant(d.status)}>{label('decisionStatus', d.status)}</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{d.description}</p>
                <div className="space-y-2">
                  {d.approvalSteps.map((step) => (
                    <div key={step.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
                      <span>{step.teamMember.user.name}</span>
                      <Badge variant={statusBadgeVariant(step.status)}>{label('approvalStatus', step.status)}</Badge>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground">{formatDateTime(d.createdAt)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

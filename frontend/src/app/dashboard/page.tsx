'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Send, Inbox, TrendingUp, Clock, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { api } from '@/lib/api';
import { formatNumber, formatDateTime, label } from '@/lib/utils';
import { StatCard } from '@/components/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner, ErrorState } from '@/components/states';

interface Stats {
  totalPages: number; publishedPages: number; totalSessions: number; completedSessions: number;
  completionRate: number; teamSize: number; sessionsThisMonth: number; monthlySessionLimit: number;
  sessionCredits: number; organization: { planTier: string; analyticsEnabled: boolean } | null;
}
interface Analytics {
  sessionsByDay: { date: string; count: number }[];
  topPages: { id: string; title: string; slug: string; status: string; viewCount: number }[];
  avgTimeOnPageSec: number;
  recentAuditLogs: { id: string; action: string; entityType: string; createdAt: string; user?: { name: string } | null }[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const [s, a] = await Promise.all([
        api.dashboard.stats(),
        api.dashboard.analytics().catch(() => null),
      ]);
      setStats(s as Stats);
      setAnalytics(a as Analytics | null);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error || !stats) return <ErrorState onRetry={load} />;

  const maxDay = analytics ? Math.max(1, ...analytics.sessionsByDay.map((d) => d.count)) : 1;
  const quotaPct = stats.monthlySessionLimit > 0
    ? Math.min(100, Math.round((stats.sessionsThisMonth / stats.monthlySessionLimit) * 100))
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Gösterge Paneli</h1>
          <p className="text-sm text-muted-foreground">Wiki performansınıza genel bakış</p>
        </div>
        {stats.organization && (
          <Badge variant="default" className="uppercase">{label('planTier', stats.organization.planTier)} plan</Badge>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Toplam Sayfa" value={formatNumber(stats.totalPages)} description={`${stats.publishedPages} yayında`} icon={<FileText className="h-5 w-5" />} />
        <StatCard title="Okuyucu Oturumu" value={formatNumber(stats.totalSessions)} description={`${stats.completedSessions} tamamlandı`} icon={<Inbox className="h-5 w-5" />} />
        <StatCard title="Tamamlanma Oranı" value={`%${stats.completionRate}`} description="Tüm sayfalar" icon={<TrendingUp className="h-5 w-5" />} mono />
        <StatCard title="Ort. Okuma Süresi" value={analytics ? `${analytics.avgTimeOnPageSec} sn` : '—'} description="Oturum başına" icon={<Clock className="h-5 w-5" />} mono />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Son 14 günde okuyucu oturumları</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {analytics ? (
              <div className="flex h-48 items-end gap-1.5">
                {analytics.sessionsByDay.map((d) => (
                  <div key={d.date} className="group flex flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[10px] font-mono text-muted-foreground opacity-0 group-hover:opacity-100">{d.count}</span>
                    <div
                      className="w-full rounded-t bg-gradient-to-t from-brand to-sky transition-all"
                      style={{ height: `${Math.max(4, (d.count / maxDay) * 100)}%` }}
                      title={`${d.date}: ${d.count}`}
                    />
                    <span className="font-mono text-[9px] text-muted-foreground">{d.date.slice(8, 10)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-muted-foreground">Analitik Pro ve Kurumsal planlarda kullanılabilir.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Aylık oturum kotası</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-muted-foreground">Kullanım</span>
                <span className="font-mono">{formatNumber(stats.sessionsThisMonth)} / {formatNumber(stats.monthlySessionLimit)}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <div className="funnel-bar" style={{ width: `${quotaPct}%` }} />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-sm">
              <span className="text-muted-foreground">Oturum kredisi</span>
              <span className="font-mono font-semibold">{formatNumber(stats.sessionCredits)}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-sm">
              <span className="text-muted-foreground">Ekip üyesi</span>
              <span className="font-mono font-semibold">{stats.teamSize}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>En çok okunan sayfalar</CardTitle>
            <Link href="/dashboard/pages" className="text-xs font-medium text-primary hover:underline">Tümü</Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {analytics?.topPages.length ? analytics.topPages.map((f) => (
              <Link key={f.id} href={`/dashboard/pages/${f.id}`} className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 transition-colors hover:bg-muted">
                <span className="truncate text-sm font-medium">{f.title}</span>
                <span className="flex items-center gap-2 text-sm">
                  <span className="font-mono">{formatNumber(f.viewCount)}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                </span>
              </Link>
            )) : <p className="py-6 text-center text-sm text-muted-foreground">Henüz veri yok.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>KVKK denetim akışı</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-2">
            {analytics?.recentAuditLogs.length ? analytics.recentAuditLogs.slice(0, 6).map((l) => (
              <div key={l.id} className="flex items-center justify-between border-b border-border/60 pb-2 text-sm last:border-0 last:pb-0">
                <div>
                  <p className="font-medium">{label('auditAction', l.action)}</p>
                  <p className="text-xs text-muted-foreground">{l.user?.name ?? 'Sistem'} · {l.entityType}</p>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">{formatDateTime(l.createdAt)}</span>
              </div>
            )) : <p className="py-6 text-center text-sm text-muted-foreground">Kayıt yok.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

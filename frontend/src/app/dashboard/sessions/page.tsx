'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatDateTime, formatNumber, label, statusBadgeVariant } from '@/lib/utils';
import { useToast } from '@/lib/toast-context';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner, ErrorState, EmptyState } from '@/components/states';
import { Shield } from 'lucide-react';

interface Session {
  id: string; readerEmail: string; scrollDepthPercent: number; timeOnPageSec: number | null;
  anonymized: boolean; status: string; createdAt: string;
  page: { title: string; slug: string };
}

export default function SessionsPage() {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { setSessions(await api.sessions.list() as Session[]); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const anonymize = async (id: string) => {
    try { await api.sessions.anonymize(id); toast('Oturum anonimleştirildi', 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Okuyucu Oturumları</h1>
        <p className="text-sm text-muted-foreground">KVKK kasası — okuyucu verilerini yönetin</p>
      </div>
      {!sessions.length ? (
        <EmptyState title="Henüz oturum yok" description="Herkese açık wiki sayfalarınız okunduğunda oturumlar burada görünür." />
      ) : (
        <Card>
          <CardHeader><CardTitle>{formatNumber(sessions.length)} oturum</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sayfa</th><th>Okuyucu</th><th>Scroll</th><th>Süre</th><th>Durum</th><th>Tarih</th><th></th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium">{s.page.title}</td>
                    <td>{s.anonymized ? '—' : (s.readerEmail || 'Anonim')}</td>
                    <td className="font-mono">%{s.scrollDepthPercent}</td>
                    <td className="font-mono">{s.timeOnPageSec ?? '—'} sn</td>
                    <td><Badge variant={statusBadgeVariant(s.status)}>{label('sessionStatus', s.status)}</Badge></td>
                    <td className="text-xs text-muted-foreground">{formatDateTime(s.createdAt)}</td>
                    <td>
                      {!s.anonymized && (
                        <button onClick={() => anonymize(s.id)} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                          <Shield className="h-3 w-3" /> Anonimleştir
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

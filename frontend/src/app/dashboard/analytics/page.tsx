'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner, ErrorState } from '@/components/states';

interface HeatmapItem {
  blockId: string; type: string; content: string; position: number;
  viewCount: number; avgDwellTimeMs: number;
}
interface FunnelData {
  counts: Record<string, number>; dropOff: { stage: string; count: number; rate: number }[];
  conversionRate: number;
}

export default function AnalyticsPage() {
  const [pages, setPages] = useState<{ id: string; title: string }[]>([]);
  const [selectedPage, setSelectedPage] = useState('');
  const [heatmap, setHeatmap] = useState<HeatmapItem[]>([]);
  const [funnel, setFunnel] = useState<FunnelData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadPages = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const list = await api.pages.list() as { id: string; title: string }[];
      setPages(list);
      if (list.length && !selectedPage) setSelectedPage(list[0].id);
    } catch { setError(true); }
    finally { setLoading(false); }
  }, [selectedPage]);

  useEffect(() => { loadPages(); }, [loadPages]);

  useEffect(() => {
    if (!selectedPage) return;
    Promise.all([
      api.pages.heatmap(selectedPage),
      api.pages.funnel(selectedPage),
    ]).then(([h, f]) => {
      setHeatmap(h as HeatmapItem[]);
      setFunnel(f as FunnelData);
    }).catch(() => {});
  }, [selectedPage]);

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error) return <ErrorState onRetry={loadPages} />;

  const maxDwell = Math.max(1, ...heatmap.map((h) => h.avgDwellTimeMs));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Doküman Analitiği</h1>
        <p className="text-sm text-muted-foreground">Blok ısı haritası ve okuma hunisi — tüm planlarda</p>
      </div>

      <select
        value={selectedPage}
        onChange={(e) => setSelectedPage(e.target.value)}
        className="input-field max-w-md"
      >
        {pages.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
      </select>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Blok ısı haritası</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {heatmap.map((h) => (
              <div key={h.blockId}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="truncate">{h.content}</span>
                  <span className="font-mono text-muted-foreground">{h.viewCount} görüntüleme · {h.avgDwellTimeMs}ms</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="heatmap-bar" style={{ width: `${Math.max(4, (h.avgDwellTimeMs / maxDwell) * 100)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Okuma hunisi</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {funnel && (
              <>
                <p className="text-sm">Dönüşüm oranı: <strong>%{funnel.conversionRate}</strong></p>
                {funnel.dropOff.map((d) => (
                  <div key={d.stage}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span>{d.stage}</span>
                      <span className="font-mono">{d.count} · %{d.rate}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="funnel-bar" style={{ width: `${d.rate}%` }} />
                    </div>
                  </div>
                ))}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

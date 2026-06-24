'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, BookOpen, Copy, Trash2, ExternalLink, PenLine, Link2 } from 'lucide-react';
import { api } from '@/lib/api';
import { formatNumber, formatDate, label, statusBadgeVariant } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label as FieldLabel } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner, ErrorState, EmptyState } from '@/components/states';

interface PageItem {
  id: string; title: string; description: string; slug: string; status: string; icon: string;
  organizationId: string; themeColor: string;
  _count: { blocks: number; sessions: number; decisions: number };
  createdAt: string;
}

export default function PagesListPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [pages, setPages] = useState<PageItem[]>([]);
  const [orgId, setOrgId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const [list, settings] = await Promise.all([api.pages.list(), api.settings.get()]);
      setPages(list as PageItem[]);
      setOrgId((settings as { organization: { id: string } }).organization.id);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !orgId) return;
    setBusy(true);
    try {
      const created = await api.pages.create({ organizationId: orgId, title: title.trim(), createdById: user?.id }) as { id: string };
      toast('Sayfa oluşturuldu', 'success');
      setTitle(''); setCreating(false);
      window.location.href = `/dashboard/pages/${created.id}`;
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Sayfa oluşturulamadı', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async (id: string) => {
    try { await api.pages.duplicate(id); toast('Sayfa çoğaltıldı', 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu sayfa ve tüm okuyucu oturumları silinecek. Emin misiniz?')) return;
    try { await api.pages.delete(id); toast('Sayfa silindi', 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const copyLink = (slug: string) => {
    navigator.clipboard?.writeText(`${window.location.origin}/p/${slug}`);
    toast('Wiki bağlantısı kopyalandı', 'success');
  };

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Wiki Sayfaları</h1>
          <p className="text-sm text-muted-foreground">{pages.length} sayfa · oluşturun, düzenleyin ve yayınlayın</p>
        </div>
        <Button onClick={() => setCreating((v) => !v)}><Plus className="mr-1.5 h-4 w-4" /> Yeni Sayfa</Button>
      </div>

      {creating && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleCreate} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <FieldLabel htmlFor="title">Sayfa başlığı</FieldLabel>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Örn: Ürün Yol Haritası 2026" autoFocus required />
              </div>
              <Button type="submit" disabled={busy}>{busy ? 'Oluşturuluyor...' : 'Oluştur ve düzenle'}</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {!pages.length ? (
        <EmptyState
          title="Henüz wiki sayfası yok"
          description="İlk sayfanızı oluşturarak bilgi merkezinizi kurmaya başlayın."
          action={<Button onClick={() => setCreating(true)}><Plus className="mr-1.5 h-4 w-4" /> Sayfa oluştur</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pages.map((p) => (
            <Card key={p.id} className="flex flex-col">
              <CardContent className="flex flex-1 flex-col pt-6">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg text-xl" style={{ backgroundColor: `${p.themeColor}1a` }}>
                    {p.icon || '📄'}
                  </div>
                  <Badge variant={statusBadgeVariant(p.status)}>{label('pageStatus', p.status)}</Badge>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold leading-snug">{p.title}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">{p.description || 'Açıklama eklenmedi.'}</p>
                <div className="mt-4 flex items-center gap-4 font-mono text-xs text-muted-foreground">
                  <span>{p._count.blocks} blok</span>
                  <span>{formatNumber(p._count.sessions)} oturum</span>
                  <span>{p._count.decisions} karar</span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">Oluşturuldu: {formatDate(p.createdAt)}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/dashboard/pages/${p.id}`} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted">
                    <PenLine className="h-3.5 w-3.5" /> Düzenle
                  </Link>
                  <button onClick={() => copyLink(p.slug)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted" title="Bağlantıyı kopyala">
                    <Link2 className="h-3.5 w-3.5" />
                  </button>
                  <a href={`/p/${p.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted" title="Önizle">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button onClick={() => handleDuplicate(p.id)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted" title="Çoğalt">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10" title="Sil">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

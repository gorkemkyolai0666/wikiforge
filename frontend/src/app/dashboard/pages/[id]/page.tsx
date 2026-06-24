'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Plus, Trash2, ChevronUp, ChevronDown, ExternalLink, Save } from 'lucide-react';
import { api } from '@/lib/api';
import { label } from '@/lib/utils';
import { useToast } from '@/lib/toast-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label as FieldLabel } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner, ErrorState } from '@/components/states';

const BLOCK_TYPES = [
  'heading1', 'heading2', 'heading3', 'paragraph', 'bullet', 'numbered',
  'quote', 'code', 'callout', 'divider', 'toggle',
];

interface Block { id: string; type: string; content: string; position: number; }
interface PageData {
  id: string; title: string; description: string; slug: string; status: string;
  themeColor: string; excerpt: string; kvkkRequired: boolean; kvkkConsentText: string;
  blocks: Block[];
}

export default function PageEditorPage() {
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  const [page, setPage] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { setPage(await api.pages.get(id) as PageData); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const patch = (updates: Partial<PageData>) => setPage((p) => (p ? { ...p, ...updates } : p));

  const saveMeta = async () => {
    if (!page) return;
    setSaving(true);
    try {
      await api.pages.update(id, {
        title: page.title, description: page.description, themeColor: page.themeColor,
        excerpt: page.excerpt, kvkkRequired: page.kvkkRequired, kvkkConsentText: page.kvkkConsentText,
      });
      toast('Sayfa kaydedildi', 'success');
    } catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
    finally { setSaving(false); }
  };

  const setStatus = async (status: string) => {
    try { await api.pages.update(id, { status }); patch({ status }); toast(`Sayfa ${label('pageStatus', status).toLowerCase()}`, 'success'); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const addBlock = async (type: string) => {
    try {
      await api.blocks.create({ pageId: id, type, content: type.startsWith('heading') ? 'Yeni başlık' : 'Yeni içerik' });
      load();
    } catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const updateBlock = async (block: Block, content: string) => {
    try { await api.blocks.update(block.id, { content }); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const deleteBlock = async (blockId: string) => {
    if (!confirm('Blok silinsin mi?')) return;
    try { await api.blocks.delete(blockId); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const moveBlock = async (index: number, dir: -1 | 1) => {
    if (!page) return;
    const arr = [...page.blocks];
    const j = index + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[index], arr[j]] = [arr[j], arr[index]];
    patch({ blocks: arr });
    try {
      await api.blocks.reorder(id, arr.map((b, i) => ({ id: b.id, position: i })));
    } catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); load(); }
  };

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error || !page) return <ErrorState onRetry={load} />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/pages" className="rounded-lg border border-border p-2 hover:bg-muted"><ArrowLeft className="h-4 w-4" /></Link>
          <div>
            <h1 className="font-display text-2xl font-bold">{page.title}</h1>
            <p className="text-sm text-muted-foreground">Blok editörü</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={page.status === 'published' ? 'default' : 'secondary'}>{label('pageStatus', page.status)}</Badge>
          {page.status !== 'published' && (
            <Button size="sm" onClick={() => setStatus('published')}>Yayınla</Button>
          )}
          <a href={`/p/${page.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted">
            <ExternalLink className="h-4 w-4" /> Önizle
          </a>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Sayfa ayarları</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div><FieldLabel>Başlık</FieldLabel><Input value={page.title} onChange={(e) => patch({ title: e.target.value })} /></div>
          <div><FieldLabel>Açıklama</FieldLabel><Input value={page.description} onChange={(e) => patch({ description: e.target.value })} /></div>
          <div><FieldLabel>Özet</FieldLabel><Input value={page.excerpt} onChange={(e) => patch({ excerpt: e.target.value })} /></div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={page.kvkkRequired} onChange={(e) => patch({ kvkkRequired: e.target.checked })} />
            KVKK onayı zorunlu
          </label>
          <Button onClick={saveMeta} disabled={saving}><Save className="mr-1.5 h-4 w-4" />{saving ? 'Kaydediliyor...' : 'Kaydet'}</Button>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        {BLOCK_TYPES.map((t) => (
          <Button key={t} variant="outline" size="sm" onClick={() => addBlock(t)}>
            <Plus className="mr-1 h-3 w-3" /> {label('blockType', t)}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {page.blocks.map((block, i) => (
          <div key={block.id} className="block-editor group relative border-l-2 border-transparent pl-2 hover:border-primary">
            <div className="absolute -left-10 top-2 hidden flex-col gap-1 group-hover:flex">
              <button onClick={() => moveBlock(i, -1)} className="rounded border border-border p-1 hover:bg-muted" aria-label="Yukarı"><ChevronUp className="h-3 w-3" /></button>
              <button onClick={() => moveBlock(i, 1)} className="rounded border border-border p-1 hover:bg-muted" aria-label="Aşağı"><ChevronDown className="h-3 w-3" /></button>
            </div>
            <div className="mb-1 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase text-muted-foreground">{label('blockType', block.type)}</span>
              <button onClick={() => deleteBlock(block.id)} className="text-destructive opacity-0 group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            {block.type === 'divider' ? (
              <hr className="border-border" />
            ) : (
              <textarea
                className="input-field min-h-[60px] resize-y font-display"
                value={block.content}
                onChange={(e) => {
                  const v = e.target.value;
                  patch({ blocks: page.blocks.map((b) => (b.id === block.id ? { ...b, content: v } : b)) });
                }}
                onBlur={(e) => updateBlock(block, e.target.value)}
                rows={block.type === 'code' ? 4 : 2}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

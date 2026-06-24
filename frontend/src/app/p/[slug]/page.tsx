'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { BookOpen, Loader2, CheckCircle2 } from 'lucide-react';

interface Block { id: string; type: string; content: string; position: number; }
interface PublicPage {
  id: string; title: string; description: string; themeColor: string; excerpt: string;
  kvkkRequired: boolean; kvkkConsentText: string;
  organization: { name: string; brandingRemoved: boolean };
  blocks: Block[];
}

const API = process.env.NEXT_PUBLIC_API_URL;

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'heading1': return <h1 className="font-display text-3xl font-bold">{block.content}</h1>;
    case 'heading2': return <h2 className="font-display text-2xl font-semibold">{block.content}</h2>;
    case 'heading3': return <h3 className="font-display text-xl font-semibold">{block.content}</h3>;
    case 'bullet': return <li className="ml-4 list-disc">{block.content}</li>;
    case 'numbered': return <li className="ml-4 list-decimal">{block.content}</li>;
    case 'quote': return <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">{block.content}</blockquote>;
    case 'code': return <pre className="overflow-x-auto rounded-lg bg-muted p-4 font-mono text-sm">{block.content}</pre>;
    case 'callout': return <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm">{block.content}</div>;
    case 'divider': return <hr className="border-border" />;
    default: return <p className="leading-relaxed">{block.content}</p>;
  }
}

export default function PublicWikiPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [page, setPage] = useState<PublicPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [done, setDone] = useState(false);
  const sessionId = useRef(`sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const blockTimes = useRef<Record<string, number>>({});
  const blockEnter = useRef<number>(Date.now());
  const startRef = useRef(Date.now());
  const trackedStages = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!API) { setLoadError('NEXT_PUBLIC_API_URL yapılandırılmamış'); setLoading(false); return; }
    fetch(`${API}/public/pages/${slug}`)
      .then(async (r) => {
        if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.message || 'Sayfa yüklenemedi'); }
        return r.json();
      })
      .then((d: PublicPage) => {
        setPage(d);
        if (!d.kvkkRequired) setAccepted(true);
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : 'Hata'))
      .finally(() => setLoading(false));
  }, [slug]);

  const trackFunnel = useCallback(async (stage: string) => {
    if (!API || trackedStages.current.has(stage)) return;
    trackedStages.current.add(stage);
    fetch(`${API}/public/pages/${slug}/funnel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: sessionId.current, stage }),
    }).catch(() => {});
  }, [slug]);

  useEffect(() => {
    if (accepted && page) trackFunnel('viewed');
  }, [accepted, page, trackFunnel]);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const pct = Math.round((el.scrollTop / (el.scrollHeight - el.clientHeight || 1)) * 100);
      if (pct >= 25) trackFunnel('scroll_25');
      if (pct >= 50) trackFunnel('scroll_50');
      if (pct >= 75) trackFunnel('scroll_75');
      if (pct >= 95) trackFunnel('scroll_100');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [trackFunnel]);

  useEffect(() => {
    if (!accepted) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          blockEnter.current = Date.now();
          const bid = entry.target.getAttribute('data-block-id');
          if (bid) {
            const prev = blockTimes.current[bid] ?? 0;
            blockTimes.current[bid] = prev;
          }
        } else {
          const bid = entry.target.getAttribute('data-block-id');
          if (bid) blockTimes.current[bid] = (blockTimes.current[bid] ?? 0) + (Date.now() - blockEnter.current);
        }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-block-id]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [accepted, page]);

  const finishReading = async () => {
    if (!API || !page) return;
    const scrollDepth = Math.min(100, Math.round(
      (document.documentElement.scrollTop / (document.documentElement.scrollHeight - document.documentElement.clientHeight || 1)) * 100,
    ));
    const engagements = Object.entries(blockTimes.current).map(([blockId, dwellTimeMs]) => ({ blockId, dwellTimeMs }));
    try {
      await fetch(`${API}/public/pages/${slug}/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kvkkConsent: consent,
          scrollDepthPercent: scrollDepth,
          timeOnPageSec: Math.round((Date.now() - startRef.current) / 1000),
          sessionId: sessionId.current,
          engagements,
        }),
      });
      setDone(true);
    } catch {
      setDone(true);
    }
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  );
  if (loadError) return (
    <div className="flex min-h-screen items-center justify-center p-6 text-center"><p className="text-destructive">{loadError}</p></div>
  );
  if (!page) return null;

  const accent = page.themeColor || '#5148d7';

  if (!accepted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-xl border border-border bg-card p-8 shadow-card-soft">
          <BookOpen className="h-10 w-10 text-primary" style={{ color: accent }} />
          <h1 className="mt-4 font-display text-2xl font-bold">{page.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{page.description}</p>
          {page.kvkkRequired && (
            <label className="mt-6 flex items-start gap-3 text-sm">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
              <span>{page.kvkkConsentText}</span>
            </label>
          )}
          <button
            onClick={() => setAccepted(true)}
            disabled={page.kvkkRequired && !consent}
            className="mt-6 w-full rounded-lg px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: accent }}
          >
            Okumaya başla
          </button>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <CheckCircle2 className="h-12 w-12 text-success" />
        <h2 className="font-display text-2xl font-bold">Okuma tamamlandı</h2>
        <p className="text-muted-foreground">{page.excerpt || 'Teşekkürler!'}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" style={{ color: accent }} />
            <span className="font-display font-semibold">{page.title}</span>
          </div>
          {!page.organization.brandingRemoved && (
            <span className="text-xs text-muted-foreground">{page.organization.name} · WikiForge</span>
          )}
        </div>
      </header>
      <article className="mx-auto max-w-3xl px-4 py-10">
        {page.blocks.map((block) => (
          <div key={block.id} data-block-id={block.id} className="mb-4">
            <BlockView block={block} />
          </div>
        ))}
        <button
          onClick={finishReading}
          className="mt-8 rounded-lg px-6 py-3 text-sm font-semibold text-white"
          style={{ backgroundColor: accent }}
        >
          Okumayı tamamla
        </button>
      </article>
    </div>
  );
}

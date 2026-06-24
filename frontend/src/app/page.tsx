import Link from 'next/link';
import {
  BookOpen, GitBranch, ShieldCheck, BarChart3, ArrowRight,
  Check, Sparkles, Globe, Layers,
} from 'lucide-react';

const mutations = [
  {
    icon: GitBranch,
    title: 'Yerleşik karar kaydı + onay iş akışları',
    desc: 'Notion karar yönetimini desteklemez. WikiForge\'da çok adımlı onay pipeline\'ı tüm planlarda açık.',
  },
  {
    icon: BarChart3,
    title: 'Blok düzeyinde okuma analitiği',
    desc: 'Okuyucu ısı haritası, scroll derinliği ve sayfa hunisi — Notion Enterprise\'a kilitli özellikler burada ücretsiz.',
  },
  {
    icon: ShieldCheck,
    title: 'KVKK uyumlu veri kasası',
    desc: 'Denetim izi, saklama politikaları, otomatik PII redaksiyonu ve tek tıkla anonimleştirme.',
  },
];

const features = [
  'Hiyerarşik wiki sayfaları', '11 blok tipi editör', 'Karar kaydı (ADR)',
  'Onay iş akışları', 'Okuyucu oturumu takibi', 'Ekip rolleri',
  'Açık/Koyu tema', 'Herkese açık wiki sayfaları', 'Mobil uyumlu',
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-gradient text-white shadow-brand-glow">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight">WikiForge</span>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground sm:flex">
            <a href="#ozellikler" className="hover:text-foreground">Özellikler</a>
            <Link href="/pricing" className="hover:text-foreground">Fiyatlandırma</Link>
            <Link href="/login" className="hover:text-foreground">Giriş</Link>
          </nav>
          <Link href="/register" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-brand-deep">
            Ücretsiz Başla <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <section className="hero-mesh">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Notion&apos;a Türkiye&apos;den güçlü alternatif
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Kurumsal bilgi merkezi,<br />
              <span className="bg-brand-gradient bg-clip-text text-transparent">karar odaklı wiki</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Teknoloji ekipleri için yapılandırılmış dokümantasyon, yerleşik karar kaydı,
              okuma analitiği ve KVKK uyumlu veri yönetimi — hepsi tek platformda.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/register" className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-brand-glow transition-colors hover:bg-brand-deep">
                Ücretsiz hesap aç <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/p/urun-yol-haritasi-2026" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-6 py-3 text-base font-semibold text-foreground transition-colors hover:bg-muted">
                Canlı demo wiki <Globe className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-4 font-mono text-xs text-muted-foreground">Kredi kartı gerekmez · Ücretsiz planda 10 sayfa & aylık 500 okuyucu oturumu</p>
          </div>
        </div>
      </section>

      <section id="ozellikler" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-center text-3xl font-bold">Üç kritik mutasyon</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">Notion&apos;un bilinen kısıtlarını çözen, yüksek değerli özellikler</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {mutations.map((m) => (
            <div key={m.title} className="surface-card p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <m.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold">{m.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/30 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {features.map((f) => (
              <span key={f} className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-success" /> {f}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <Layers className="mx-auto h-10 w-10 text-primary" />
        <h2 className="mt-4 font-display text-3xl font-bold">Ekip bilgisini merkezileştirin</h2>
        <p className="mx-auto mt-3 max-w-lg text-muted-foreground">Ürün yol haritaları, teknik kararlar ve süreç dokümantasyonu — hepsi WikiForge&apos;da.</p>
        <Link href="/register" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-3 font-semibold text-primary-foreground hover:bg-brand-deep">
          Hemen başlayın <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © 2026 WikiForge · Kurumsal bilgi merkezi platformu
      </footer>
    </div>
  );
}

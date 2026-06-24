import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export function formatDate(d: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
}
export function formatDateTime(d: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d));
}
export function formatNumber(v: number, d = 0) {
  return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
}
export function formatCurrency(v: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(v);
}

const maps: Record<string, Record<string, string>> = {
  userRole: { admin: 'Yönetici', editor: 'Editör', analyst: 'Analist', viewer: 'İzleyici' },
  pageStatus: { draft: 'Taslak', published: 'Yayında', archived: 'Arşivlendi' },
  formStatus: { draft: 'Taslak', published: 'Yayında', archived: 'Arşivlendi' },
  blockType: {
    heading1: 'Başlık 1', heading2: 'Başlık 2', heading3: 'Başlık 3',
    paragraph: 'Paragraf', bullet: 'Madde', numbered: 'Numaralı', quote: 'Alıntı',
    code: 'Kod', callout: 'Callout', divider: 'Ayırıcı', toggle: 'Toggle',
  },
  sessionStatus: { partial: 'Yarım', completed: 'Tamamlandı' },
  decisionStatus: { proposed: 'Önerildi', in_review: 'İncelemede', approved: 'Onaylandı', rejected: 'Reddedildi' },
  approvalStatus: { pending: 'Bekliyor', approved: 'Onaylandı', rejected: 'Reddedildi' },
  planTier: { free: 'Ücretsiz', pro: 'Pro', business: 'Kurumsal' },
  auditAction: {
    'page.created': 'Sayfa oluşturuldu', 'page.published': 'Sayfa yayınlandı', 'page.archived': 'Sayfa arşivlendi',
    'page.deleted': 'Sayfa silindi', 'page.duplicated': 'Sayfa çoğaltıldı',
    'decision.created': 'Karar oluşturuldu', 'session.anonymized': 'Oturum anonimleştirildi',
  },
};
export function label(map: keyof typeof maps, key: string) { return maps[map]?.[key] || key; }

export function statusBadgeVariant(status: string): 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline' {
  const map: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline'> = {
    published: 'success', completed: 'success', approved: 'success',
    draft: 'secondary', proposed: 'secondary', partial: 'warning',
    in_review: 'warning', archived: 'destructive', rejected: 'destructive', closed: 'destructive',
  };
  return map[status] || 'outline';
}

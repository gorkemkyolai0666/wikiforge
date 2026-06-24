export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = 'ApiError'; }
}

function getApiUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error('NEXT_PUBLIC_API_URL yapılandırılmamış');
  return url;
}

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('wikiforge_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${getApiUrl()}${endpoint}`, { ...options, headers });
  if (response.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('wikiforge_token');
    localStorage.removeItem('wikiforge_user');
    window.location.href = '/login';
    throw new ApiError(401, 'Oturum süresi doldu');
  }
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'Bir hata oluştu' }));
    throw new ApiError(response.status, err.message || `HTTP ${response.status}`);
  }
  if (response.status === 204) return null;
  return response.json();
}

function crud(base: string) {
  return {
    list: () => fetchAPI(base),
    get: (id: string) => fetchAPI(`${base}/${id}`),
    create: (data: Record<string, unknown>) => fetchAPI(base, { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) => fetchAPI(`${base}/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`${base}/${id}`, { method: 'DELETE' }),
  };
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (data: Record<string, unknown>) =>
      fetchAPI('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    me: () => fetchAPI('/auth/me'),
  },
  dashboard: {
    stats: () => fetchAPI('/dashboard/stats'),
    analytics: () => fetchAPI('/dashboard/analytics'),
  },
  pages: {
    ...crud('/pages'),
    tree: () => fetchAPI('/pages/tree'),
    duplicate: (id: string) => fetchAPI(`/pages/${id}/duplicate`, { method: 'POST' }),
    funnel: (pageId: string) => fetchAPI(`/pages/funnel?pageId=${pageId}`),
    heatmap: (pageId: string) => fetchAPI(`/pages/heatmap?pageId=${pageId}`),
  },
  blocks: {
    byPage: (pageId: string) => fetchAPI(`/blocks?pageId=${pageId}`),
    create: (data: Record<string, unknown>) => fetchAPI('/blocks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) => fetchAPI(`/blocks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/blocks/${id}`, { method: 'DELETE' }),
    reorder: (pageId: string, items: { id: string; position: number }[]) =>
      fetchAPI('/blocks/reorder', { method: 'POST', body: JSON.stringify({ pageId, items }) }),
  },
  decisions: {
    list: (organizationId?: string) =>
      fetchAPI(organizationId ? `/decisions?organizationId=${organizationId}` : '/decisions'),
    get: (id: string) => fetchAPI(`/decisions/${id}`),
    create: (data: Record<string, unknown>) => fetchAPI('/decisions', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) => fetchAPI(`/decisions/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/decisions/${id}`, { method: 'DELETE' }),
    addApprovalStep: (data: Record<string, unknown>) =>
      fetchAPI('/decisions/approval-steps', { method: 'POST', body: JSON.stringify(data) }),
    review: (data: Record<string, unknown>) =>
      fetchAPI('/decisions/review', { method: 'POST', body: JSON.stringify(data) }),
  },
  sessions: {
    list: (pageId?: string) =>
      fetchAPI(pageId ? `/page-sessions?pageId=${pageId}` : '/page-sessions'),
    get: (id: string) => fetchAPI(`/page-sessions/${id}`),
    anonymize: (id: string) => fetchAPI(`/page-sessions/${id}/anonymize`, { method: 'POST' }),
    delete: (id: string) => fetchAPI(`/page-sessions/${id}`, { method: 'DELETE' }),
  },
  team: crud('/team-members'),
  audit: { list: () => fetchAPI('/audit-logs') },
  settings: {
    get: () => fetchAPI('/settings'),
    update: (data: Record<string, unknown>) => fetchAPI('/settings', { method: 'PATCH', body: JSON.stringify(data) }),
    addCredits: (amount: number) => fetchAPI('/settings/credits', { method: 'POST', body: JSON.stringify({ amount }) }),
  },
  public: {
    getPage: (slug: string) => fetchAPI(`/public/pages/${slug}`),
    trackFunnel: (slug: string, data: Record<string, unknown>) =>
      fetchAPI(`/public/pages/${slug}/funnel`, { method: 'POST', body: JSON.stringify(data) }),
    trackSession: (slug: string, data: Record<string, unknown>) =>
      fetchAPI(`/public/pages/${slug}/track`, { method: 'POST', body: JSON.stringify(data) }),
  },
};

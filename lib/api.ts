const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) throw new Error(`API ${path}: ${res.status}`);
  return res.json() as Promise<T>;
}

// Dashboard
export interface DashboardStats {
  walletsCount: number;
  activeWalletsCount: number;
  positionsCount: number;
  tradesCopied: number;
  tradesCopiedLast7Days: number;
  tradesSkipped: number;
  tradesFailed: number;
  tradesPending: number;
  totalTrades: number;
  copyRatePercent: number;
  failRatePercent: number;
  lastCopyLatencyMs?: number | null;
  avgCopyLatencyMs?: number | null;
  lastFetchLatencyMs?: number | null;
  lastExecutionLatencyMs?: number | null;
  avgFetchLatencyMs?: number | null;
  avgExecutionLatencyMs?: number | null;
}

export interface RecentTradeDto {
  id: string;
  tradeId: string;
  walletLabel: string | null;
  wallet: string;
  marketId: string;
  tokenId: string;
  slug?: string | null;
  side: string;
  size: string;
  executedSize?: string | null;
  price: string;
  status: string;
  reason?: string;
  createdAt: string;
  latencyMs?: number | null;
  fetchLatencyMs?: number | null;
  executionLatencyMs?: number | null;
}

export interface WeeklyReportDto {
  weekStart: string;
  weekEnd: string;
  tradesCopied: number;
  tradesSkipped: number;
  tradesFailed: number;
  totalTrades: number;
  copyRatePercent: number;
  byWallet: { wallet: string; label?: string; copied: number; skipped: number; failed: number }[];
}

export interface LeaderComparisonDto {
  wallet: string;
  label?: string;
  copied: number;
  skipped: number;
  failed: number;
  totalSignals: number;
  copyRatePercent: number;
  failRatePercent: number;
}

export interface ComparativeAnalysisDto {
  bot: { totalCopied: number; totalSkipped: number; totalFailed: number; copyRatePercent: number };
  leaders: LeaderComparisonDto[];
}

export interface PerformanceAlertDto {
  id: string;
  type: string;
  severity: string;
  message: string;
  metadata?: Record<string, unknown>;
  read: boolean;
  createdAt: string;
}

export interface FollowedWalletDto {
  id: string;
  wallet: string;
  label?: string;
  isActive: boolean;
  lastTradeId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProxyWalletResponse {
  username: string;
  proxyWallet: string | null;
}

export const api = {
  getStats: () => fetchApi<DashboardStats>('/dashboard/stats'),
  getRecentTrades: (limit?: number, onlyCopied?: boolean) => {
    const params = new URLSearchParams();
    if (limit != null) params.set('limit', String(limit));
    if (onlyCopied === true) params.set('onlyCopied', 'true');
    const qs = params.toString();
    return fetchApi<RecentTradeDto[]>(qs ? `/dashboard/recent-trades?${qs}` : '/dashboard/recent-trades');
  },
  getWeeklyReports: (weeks?: number) =>
    fetchApi<WeeklyReportDto[]>(weeks ? `/dashboard/reports/weekly?weeks=${weeks}` : '/dashboard/reports/weekly'),
  getComparativeAnalysis: () => fetchApi<ComparativeAnalysisDto>('/dashboard/analysis/compare'),
  getAlerts: (unreadOnly?: boolean) =>
    fetchApi<PerformanceAlertDto[]>(unreadOnly ? '/alerts?unreadOnly=true' : '/alerts'),
  markAlertRead: (id: string) => fetchApi<PerformanceAlertDto>(`/alerts/${id}/read`, { method: 'PATCH' }),
  markAllAlertsRead: () => fetchApi<{ count: number }>('/alerts/read-all', { method: 'PATCH' }),
  // Polymarket proxy wallet (resolve username → wallet)
  getProxyWallet: (username: string) =>
    fetchApi<ProxyWalletResponse>(`/polymarket/proxy-wallet/${encodeURIComponent(username.trim())}`),
  // Followers (followed wallets)
  getWallets: () => fetchApi<FollowedWalletDto[]>('/wallets'),
  addWallet: (wallet: string, label?: string) =>
    fetchApi<FollowedWalletDto>('/wallets', {
      method: 'POST',
      body: JSON.stringify({ wallet: wallet.trim(), label: label?.trim() || undefined }),
    }),
  updateWallet: (id: string, data: { label?: string; isActive?: boolean }) =>
    fetchApi<FollowedWalletDto>(`/wallets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  removeWallet: (id: string) => fetchApi<{ ok: boolean }>(`/wallets/${id}`, { method: 'DELETE' }),
  removeWalletByAddress: (wallet: string) =>
    fetchApi<{ ok: boolean }>(`/wallets/by-wallet/${encodeURIComponent(wallet)}`, { method: 'DELETE' }),
};

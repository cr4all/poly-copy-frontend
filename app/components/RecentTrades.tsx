"use client";

import { useEffect, useState } from "react";
import { api, type RecentTradeDto } from "@/lib/api";

const POLL_MS = 8000;

/** Show your executed size without trailing zeros / excess decimals */
function formatSize(value: string | null | undefined): string {
  if (value == null || value === "") return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return value;
  return n % 1 === 0 ? String(n) : Number(n.toFixed(4)).toString();
}

const statusColors: Record<string, string> = {
  COPIED: "text-emerald-400",
  SKIPPED: "text-amber-400",
  FAILED: "text-red-400",
  PENDING: "text-zinc-400",
};

export function RecentTrades() {
  const [trades, setTrades] = useState<RecentTradeDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchTrades = async () => {
      try {
        const data = await api.getRecentTrades(15, true);
        if (!cancelled) setTrades(data);
        setError(null);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load trades");
      }
    };
    fetchTrades();
    const interval = setInterval(fetchTrades, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
        <h2 className="font-semibold text-zinc-200">My trades</h2>
        <span className="text-xs text-zinc-500">Refreshes every 8s · copied only</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-zinc-500 border-b border-zinc-800">
              <th className="px-4 py-2 font-medium">Time</th>
              <th className="px-4 py-2 font-medium">Username</th>
              <th className="px-4 py-2 font-medium">Proxy wallet</th>
              <th className="px-4 py-2 font-medium">Slug</th>
              <th className="px-4 py-2 font-medium">Token ID</th>
              <th className="px-4 py-2 font-medium">Side</th>
              <th className="px-4 py-2 font-medium">Size</th>
              <th className="px-4 py-2 font-medium">Price</th>
              <th className="px-4 py-2 font-medium" title="Execution latency (order sent) ms">
                Latency
              </th>
            </tr>
          </thead>
          <tbody>
            {trades.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-zinc-500">
                  No copied trades yet
                </td>
              </tr>
            )}
            {trades.map((t) => (
              <tr key={t.id} className="border-b border-zinc-800/80 hover:bg-zinc-800/30">
                <td className="px-4 py-2 text-zinc-400 font-mono text-xs">
                  {new Date(t.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-2 text-zinc-200">
                  {t.walletLabel ?? "—"}
                </td>
                <td className="px-4 py-2 font-mono text-xs truncate max-w-[140px]" title={t.wallet}>
                  {t.wallet}
                </td>
                <td className="px-4 py-2 text-zinc-400 text-xs truncate max-w-[160px]" title={t.slug ?? ""}>
                  {t.slug ?? "—"}
                </td>
                <td className="px-4 py-2 font-mono text-xs truncate max-w-[120px]" title={t.tokenId}>
                  {t.tokenId}
                </td>
                <td className="px-4 py-2">{t.side}</td>
                <td className="px-4 py-2 font-mono">
                  {formatSize(t.executedSize ?? t.size)}
                </td>
                <td className="px-4 py-2 font-mono">{formatSize(t.price)}</td>
                <td className="px-4 py-2 font-mono text-xs text-zinc-400" title="Execution latency (order sent)">
                  {t.executionLatencyMs != null ? `${t.executionLatencyMs} ms` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

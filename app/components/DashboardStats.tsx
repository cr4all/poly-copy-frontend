"use client";

import { useEffect, useState } from "react";
import { api, type DashboardStats } from "@/lib/api";

const POLL_MS = 5000;

function StatCard({
  label,
  value,
  sub,
  variant = "default",
}: {
  label: string;
  value: string | number;
  sub?: string;
  variant?: "default" | "success" | "warn" | "danger";
}) {
  const colors =
    variant === "success"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
      : variant === "warn"
        ? "border-amber-500/40 bg-amber-500/10 text-amber-400"
        : variant === "danger"
          ? "border-red-500/40 bg-red-500/10 text-red-400"
          : "border-zinc-700 bg-zinc-800/50 text-zinc-200";
  return (
    <div className={`rounded-xl border p-4 ${colors}`}>
      <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-1">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      {sub != null && <p className="text-xs text-zinc-500 mt-1">{sub}</p>}
    </div>
  );
}

export function DashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchStats = async () => {
      try {
        const data = await api.getStats();
        if (!cancelled) setStats(data);
        setError(null);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load stats");
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, POLL_MS);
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
  if (!stats) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 animate-pulse">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="rounded-xl border border-zinc-700 bg-zinc-800/50 h-24" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-zinc-500">
        Updates every 5s · Copied = orders we sent; portfolio may show fewer (filled/recent only)
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Followers" value={stats.walletsCount} sub={`${stats.activeWalletsCount} active`} />
        <StatCard label="Positions" value={stats.positionsCount} />
        <StatCard
          label="My trades (COPIED)"
          value={stats.tradesCopied}
          sub={`${stats.copyRatePercent}% rate · ${stats.tradesCopiedLast7Days ?? 0} last 7d (≈ portfolio)`}
          variant="success"
        />
        <StatCard
          label="Avg exec"
          value={stats.avgExecutionLatencyMs != null ? `${stats.avgExecutionLatencyMs} ms` : "—"}
        />
        <StatCard label="Skipped" value={stats.tradesSkipped} variant="warn" />
        <StatCard label="Failed" value={stats.tradesFailed} sub={`${stats.failRatePercent}% rate`} variant="danger" />
      </div>
    </div>
  );
}

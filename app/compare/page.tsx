"use client";

import { useEffect, useState } from "react";
import { api, type ComparativeAnalysisDto } from "@/lib/api";

export default function ComparePage() {
  const [data, setData] = useState<ComparativeAnalysisDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getComparativeAnalysis();
        if (!cancelled) setData(res);
        setError(null);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load analysis");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-zinc-800 rounded animate-pulse" />
        <div className="rounded-xl border border-zinc-700 bg-zinc-800/50 h-64 animate-pulse" />
      </div>
    );
  }

  const { bot, leaders } = data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Comparative analysis</h1>
        <p className="text-zinc-500 mt-1">Bot vs copied traders (leaders)</p>
      </div>

      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6">
        <h2 className="text-lg font-semibold text-emerald-400 mb-4">Bot (aggregate)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Copied</p>
            <p className="text-xl font-semibold text-emerald-400">{bot.totalCopied}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Skipped</p>
            <p className="text-xl font-semibold text-amber-400">{bot.totalSkipped}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Failed</p>
            <p className="text-xl font-semibold text-red-400">{bot.totalFailed}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Copy rate</p>
            <p className="text-xl font-semibold text-zinc-200">{bot.copyRatePercent}%</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <h2 className="px-4 py-3 border-b border-zinc-800 font-semibold text-zinc-200">
          By leader (copied trader)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-zinc-500 border-b border-zinc-800 bg-zinc-800/50">
                <th className="px-4 py-3 font-medium">Wallet / Label</th>
                <th className="px-4 py-3 font-medium">Signals</th>
                <th className="px-4 py-3 font-medium">Copied</th>
                <th className="px-4 py-3 font-medium">Skipped</th>
                <th className="px-4 py-3 font-medium">Failed</th>
                <th className="px-4 py-3 font-medium">Copy rate</th>
                <th className="px-4 py-3 font-medium">Fail rate</th>
              </tr>
            </thead>
            <tbody>
              {leaders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                    No leader data yet. Add followed wallets to start.
                  </td>
                </tr>
              )}
              {leaders.map((l) => (
                <tr key={l.wallet} className="border-b border-zinc-800/80 hover:bg-zinc-800/30">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-zinc-400">{l.wallet.slice(0, 10)}…</span>
                    {l.label && (
                      <span className="ml-2 text-zinc-300">{l.label}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{l.totalSignals}</td>
                  <td className="px-4 py-3 text-emerald-400">{l.copied}</td>
                  <td className="px-4 py-3 text-amber-400">{l.skipped}</td>
                  <td className="px-4 py-3 text-red-400">{l.failed}</td>
                  <td className="px-4 py-3 text-zinc-300">{l.copyRatePercent}%</td>
                  <td className="px-4 py-3 text-zinc-300">{l.failRatePercent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

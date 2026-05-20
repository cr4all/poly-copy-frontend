"use client";

import { useEffect, useState } from "react";
import { api, type WeeklyReportDto } from "@/lib/api";

export default function ReportsPage() {
  const [reports, setReports] = useState<WeeklyReportDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weeks, setWeeks] = useState(12);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.getWeeklyReports(weeks);
        if (!cancelled) setReports(data);
        setError(null);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load reports");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [weeks]);

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Weekly performance reports</h1>
          <p className="text-zinc-500 mt-1">Aggregated stats by week</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-zinc-400">Weeks</label>
          <select
            value={weeks}
            onChange={(e) => setWeeks(Number(e.target.value))}
            className="rounded-lg border border-zinc-600 bg-zinc-800 text-zinc-200 px-3 py-1.5 text-sm"
          >
            {[4, 8, 12, 24, 52].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-zinc-700 bg-zinc-800/50 h-64 animate-pulse" />
      ) : (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-zinc-500 border-b border-zinc-800 bg-zinc-800/50">
                  <th className="px-4 py-3 font-medium">Week</th>
                  <th className="px-4 py-3 font-medium">Copied</th>
                  <th className="px-4 py-3 font-medium">Skipped</th>
                  <th className="px-4 py-3 font-medium">Failed</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Copy rate</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.weekStart} className="border-b border-zinc-800/80 hover:bg-zinc-800/30">
                    <td className="px-4 py-3 font-mono text-zinc-300">
                      {r.weekStart} – {r.weekEnd}
                    </td>
                    <td className="px-4 py-3 text-emerald-400">{r.tradesCopied}</td>
                    <td className="px-4 py-3 text-amber-400">{r.tradesSkipped}</td>
                    <td className="px-4 py-3 text-red-400">{r.tradesFailed}</td>
                    <td className="px-4 py-3 text-zinc-300">{r.totalTrades}</td>
                    <td className="px-4 py-3 text-zinc-300">{r.copyRatePercent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {reports.length === 0 && (
            <div className="px-4 py-8 text-center text-zinc-500">No data for selected period.</div>
          )}
        </div>
      )}
    </div>
  );
}

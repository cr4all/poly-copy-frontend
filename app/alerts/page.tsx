"use client";

import { useEffect, useState } from "react";
import { api, type PerformanceAlertDto } from "@/lib/api";

const severityStyles: Record<string, string> = {
  INFO: "border-sky-500/40 bg-sky-500/10 text-sky-400",
  WARNING: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  CRITICAL: "border-red-500/40 bg-red-500/10 text-red-400",
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<PerformanceAlertDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const fetchAlerts = async () => {
    try {
      const data = await api.getAlerts(unreadOnly);
      setAlerts(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load alerts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [unreadOnly]);

  const handleMarkRead = async (id: string) => {
    try {
      await api.markAlertRead(id);
      setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllAlertsRead();
      setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
    } catch {
      // ignore
    }
  };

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
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Performance alerts</h1>
          <p className="text-zinc-500 mt-1">Automated alerts for deviations and anomalies</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-zinc-400 cursor-pointer">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => setUnreadOnly(e.target.checked)}
              className="rounded border-zinc-600 bg-zinc-800 text-emerald-500"
            />
            Unread only
          </label>
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="px-3 py-1.5 text-sm rounded-lg border border-zinc-600 text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            Mark all read
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-xl border border-zinc-700 bg-zinc-800/50 h-20 animate-pulse" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-zinc-500">
          No alerts{unreadOnly ? " unread" : ""}.
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`rounded-xl border p-4 ${
                alert.read ? "border-zinc-700 bg-zinc-800/30 opacity-80" : severityStyles[alert.severity] ?? "border-zinc-700 bg-zinc-800/50"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                      {alert.type.replace(/_/g, " ")}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {new Date(alert.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-zinc-200">{alert.message}</p>
                </div>
                {!alert.read && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(alert.id)}
                    className="shrink-0 px-2 py-1 text-xs rounded border border-zinc-600 text-zinc-400 hover:bg-zinc-700 transition-colors"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

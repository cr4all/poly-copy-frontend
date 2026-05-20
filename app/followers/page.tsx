"use client";

import { useEffect, useState } from "react";
import { api, type FollowedWalletDto } from "@/lib/api";

export default function FollowersPage() {
  const [wallets, setWallets] = useState<FollowedWalletDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usernameInput, setUsernameInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchWallets = async () => {
    try {
      const data = await api.getWallets();
      setWallets(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load followers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const username = usernameInput.trim().replace(/^@/, "");
    if (!username) {
      setSubmitError("Polymarket username is required");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const { proxyWallet } = await api.getProxyWallet(username);
      if (!proxyWallet) {
        setSubmitError(`Could not find proxy wallet for "${username}". Check the username on Polymarket.`);
        return;
      }
      await api.addWallet(proxyWallet, `@${username}`);
      setUsernameInput("");
      await fetchWallets();
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Failed to add follower");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    setTogglingId(id);
    try {
      const updated = await api.updateWallet(id, { isActive: !currentActive });
      setWallets((prev) => prev.map((w) => (w.id === id ? { ...w, isActive: updated.isActive } : w)));
    } catch {
      // keep list as is on error
    } finally {
      setTogglingId(null);
    }
  };

  const handleRemove = async (id: string) => {
    setDeletingId(id);
    try {
      await api.removeWallet(id);
      setWallets((prev) => prev.filter((w) => w.id !== id));
    } catch {
      // keep list as is on error
    } finally {
      setDeletingId(null);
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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Followers</h1>
        <p className="text-zinc-500 mt-1">Add followers by Polymarket username; their proxy wallet is resolved automatically</p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="font-semibold text-zinc-200 mb-4">Add follower</h2>
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 min-w-0">
            <label htmlFor="username" className="block text-xs font-medium text-zinc-500 mb-1">
              Polymarket username
            </label>
            <input
              id="username"
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="e.g. trader1 (without @)"
              className="w-full rounded-lg border border-zinc-600 bg-zinc-800 text-zinc-200 px-3 py-2 text-sm placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              disabled={submitting}
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-500 disabled:opacity-50 transition-colors"
            >
              {submitting ? "Adding…" : "Add"}
            </button>
          </div>
        </form>
        {submitError && (
          <p className="mt-2 text-sm text-red-400">{submitError}</p>
        )}
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <h2 className="px-4 py-3 border-b border-zinc-800 font-semibold text-zinc-200">
          Followed wallets ({wallets.length})
        </h2>
        {loading ? (
          <div className="p-8 flex justify-center">
            <div className="h-8 w-32 rounded bg-zinc-800 animate-pulse" />
          </div>
        ) : wallets.length === 0 ? (
          <div className="px-4 py-8 text-center text-zinc-500">
            No followers yet. Add a Polymarket username above to start copy trading.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-zinc-500 border-b border-zinc-800 bg-zinc-800/50">
                  <th className="px-4 py-3 font-medium">Username</th>
                  <th className="px-4 py-3 font-medium">Wallet</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Added</th>
                  <th className="px-4 py-3 font-medium w-24"></th>
                </tr>
              </thead>
              <tbody>
                {wallets.map((w) => (
                  <tr
                    key={w.id}
                    className="border-b border-zinc-800/80 hover:bg-zinc-800/30"
                  >
                    <td className="px-4 py-3 text-zinc-400">{w.label ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-zinc-300 text-xs truncate max-w-[200px]" title={w.wallet}>
                      {w.wallet}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(w.id, w.isActive)}
                        disabled={togglingId === w.id}
                        className={`px-2 py-1 text-xs rounded border transition-colors disabled:opacity-50 ${
                          w.isActive
                            ? "border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/20"
                            : "border-zinc-600 text-zinc-500 hover:bg-zinc-700"
                        }`}
                      >
                        {togglingId === w.id ? "…" : w.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {new Date(w.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleRemove(w.id)}
                        disabled={deletingId === w.id}
                        className="px-2 py-1 text-xs rounded border border-red-500/50 text-red-400 hover:bg-red-500/20 disabled:opacity-50 transition-colors"
                      >
                        {deletingId === w.id ? "Removing…" : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

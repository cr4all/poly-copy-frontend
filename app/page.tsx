"use client";

import { DashboardStats } from "./components/DashboardStats";
import { RecentTrades } from "./components/RecentTrades";

export default function Home() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Real-time dashboard</h1>
        <p className="text-zinc-500 mt-1">Copy trading stats and recent activity</p>
      </div>
      <DashboardStats />
      <RecentTrades />
    </div>
  );
}

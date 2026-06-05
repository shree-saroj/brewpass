"use client";
import { faCoffee } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface Stats {
  totalCustomers: number;
  totalStamps: number;
  totalRedeemed: number;
  stampsLast30: number;
  customersLast30: number;
  chartData: { date: string; stamps: number }[];
  topCustomers: {
    id: string;
    name: string | null;
    phone: string;
    totalStamps: number;
    activeStamps: number;
  }[];
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: number | string;
  sub?: string;
}) {
  return (
    <div className="bg-white border border-[#ede8e0] rounded-xl px-6 py-5">
      <div className="text-[11px] text-[#aaa] mb-1.5 uppercase tracking-wider">
        {label}
      </div>
      <div className="text-[28px] font-bold text-[#1a1208] font-[Georgia,serif]">
        {value}
      </div>
      {sub && <div className="text-xs text-[#bbb] mt-1">{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setStats(d.data);
        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-[60vh] text-[#aaa] text-sm">
        Loading…
      </div>
    );

  if (!stats) return null;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[Georgia,serif] text-[26px] font-bold text-[#1a1208] m-0">
          Overview
        </h1>
        <p className="text-[#888] text-sm mt-1">
          Your loyalty program at a glance
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Customers"
          value={stats.totalCustomers}
          sub={`+${stats.customersLast30} this month`}
        />
        <StatCard
          label="Total Stamps"
          value={stats.totalStamps}
          sub={`${stats.stampsLast30} in 30 days`}
        />
        <StatCard label="Rewards Redeemed" value={stats.totalRedeemed} />
        <StatCard
          label="Avg Stamps/Customer"
          value={
            stats.totalCustomers > 0
              ? Math.round(stats.totalStamps / stats.totalCustomers)
              : 0
          }
        />
      </div>

      {/* Chart */}
      <div className="bg-white border border-[#ede8e0] rounded-xl p-6 mb-8">
        <div className="text-sm font-medium text-[#1a1208] mb-4">
          Stamps — last 30 days
        </div>
        {stats.chartData.every((d) => d.stamps === 0) ? (
          <div className="h-[140px] flex items-center justify-center text-[#ccc] text-sm">
            No stamp activity yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={stats.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "#bbb" }}
                tickLine={false}
                axisLine={false}
                interval={4}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#bbb" }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  background: "#fff",
                  border: "1px solid #ede8e0",
                  borderRadius: 8,
                  fontSize: 13,
                }}
              />
              <Line
                type="monotone"
                dataKey="stamps"
                stroke="#e8a24b"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4, fill: "#e8a24b" }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Top customers */}
      <div className="bg-white border border-[#ede8e0] rounded-xl p-6">
        <div className="text-sm font-medium text-[#1a1208] mb-4">
          Top customers
        </div>

        {stats.topCustomers.length === 0 ? (
          <div className="py-8 text-center text-[#ccc] text-sm">
            No customers yet — start adding stamps!
          </div>
        ) : (
          <>
            {/* Desktop Table View (hidden on mobile) */}
            <div className="hidden md:block">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#f0ece4]">
                    <th className="text-left py-2 text-[#aaa] font-medium text-xs">
                      Customer
                    </th>
                    <th className="text-right py-2 text-[#aaa] font-medium text-xs">
                      Active
                    </th>
                    <th className="text-right py-2 text-[#aaa] font-medium text-xs">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topCustomers.map((c, i) => (
                    <tr
                      key={c.id}
                      className="border-b border-[#f8f5f0] last:border-0"
                    >
                      <td className="py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-[30px] h-[30px] rounded-full bg-[#f0ece4] flex items-center justify-center text-xs font-bold text-[#c97a20] shrink-0">
                            {i + 1}
                          </div>
                          <div>
                            <div className="font-medium">
                              {c.name || (
                                <span className="text-[#aaa] italic">
                                  No name
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#bbb]">{c.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="text-right font-semibold text-[#c97a20] whitespace-nowrap">
                        {c.activeStamps}{" "}
                        <FontAwesomeIcon icon={faCoffee} className="text-xs" />
                      </td>
                      <td className="text-right text-[#888] text-xs">
                        {c.totalStamps}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Compact Card View (hidden on desktop) */}
            <div className="flex flex-col gap-2 md:hidden">
              {stats.topCustomers.map((c, i) => (
                <div
                  key={c.id}
                  className="flex items-center gap-2.5 bg-[#f8f5f0] rounded-lg p-2.5 border border-[#f0ece4]"
                >
                  {/* Rank */}
                  <div className="w-7 h-7 rounded-full bg-[#f0ece4] flex items-center justify-center text-[11px] font-bold text-[#c97a20] shrink-0">
                    {i + 1}
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#1a1208] truncate">
                      {c.name || (
                        <span className="text-[#aaa] italic">No name</span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#bbb] truncate">
                      {c.phone}
                    </div>
                  </div>

                  {/* Inline Stats */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="text-right">
                      <span className="text-sm font-semibold text-[#c97a20]">
                        {c.activeStamps}
                      </span>
                      <FontAwesomeIcon
                        icon={faCoffee}
                        className="text-[10px] ml-0.5 text-[#c97a20]"
                      />
                    </div>

                    {/* Visual Divider */}
                    <div className="w-px h-4 bg-[#ede8e0]" />

                    <div className="text-right text-xs text-[#888]">
                      {c.totalStamps}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

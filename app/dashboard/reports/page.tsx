"use client";
import {
  faChartBar,
  faCircleArrowDown,
  faGift,
  faMugHot,
  faPrint,
  faTrophy,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState, useRef } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface Customer {
  name: string;
  phone: string;
  activeStamps: number;
  totalStamps: number;
  totalRedemptions: number;
  isRewardReady: boolean;
  joinedAt: string;
  lastVisit: string | null;
  firstVisit: string | null;
  totalGoal: number;
}

interface ReportData {
  shop: {
    name: string;
    address: string | null;
    phone: string | null;
    stampGoal: number;
    reward: string;
    plan: string;
  };
  generatedAt: string;
  summary: {
    totalCustomers: number;
    totalStamps: number;
    totalRedemptions: number;
    rewardReady: number;
    avgStamps: number;
  };
  stampTrend: { date: string; count: number }[];
}

interface CustomersApiCustomer {
  id: string;
  name: string | null;
  phone: string;
  createdAt: string;
  activeStamps: number;
  totalStamps: number;
  totalRedemptions: number;
  isRewardReady: boolean;
  lastVisit: string | null;
  firstVisit: string | null;
  programStamps: {
    stampGoal: number;
    activeStamps: number;
    totalStamps: number;
    totalRedemptions: number;
    isRewardReady: boolean;
  }[];
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#ede8e0] rounded-lg px-3 py-2 text-xs shadow-sm">
      <div className="text-[#888] mb-0.5">{label}</div>
      <div className="font-medium text-[#1a1208]">
        {payload[0].value} stamps
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<
    "name" | "totalStamps" | "lastVisit" | "joinedAt"
  >("totalStamps");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterReady, setFilterReady] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [reportsRes, customersRes] = await Promise.all([
          fetch("/api/reports"),
          fetch("/api/customers"),
        ]);
        const reportsJson = await reportsRes.json();
        if (reportsJson.success) setReportData(reportsJson.data);
        const customersJson = await customersRes.json();
        if (customersJson.success) {
          const defaultGoal = Number(customersJson.data.stampGoal || 0);
          const mapped = (
            customersJson.data.customers as CustomersApiCustomer[]
          ).map((c) => {
            const programActive = c.programStamps.reduce(
              (s, p) => s + p.activeStamps,
              0,
            );
            const programTotal = c.programStamps.reduce(
              (s, p) => s + p.totalStamps,
              0,
            );
            const programRedeemed = c.programStamps.reduce(
              (s, p) => s + p.totalRedemptions,
              0,
            );
            const programGoal = c.programStamps.reduce(
              (s, p) => s + p.stampGoal,
              0,
            );
            const programReady = c.programStamps.some((p) => p.isRewardReady);
            return {
              name: c.name || "",
              phone: c.phone,
              activeStamps: c.activeStamps + programActive,
              totalStamps: c.totalStamps + programTotal,
              totalRedemptions: c.totalRedemptions + programRedeemed,
              isRewardReady: c.isRewardReady || programReady,
              joinedAt: c.createdAt,
              lastVisit: c.lastVisit,
              firstVisit: c.firstVisit,
              totalGoal: defaultGoal + programGoal,
            };
          });
          setCustomers(mapped);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  function downloadCSV() {
    window.location.href = "/api/reports?format=csv";
  }
  function handlePrint() {
    window.print();
  }

  function toggleSort(col: typeof sortBy) {
    if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortBy(col);
      setSortDir("desc");
    }
  }

  function fmtDate(d: string | null) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-NP", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const filtered = customers
    .filter(
      (c) =>
        (!filterReady || c.isRewardReady) &&
        (!search ||
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.phone.includes(search)),
    )
    .sort((a, b) => {
      let av: number | string = 0,
        bv: number | string = 0;
      if (sortBy === "name") {
        av = a.name || a.phone;
        bv = b.name || b.phone;
      } else if (sortBy === "totalStamps") {
        av = a.totalStamps;
        bv = b.totalStamps;
      } else if (sortBy === "lastVisit") {
        av = a.lastVisit || "";
        bv = b.lastVisit || "";
      } else if (sortBy === "joinedAt") {
        av = a.joinedAt;
        bv = b.joinedAt;
      }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  if (loading)
    return <div className="py-12 text-center text-[#aaa]">Loading report…</div>;
  if (!reportData)
    return (
      <div className="py-12 text-center text-[#aaa]">
        Unable to load report data.
      </div>
    );

  const { shop, summary, stampTrend, generatedAt } = reportData;

  const thCls =
    "text-left p-2.5 px-4 text-[#aaa] font-medium text-[11px] uppercase tracking-wider border-b border-[#f0ece4] whitespace-nowrap";
  const tdCls =
    "p-3 px-4 text-[13px] text-[#1a1208] border-b border-[#f8f5f0] align-middle";

  return (
    <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
      {/* Screen header */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4 print:hidden">
        <div className="min-w-0">
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#1a1208] m-0 truncate">
            Customer Report
          </h1>
          <p className="text-[#888] text-xs sm:text-sm mt-1 truncate">
            {shop.name} · Generated{" "}
            {new Date(generatedAt).toLocaleDateString("en-NP", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={downloadCSV}
            className="bg-white border border-[#e0dbd2] rounded-lg px-3.5 py-2.5 text-[13px] text-[#666] cursor-pointer font-medium flex items-center gap-2 min-h-[42px] active:bg-[#f8f5f0] transition-colors"
          >
            <FontAwesomeIcon icon={faCircleArrowDown} className="shrink-0" />
            <span className="hidden md:inline">Export </span>CSV
          </button>
          <button
            onClick={handlePrint}
            className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-3.5 py-2.5 text-[13px] font-semibold cursor-pointer flex items-center gap-2 min-h-[42px] transition-opacity active:opacity-80"
          >
            <FontAwesomeIcon icon={faPrint} className="shrink-0" />
            <span className="hidden md:inline">Print </span>Report
          </button>
        </div>
      </div>

      <div id="print-area" ref={printRef}>
        {/* Print-only header */}
        <div className="hidden print:block text-center mb-6 pb-4 border-b-2 border-[#e0dbd2]">
          <div className="font-serif text-2xl font-bold text-[#c97a20]">
            BrewPass
          </div>
          <div className="text-lg font-semibold mt-1">
            {shop.name} — Customer Report
          </div>
          {shop.address && (
            <div className="text-[#666] text-[13px] mt-0.5">{shop.address}</div>
          )}
          <div className="text-[#999] text-xs mt-1">
            Generated:{" "}
            {new Date(generatedAt).toLocaleDateString("en-NP", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>

        {/* Summary cards - 2 cols mobile, 5 cols tablet+ */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 sm:gap-3 mb-5">
          {[
            {
              label: "Customers",
              value: summary.totalCustomers,
              icon: faUsers,
            },
            {
              label: "Total Stamps",
              value: summary.totalStamps,
              icon: faMugHot,
            },
            {
              label: "Redeemed",
              value: summary.totalRedemptions,
              icon: faGift,
            },
            {
              label: "Reward Ready",
              value: summary.rewardReady,
              icon: faTrophy,
            },
            { label: "Avg Stamps", value: summary.avgStamps, icon: faChartBar },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white border border-[#ede8e0] rounded-xl p-3 sm:p-4"
            >
              <div className="text-base sm:text-lg mb-1 text-[#888]">
                <FontAwesomeIcon icon={s.icon} />
              </div>
              <div className="text-[9px] sm:text-[10px] text-[#aaa] uppercase tracking-wider mb-0.5 sm:mb-1 leading-tight">
                {s.label}
              </div>
              <div className="text-xl sm:text-2xl font-bold text-[#1a1208] font-serif leading-tight">
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Trend chart — screen only */}
        <div className="bg-white border border-[#ede8e0] rounded-xl p-4 sm:p-5 mb-5 print:hidden">
          <div className="text-sm font-medium text-[#1a1208] mb-3">
            Stamps — last 30 days
          </div>
          <div className="h-[140px] sm:h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stampTrend} barSize={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "#bbb" }}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#bbb" }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar
                  dataKey="count"
                  fill="#e8a24b"
                  radius={[3, 3, 0, 0]}
                  name="Stamps"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Filters — screen only */}
        <div className="flex gap-2 mb-3 flex-wrap items-center print:hidden">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or phone…"
            className="border border-[#e0dbd2] rounded-lg px-3.5 py-2.5 text-[13px] text-[#1a1208] outline-none bg-white w-full sm:w-52 md:w-64 focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] min-h-[42px] transition-all"
          />
          <button
            onClick={() => setFilterReady((f) => !f)}
            className={`border rounded-lg px-3.5 py-2.5 text-[13px] cursor-pointer min-h-[42px] transition-colors whitespace-nowrap ${
              filterReady
                ? "bg-[#fffbeb] border-[#f59e0b] text-[#d97706] font-semibold"
                : "bg-white border-[#e0dbd2] text-[#666] active:bg-[#f8f5f0]"
            }`}
          >
            {filterReady ? "🎁 Reward ready" : "All customers"}
          </button>
          <span className="text-[11px] text-[#aaa] ml-auto hidden md:inline">
            Showing {filtered.length} of {customers.length}
          </span>
        </div>

        {/* Mobile & iPad sort chips — screen only */}
        <div className="lg:hidden flex gap-1.5 flex-wrap mb-3 print:hidden">
          {[
            { key: "name" as const, label: "Name" },
            { key: "totalStamps" as const, label: "Stamps" },
            { key: "lastVisit" as const, label: "Last Visit" },
            { key: "joinedAt" as const, label: "Joined" },
          ].map((opt) => (
            <button
              key={opt.key}
              onClick={() => toggleSort(opt.key)}
              className={`px-2.5 py-1.5 rounded-md text-[11px] border cursor-pointer transition-colors min-h-[32px] ${
                sortBy === opt.key
                  ? "bg-[#e8a24b] text-[#0e0a06] border-[#e8a24b] font-semibold"
                  : "bg-white text-[#888] border-[#e0dbd2] active:bg-[#f8f5f0]"
              }`}
            >
              {opt.label}{" "}
              {sortBy === opt.key && (sortDir === "asc" ? "↑" : "↓")}
            </button>
          ))}
          <span className="text-[11px] text-[#aaa] ml-auto self-center md:hidden">
            {filtered.length}/{customers.length}
          </span>
        </div>

        {/* ── Mobile (1-col) & iPad (2-col) Card Grid ── */}
        <div className="lg:hidden print:hidden grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3">
          {filtered.length === 0 ? (
            <div className="text-center text-[#bbb] py-12 text-sm col-span-full">
              No customers found
            </div>
          ) : (
            filtered.map((c, i) => {
              const goal = c.totalGoal || 1;
              const pct = Math.min(
                100,
                Math.round((c.activeStamps / goal) * 100),
              );
              return (
                <div
                  key={c.phone + i}
                  className={`border border-[#ede8e0] rounded-xl p-3.5 flex flex-col gap-2.5 ${c.isRewardReady ? "bg-[#fffbeb]" : "bg-white"}`}
                >
                  {/* Name row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-[#1a1208] truncate">
                        {c.name || (
                          <span className="text-[#bbb] italic font-normal">
                            No name
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#bbb]">{c.phone}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {c.isRewardReady && <span className="text-base">🎁</span>}
                      <div className="text-right">
                        <div className="text-xs font-semibold text-[#c97a20]">
                          {c.totalStamps}{" "}
                          <span className="font-normal text-[#bbb] text-[10px]">
                            stamps
                          </span>
                        </div>
                        <div className="text-[10px] text-[#aaa]">
                          {c.totalRedemptions} redeemed
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="flex items-center gap-2.5">
                    <div className="flex-1 h-2 bg-[#f0ece4] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${c.isRewardReady ? "bg-[#f59e0b]" : "bg-[#e8a24b]"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#aaa] whitespace-nowrap font-medium">
                      {Math.min(c.activeStamps, goal)}/{goal}
                    </span>
                  </div>

                  {/* Dates */}
                  <div className="flex justify-between text-[11px] text-[#bbb] pt-0.5 border-t border-[#f0ece4]">
                    <span>Joined: {fmtDate(c.joinedAt)}</span>
                    <span>Last: {fmtDate(c.lastVisit)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ── Desktop (Laptop+) Table ── */}
        <div className="hidden lg:block print:block bg-white border border-[#ede8e0] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {[
                    { key: "name" as const, label: "Customer", sortable: true },
                    { key: null, label: "Progress", sortable: false },
                    {
                      key: "totalStamps" as const,
                      label: "Total Stamps",
                      sortable: true,
                    },
                    { key: null, label: "Rewards", sortable: false },
                    {
                      key: "lastVisit" as const,
                      label: "Last Visit",
                      sortable: true,
                    },
                    {
                      key: "joinedAt" as const,
                      label: "Joined",
                      sortable: true,
                    },
                  ].map((col) => (
                    <th
                      key={col.label}
                      onClick={
                        col.sortable && col.key
                          ? () => toggleSort(col.key)
                          : undefined
                      }
                      className={`${thCls} ${col.sortable ? "cursor-pointer select-none hover:text-[#666]" : ""}`}
                    >
                      {col.label}
                      {col.sortable && sortBy === col.key && (
                        <span className="ml-0.5">
                          {sortDir === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center text-[#bbb] p-12 text-sm"
                    >
                      No customers found
                    </td>
                  </tr>
                ) : (
                  filtered.map((c, i) => {
                    const goal = c.totalGoal || 1;
                    const pct = Math.min(
                      100,
                      Math.round((c.activeStamps / goal) * 100),
                    );
                    return (
                      <tr
                        key={c.phone + i}
                        className={`${c.isRewardReady ? "bg-[#fffbeb]" : ""} hover:bg-[#faf8f5]/50 transition-colors`}
                      >
                        <td className={tdCls}>
                          <div className="font-medium">
                            {c.name || (
                              <span className="text-[#bbb] italic font-normal">
                                No name
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#bbb] mt-0.5">
                            {c.phone}
                          </div>
                        </td>
                        <td className={`${tdCls} min-w-[160px]`}>
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 h-2 bg-[#f0ece4] rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${c.isRewardReady ? "bg-[#f59e0b]" : "bg-[#e8a24b]"}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[11px] text-[#aaa] whitespace-nowrap">
                              {Math.min(c.activeStamps, goal)}/{goal}
                              {c.isRewardReady && " 🎁"}
                            </span>
                          </div>
                        </td>
                        <td className={`${tdCls} font-semibold text-[#c97a20]`}>
                          {c.totalStamps}
                        </td>
                        <td className={`${tdCls} text-[#666]`}>
                          {c.totalRedemptions}
                        </td>
                        <td
                          className={`${tdCls} text-[12px] text-[#888] whitespace-nowrap`}
                        >
                          {fmtDate(c.lastVisit)}
                        </td>
                        <td
                          className={`${tdCls} text-[12px] text-[#bbb] whitespace-nowrap`}
                        >
                          {fmtDate(c.joinedAt)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Print footer */}
        <div className="hidden print:block mt-6 text-center text-[#bbb] text-xs border-t border-[#e0dbd2] pt-4">
          BrewPass · Digital Loyalty for Nepal · {shop.name} · Stamp goal:{" "}
          {shop.stampGoal} stamps = {shop.reward}
        </div>
      </div>
    </div>
  );
}

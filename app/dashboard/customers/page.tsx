"use client";
import { useEffect, useState, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faXmark,
  faMugSaucer,
  faMinus,
  faPlus,
  faEdit,
} from "@fortawesome/free-solid-svg-icons";

interface ProgramStamp {
  programId: string;
  programName: string;
  stampGoal: number;
  reward: string;
  stampLogo: string | null;
  themeColor: string | null;
  activeStamps: number;
  totalStamps: number;
  totalRedemptions: number;
}

interface Customer {
  id: string;
  name: string | null;
  phone: string;
  createdAt: string;
  activeStamps: number;
  isRewardReady: boolean;
  totalStamps: number;
  totalRedemptions: number;
  programStamps: ProgramStamp[];
}

function rc(hex: string, a: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16),
    g = parseInt(h.slice(2, 4), 16),
    b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stampGoal, setStampGoal] = useState(7);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [localDefault, setLocalDefault] = useState(0);
  const [localProgram, setLocalProgram] = useState<Record<string, number>>({});
  const [adjusting, setAdjusting] = useState(false);
  const [toast, setToast] = useState("");
  const [detailCustomer, setDetailCustomer] = useState<Customer | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  const fetchCustomers = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/customers${q ? `?search=${encodeURIComponent(q)}` : ""}`,
      );
      const data = await res.json();
      if (data.success) {
        setCustomers(data.data.customers);
        setStampGoal(data.data.stampGoal);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);
  useEffect(() => {
    const t = setTimeout(() => fetchCustomers(search), 300);
    return () => clearTimeout(t);
  }, [search, fetchCustomers]);

  function openEdit(c: Customer) {
    setEditingCustomer(c);
    setLocalDefault(c.activeStamps);
    const pc: Record<string, number> = {};
    c.programStamps.forEach((ps) => {
      pc[ps.programId] = ps.activeStamps;
    });
    setLocalProgram(pc);
  }

  async function adjustDefault(action: "add" | "remove" | "set") {
    if (!editingCustomer) return;
    setAdjusting(true);
    try {
      const body: Record<string, unknown> = {
        customerId: editingCustomer.id,
        action,
      };
      if (action === "set") body.targetCount = localDefault;
      const res = await fetch("/api/stamps/adjust", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) {
        showToast(data.error);
        return;
      }
      setLocalDefault(data.data.activeStamps);
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === editingCustomer.id
            ? { ...c, activeStamps: data.data.activeStamps }
            : c,
        ),
      );
      showToast(
        action === "remove"
          ? "✓ Default stamp removed"
          : action === "add"
            ? "✓ Default stamp added"
            : `✓ Set default to ${data.data.activeStamps}`,
      );
    } catch {
      showToast("Failed");
    } finally {
      setAdjusting(false);
    }
  }

  async function adjustProgram(
    programId: string,
    action: "add" | "remove" | "set",
  ) {
    if (!editingCustomer) return;
    setAdjusting(true);
    try {
      const body: Record<string, unknown> = {
        customerId: editingCustomer.id,
        programId,
        action,
      };
      if (action === "set") body.targetCount = localProgram[programId] || 0;
      const res = await fetch("/api/program-stamps/adjust", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) {
        showToast(data.error);
        return;
      }
      setLocalProgram((prev) => ({
        ...prev,
        [programId]: data.data.activeStamps,
      }));
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== editingCustomer.id) return c;
          return {
            ...c,
            programStamps: c.programStamps.map((ps) =>
              ps.programId === programId
                ? { ...ps, activeStamps: data.data.activeStamps }
                : ps,
            ),
          };
        }),
      );
      showToast(
        action === "remove"
          ? "✓ Program stamp removed"
          : action === "add"
            ? "✓ Program stamp added"
            : `✓ Set program to ${data.data.activeStamps}`,
      );
    } catch {
      showToast("Failed");
    } finally {
      setAdjusting(false);
    }
  }

  function totalActive(c: Customer) {
    return (
      c.activeStamps + c.programStamps.reduce((s, p) => s + p.activeStamps, 0)
    );
  }
  function totalCap(c: Customer) {
    return stampGoal + c.programStamps.reduce((s, p) => s + p.stampGoal, 0);
  }

  const thClasses =
    "text-left px-4 py-2.5 text-[11px] text-[#aaa] font-medium uppercase tracking-wide border-b border-[#f0ece4] whitespace-nowrap";
  const tdClasses =
    "px-4 py-3 text-sm text-[#1a1208] border-b border-[#f8f5f0] align-middle";

  return (
    <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 left-4 right-4 sm:left-auto sm:right-6 z-[9999] bg-green-800 text-white rounded-xl px-5 py-3 text-sm font-medium shadow-lg text-center sm:text-left">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="font-serif text-xl sm:text-[26px] font-bold text-[#1a1208] m-0">
          Customers
        </h1>
        <p className="text-[#888] text-xs sm:text-sm mt-1">
          {customers.length} customer{customers.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Search */}
      <div className="mb-5 sm:mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or phone…"
          className="w-full max-w-[360px] border border-[#e0dbd2] rounded-[10px] px-4 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.12)] min-h-[42px] transition-all"
        />
      </div>

      {/* Content */}
      <div className="bg-white border border-[#ede8e0] rounded-[14px] overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-[#aaa] text-sm">Loading…</div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-4xl mb-3">👥</div>
            <p className="text-[#aaa] text-sm m-0">
              {search ? "No customers match your search." : "No customers yet."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table (lg+) */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full border-collapse min-w-[700px]">
                <thead>
                  <tr>
                    <th className={thClasses}>Customer</th>
                    <th className={thClasses}>Progress</th>
                    <th className={thClasses}>Active</th>
                    <th className={thClasses}>Total</th>
                    <th className={thClasses}>Rewards</th>
                    <th className={thClasses}>Joined</th>
                    <th className={thClasses}>Adjust</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => {
                    const tA = totalActive(c);
                    const tC = totalCap(c);
                    return (
                      <tr
                        key={c.id}
                        className="hover:bg-[#faf8f5]/50 transition-colors"
                      >
                        <td className={tdClasses}>
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-[#f0ece4] flex items-center justify-center text-sm font-bold text-[#c97a20] shrink-0">
                              {(c.name || c.phone).charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-medium">
                                {c.name || (
                                  <span className="text-[#bbb] italic font-normal">
                                    No name
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[#bbb]">
                                {c.phone}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className={tdClasses}>
                          <button
                            onClick={() => setDetailCustomer(c)}
                            className="bg-transparent border-none p-0 cursor-pointer font-bold text-sm text-[#1a1208] hover:text-[#c97a20] transition-colors"
                          >
                            {tA}/{tC}
                          </button>
                        </td>
                        <td className={tdClasses}>
                          <button
                            onClick={() => setDetailCustomer(c)}
                            className="bg-transparent border-none p-0 cursor-pointer font-semibold text-sm text-[#1a1208] hover:text-[#c97a20] transition-colors"
                          >
                            {tA}
                          </button>
                        </td>
                        <td className={`${tdClasses} text-[#666]`}>
                          <button
                            onClick={() => setDetailCustomer(c)}
                            className="bg-transparent border-none p-0 cursor-pointer text-sm text-[#666] hover:text-[#1a1208] transition-colors"
                          >
                            {c.totalStamps +
                              c.programStamps.reduce(
                                (s, p) => s + p.totalStamps,
                                0,
                              )}
                          </button>
                        </td>
                        <td className={`${tdClasses} text-[#666]`}>
                          <button
                            onClick={() => setDetailCustomer(c)}
                            className="bg-transparent border-none p-0 cursor-pointer text-sm text-[#666] hover:text-[#1a1208] transition-colors"
                          >
                            {c.totalRedemptions +
                              c.programStamps.reduce(
                                (s, p) => s + p.totalRedemptions,
                                0,
                              )}
                          </button>
                        </td>
                        <td
                          className={`${tdClasses} text-[#bbb] text-xs whitespace-nowrap`}
                        >
                          {new Date(c.createdAt).toLocaleDateString("en-NP", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className={tdClasses}>
                          <button
                            onClick={() => openEdit(c)}
                            className="bg-transparent border border-[#e0dbd2] rounded-lg px-3 py-2 text-xs text-[#666] cursor-pointer hover:bg-[#f8f5f0] transition-colors min-h-[36px]"
                          >
                            <FontAwesomeIcon icon={faEdit} /> Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile + iPad Card Grid (below lg) */}
            <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-2 p-2 sm:p-2.5">
              {customers.map((c) => {
                const tA = totalActive(c);
                const tC = totalCap(c);
                const totalStamps =
                  c.totalStamps +
                  c.programStamps.reduce((s, p) => s + p.totalStamps, 0);
                const totalRewards =
                  c.totalRedemptions +
                  c.programStamps.reduce((s, p) => s + p.totalRedemptions, 0);
                const pct =
                  tC > 0 ? Math.min(100, Math.round((tA / tC) * 100)) : 0;

                return (
                  <div
                    key={c.id}
                    className={`border rounded-xl p-3.5 flex flex-col gap-2.5 transition-colors ${
                      c.isRewardReady
                        ? "border-[#f59e0b]/30 bg-[#fffbeb]"
                        : "border-[#ede8e0] bg-white"
                    }`}
                  >
                    {/* Top row: avatar + name + edit */}
                    <div className="flex items-start gap-2.5">
                      <button
                        onClick={() => setDetailCustomer(c)}
                        className="w-10 h-10 rounded-full bg-[#f0ece4] flex items-center justify-center text-sm font-bold text-[#c97a20] shrink-0 cursor-pointer border-none"
                      >
                        {(c.name || c.phone).charAt(0).toUpperCase()}
                      </button>
                      <button
                        onClick={() => setDetailCustomer(c)}
                        className="flex-1 min-w-0 text-left bg-transparent border-none p-0 cursor-pointer"
                      >
                        <div className="text-sm font-medium text-[#1a1208] truncate">
                          {c.name || (
                            <span className="text-[#aaa] italic font-normal">
                              No name
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#bbb] mt-0.5">
                          {c.phone}
                        </div>
                      </button>
                      <button
                        onClick={() => openEdit(c)}
                        className="bg-transparent border border-[#e0dbd2] rounded-lg w-10 h-10 flex items-center justify-center text-[11px] text-[#666] shrink-0 cursor-pointer active:bg-[#f8f5f0] transition-colors"
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                    </div>

                    {/* Progress bar */}
                    <button
                      onClick={() => setDetailCustomer(c)}
                      className="bg-transparent border-none p-0 cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-2 bg-[#f0ece4] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              tA >= tC ? "bg-[#f59e0b]" : "bg-[#e8a24b]"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[#1a1208] whitespace-nowrap">
                          {tA}/{tC}
                        </span>
                      </div>
                    </button>

                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => setDetailCustomer(c)}
                        className="bg-[#f8f5f0] rounded-lg py-1.5 text-center bg-transparent border-none cursor-pointer"
                      >
                        <div className="text-[9px] text-[#bbb] uppercase tracking-wide font-semibold">
                          Active
                        </div>
                        <div className="text-sm font-bold text-[#c97a20]">
                          {tA}
                        </div>
                      </button>
                      <button
                        onClick={() => setDetailCustomer(c)}
                        className="bg-[#f8f5f0] rounded-lg py-1.5 text-center bg-transparent border-none cursor-pointer"
                      >
                        <div className="text-[9px] text-[#bbb] uppercase tracking-wide font-semibold">
                          Total
                        </div>
                        <div className="text-sm font-semibold text-[#666]">
                          {totalStamps}
                        </div>
                      </button>
                      <button
                        onClick={() => setDetailCustomer(c)}
                        className="bg-[#f8f5f0] rounded-lg py-1.5 text-center bg-transparent border-none cursor-pointer"
                      >
                        <div className="text-[9px] text-[#bbb] uppercase tracking-wide font-semibold">
                          Rewards
                        </div>
                        <div className="text-sm font-semibold text-[#22c55e]">
                          {totalRewards}
                        </div>
                      </button>
                    </div>

                    {/* Joined date */}
                    <div className="text-[10px] text-[#ccc] pt-0.5 border-t border-[#f0ece4]">
                      Joined{" "}
                      {new Date(c.createdAt).toLocaleDateString("en-NP", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* ── Detail Modal ── */}
      {detailCustomer && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-[60] flex items-end lg:items-center justify-center">
          <div className="bg-white rounded-t-2xl lg:rounded-2xl w-full lg:max-w-[460px] max-h-[90vh] lg:max-h-[85vh] flex flex-col shadow-xl border-t lg:border border-[#f0ece4]">
            {/* Header */}
            <div className="px-5 sm:px-8 py-5 border-b border-[#f0ece4] shrink-0 rounded-t-2xl lg:rounded-t-2xl">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <h2 className="font-serif text-lg font-bold text-[#1a1208] m-0">
                    Stamp Details
                  </h2>
                  <p className="text-[#888] text-[13px] mt-1 m-0 truncate">
                    {detailCustomer.name || detailCustomer.phone}
                    {detailCustomer.name && (
                      <span className="text-[#bbb]">
                        {" "}
                        · {detailCustomer.phone}
                      </span>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => setDetailCustomer(null)}
                  className="w-9 h-9 rounded-full bg-[#f8f5f0] border-none text-sm text-[#aaa] cursor-pointer flex items-center justify-center shrink-0 active:bg-[#f0ece4] transition-colors"
                >
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-5">
              {/* Default Card */}
              <div className="bg-[#f8f5f0] rounded-xl p-4 mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <FontAwesomeIcon
                    icon={faMugSaucer}
                    className="text-[#e8a24b] text-base"
                  />
                  <span className="text-[13px] font-bold text-[#1a1208]">
                    Default Stamp
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center bg-white rounded-lg p-2.5">
                    <div className="text-[10px] text-[#aaa] font-semibold uppercase mb-1">
                      Active
                    </div>
                    <div className="text-xl font-extrabold font-serif text-[#e8a24b]">
                      {detailCustomer.activeStamps}/{stampGoal}
                    </div>
                  </div>
                  <div className="text-center bg-white rounded-lg p-2.5">
                    <div className="text-[10px] text-[#aaa] font-semibold uppercase mb-1">
                      Total
                    </div>
                    <div className="text-xl font-extrabold font-serif text-[#666]">
                      {detailCustomer.totalStamps}
                    </div>
                  </div>
                  <div className="text-center bg-white rounded-lg p-2.5">
                    <div className="text-[10px] text-[#aaa] font-semibold uppercase mb-1">
                      Rewards
                    </div>
                    <div className="text-xl font-extrabold font-serif text-[#22c55e]">
                      {detailCustomer.totalRedemptions}
                    </div>
                  </div>
                </div>
              </div>

              {/* Program Cards */}
              {detailCustomer.programStamps.map((ps) => {
                const progTheme = ps.themeColor || "#e8a24b";
                return (
                  <div
                    key={ps.programId}
                    className="bg-white rounded-xl p-4 mb-3 border"
                    style={{ borderColor: rc(progTheme, 0.2) }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-base">{ps.stampLogo || "☕"}</span>
                      <span className="text-[13px] font-bold text-[#1a1208]">
                        {ps.programName}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center bg-[#f8f5f0] rounded-lg p-2.5">
                        <div className="text-[10px] text-[#aaa] font-semibold uppercase mb-1">
                          Active
                        </div>
                        <div
                          className="text-xl font-extrabold font-serif"
                          style={{ color: progTheme }}
                        >
                          {ps.activeStamps}/{ps.stampGoal}
                        </div>
                      </div>
                      <div className="text-center bg-[#f8f5f0] rounded-lg p-2.5">
                        <div className="text-[10px] text-[#aaa] font-semibold uppercase mb-1">
                          Total
                        </div>
                        <div className="text-xl font-extrabold font-serif text-[#666]">
                          {ps.totalStamps}
                        </div>
                      </div>
                      <div className="text-center bg-[#f8f5f0] rounded-lg p-2.5">
                        <div className="text-[10px] text-[#aaa] font-semibold uppercase mb-1">
                          Rewards
                        </div>
                        <div className="text-xl font-extrabold font-serif text-[#22c55e]">
                          {ps.totalRedemptions}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-8 py-4 border-t border-[#f0ece4] shrink-0">
              <button
                onClick={() => setDetailCustomer(null)}
                className="w-full bg-transparent border border-[#e0dbd2] rounded-lg py-3 text-sm text-[#666] cursor-pointer active:bg-[#f8f5f0] transition-colors min-h-[44px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editingCustomer && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-[60] flex items-end lg:items-center justify-center">
          <div className="bg-white rounded-t-2xl lg:rounded-2xl w-full lg:max-w-[460px] max-h-[90vh] lg:max-h-[85vh] flex flex-col shadow-xl border-t lg:border border-[#f0ece4]">
            {/* Header */}
            <div className="px-5 sm:px-8 py-5 border-b border-[#f0ece4] shrink-0 rounded-t-2xl lg:rounded-t-2xl">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <h2 className="font-serif text-lg font-bold text-[#1a1208] m-0">
                    Adjust stamps
                  </h2>
                  <p className="text-[#888] text-[13px] mt-1 m-0 truncate">
                    {editingCustomer.name || editingCustomer.phone}
                    {editingCustomer.name && (
                      <span className="text-[#bbb]">
                        {" "}
                        · {editingCustomer.phone}
                      </span>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => setEditingCustomer(null)}
                  className="w-9 h-9 rounded-full bg-[#f8f5f0] border-none text-sm text-[#aaa] cursor-pointer flex items-center justify-center shrink-0 active:bg-[#f0ece4] transition-colors"
                >
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-5">
              {/* Default Adjuster */}
              <div className="bg-[#f8f5f0] rounded-xl p-4 mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <FontAwesomeIcon
                    icon={faMugSaucer}
                    className="text-[#e8a24b] text-base"
                  />
                  <span className="text-[13px] font-bold text-[#1a1208]">
                    Default Stamp
                  </span>
                </div>

                <div className="flex items-center justify-center gap-5 mb-3">
                  <button
                    onClick={() => adjustDefault("remove")}
                    disabled={adjusting || localDefault === 0}
                    className="w-11 h-11 rounded-full bg-white border-[1.5px] border-[#e0dbd2] text-base text-red-500 font-bold flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer active:bg-red-50 transition-colors"
                  >
                    <FontAwesomeIcon icon={faMinus} />
                  </button>
                  <div className="font-serif text-4xl font-bold text-[#1a1208] leading-none min-w-[56px] text-center">
                    {localDefault}
                  </div>
                  <button
                    onClick={() => adjustDefault("add")}
                    disabled={adjusting}
                    className="w-11 h-11 rounded-full bg-[#e8a24b] border-none text-base text-[#0e0a06] font-bold flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:opacity-80 transition-opacity"
                  >
                    <FontAwesomeIcon icon={faPlus} />
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    max={99}
                    value={localDefault}
                    onChange={(e) =>
                      setLocalDefault(Math.max(0, Number(e.target.value)))
                    }
                    className="flex-1 border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm outline-none text-center font-semibold focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] min-h-[42px]"
                  />
                  <button
                    onClick={() => adjustDefault("set")}
                    disabled={adjusting}
                    className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-5 py-2.5 text-xs font-semibold disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer active:opacity-80 transition-opacity min-h-[42px]"
                  >
                    Set
                  </button>
                </div>
              </div>

              {/* Program Adjusters */}
              {editingCustomer.programStamps.map((ps) => {
                const progTheme = ps.themeColor || "#e8a24b";
                const count = localProgram[ps.programId] || 0;
                return (
                  <div
                    key={ps.programId}
                    className="bg-white rounded-xl p-4 mb-3 border"
                    style={{ borderColor: rc(progTheme, 0.2) }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-base">{ps.stampLogo || "☕"}</span>
                      <span className="text-[13px] font-bold text-[#1a1208]">
                        {ps.programName}
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-5 mb-3">
                      <button
                        onClick={() => adjustProgram(ps.programId, "remove")}
                        disabled={adjusting || count === 0}
                        className="w-11 h-11 rounded-full bg-white text-base text-red-500 font-bold flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer active:bg-red-50 transition-colors"
                        style={{ border: `1.5px solid ${rc(progTheme, 0.3)}` }}
                      >
                        <FontAwesomeIcon icon={faMinus} />
                      </button>
                      <div className="font-serif text-4xl font-bold text-[#1a1208] leading-none min-w-[56px] text-center">
                        {count}
                      </div>
                      <button
                        onClick={() => adjustProgram(ps.programId, "add")}
                        disabled={adjusting}
                        className="w-11 h-11 rounded-full border-none text-base text-[#0e0a06] font-bold flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:opacity-80 transition-opacity"
                        style={{ background: progTheme }}
                      >
                        <FontAwesomeIcon icon={faPlus} />
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={count}
                        onChange={(e) =>
                          setLocalProgram((prev) => ({
                            ...prev,
                            [ps.programId]: Math.max(0, Number(e.target.value)),
                          }))
                        }
                        className="flex-1 rounded-lg px-3 py-2.5 text-sm outline-none text-center font-semibold focus:ring-2 focus:ring-black/5 min-h-[42px]"
                        style={{ border: `1px solid ${rc(progTheme, 0.3)}` }}
                      />
                      <button
                        onClick={() => adjustProgram(ps.programId, "set")}
                        disabled={adjusting}
                        className="text-[#0e0a06] border-none rounded-lg px-5 py-2.5 text-xs font-semibold disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer active:opacity-80 transition-opacity min-h-[42px]"
                        style={{ background: progTheme }}
                      >
                        Set
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-8 py-4 border-t border-[#f0ece4] shrink-0">
              <button
                onClick={() => setEditingCustomer(null)}
                className="w-full bg-transparent border border-[#e0dbd2] rounded-lg py-3 text-sm text-[#666] cursor-pointer active:bg-[#f8f5f0] transition-colors min-h-[44px]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

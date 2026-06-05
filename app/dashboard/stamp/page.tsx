"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCoffee,
  faUser,
  faPlus,
  faCheck,
  faGift,
  faArrowRight,
  faRotate,
  faTriangleExclamation,
  faMagnifyingGlass,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

interface StampResult {
  customer: { id: string; name: string | null; phone: string };
  activeStamps: number;
  stampGoal: number;
  isRewardReady: boolean;
  reward: string;
  isProgramStamp?: boolean;
  programId?: string;
  programName?: string;
}

interface ProgramStampInfo {
  programId: string;
  programName: string;
  description: string | null;
  stampLogo: string | null;
  themeColor: string | null;
  activeStamps: number;
  totalStamps: number;
  totalRedemptions: number;
  stampGoal: number;
  reward: string;
  isRewardReady: boolean;
}

interface CustomerLookup {
  exists: boolean;
  customer?: {
    id: string;
    name: string | null;
    phone: string;
    createdAt: string;
    activeStamps: number;
    totalStamps: number;
    totalRedemptions: number;
    isRewardReady: boolean;
  };
  shopGoal: number;
  shopReward: string;
  shopLogo: string | null;
  stampLogo: string | null;
  themeColor: string | null;
  programStamps: ProgramStampInfo[];
}

interface LoyaltyProgram {
  id: string;
  name: string;
  description: string | null;
  stampGoal: number;
  reward: string;
  stampLogo: string | null;
  themeColor: string | null;
  active: boolean;
}

function rc(hex: string, a: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16),
    g = parseInt(h.slice(2, 4), 16),
    b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export default function StampPage() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<StampResult | null>(null);
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [redeemed, setRedeemed] = useState(false);
  const [error, setError] = useState("");
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const [programs, setPrograms] = useState<LoyaltyProgram[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<string | null>(null);
  const [programsLoading, setProgramsLoading] = useState(true);

  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupMatches, setLookupMatches] = useState<
    { id: string; name: string | null; phone: string }[]
  >([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerLookup | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [redeemingProgram, setRedeemingProgram] = useState<string | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);

  const theme = "#e8a24b";

  useEffect(() => {
    if (!lookupQuery.trim()) {
      setLookupMatches([]);
      setDropdownOpen(false);
      setSelectedCustomer(null);
      return;
    }
    const t = setTimeout(() => searchCustomer(lookupQuery.trim()), 350);
    return () => clearTimeout(t);
  }, [lookupQuery]);

  async function searchCustomer(q: string) {
    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/customer-lookup?q=${encodeURIComponent(q)}`,
      );
      const data = await res.json();
      if (data.success && data.data.matches?.length > 0) {
        setLookupMatches(data.data.matches);
        setDropdownOpen(true);
        setSelectedCustomer(null);
      } else {
        setLookupMatches([]);
        setDropdownOpen(false);
      }
    } catch {
      setLookupMatches([]);
      setDropdownOpen(false);
    } finally {
      setLookupLoading(false);
    }
  }

  async function selectCustomer(id: string) {
    setDropdownOpen(false);
    setLookupLoading(true);
    try {
      const res = await fetch(`/api/customer-lookup?id=${id}`);
      const data = await res.json();
      if (data.success) setSelectedCustomer(data.data);
    } catch {
    } finally {
      setLookupLoading(false);
    }
  }

  async function addStamp(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return setError("Phone number is required");
    setLoading(true);
    setError("");
    setResult(null);
    setRedeemed(false);
    try {
      let res: Response;
      let data: any;
      if (selectedProgram) {
        res = await fetch(`/api/loyalty-programs/${selectedProgram}/stamps`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: phone.trim(),
            name: name.trim() || undefined,
          }),
        });
      } else {
        res = await fetch("/api/stamps/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: phone.trim(),
            name: name.trim() || undefined,
          }),
        });
      }
      data = await res.json();
      if (!data.success) {
        setError(data.error);
        return;
      }
      const resultData = data.data;
      if (selectedProgram) {
        resultData.isProgramStamp = true;
        resultData.programId = selectedProgram;
      }
      setResult(resultData);
      if (selectedCustomer?.customer)
        selectCustomer(selectedCustomer.customer.id);
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function redeemReward() {
    if (!result) return;
    setRedeemLoading(true);
    setError("");
    try {
      let res: Response;
      let data: any;
      if (result.isProgramStamp && result.programId) {
        res = await fetch(`/api/loyalty-programs/${result.programId}/redeem`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customerId: result.customer.id }),
        });
      } else {
        res = await fetch("/api/stamps/redeem", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customerId: result.customer.id }),
        });
      }
      data = await res.json();
      if (!data.success) {
        setError(data.error);
        return;
      }
      setRedeemed(true);
      if (selectedCustomer?.customer)
        selectCustomer(selectedCustomer.customer.id);
    } catch {
      setError("Redemption failed. Try again.");
    } finally {
      setRedeemLoading(false);
    }
  }

  async function redeemProgramStamp(programId: string, customerId: string) {
    setRedeemingProgram(programId);
    setError("");
    setRedeemSuccess(null);
    try {
      const res = await fetch(`/api/loyalty-programs/${programId}/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error);
        return;
      }
      setRedeemSuccess(data.data.programName);
      if (selectedCustomer?.customer)
        selectCustomer(selectedCustomer.customer.id);
    } catch {
      setError("Redemption failed.");
    } finally {
      setRedeemingProgram(null);
    }
  }

  async function redeemDefaultStamp(customerId: string) {
    setRedeemLoading(true);
    setError("");
    setRedeemSuccess(null);
    try {
      const res = await fetch("/api/stamps/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error);
        return;
      }
      setRedeemSuccess("Default Stamp");
      if (selectedCustomer?.customer)
        selectCustomer(selectedCustomer.customer.id);
    } catch {
      setError("Redemption failed.");
    } finally {
      setRedeemLoading(false);
    }
  }

  function reset() {
    setPhone("");
    setName("");
    setResult(null);
    setError("");
    setRedeemed(false);
    setTimeout(() => phoneInputRef.current?.focus(), 100);
  }

  useEffect(() => {
    fetchPrograms();
  }, []);

  async function fetchPrograms() {
    setProgramsLoading(true);
    try {
      const res = await fetch("/api/loyalty-programs");
      const data = await res.json();
      if (data.success) {
        const activePrograms = data.data.filter(
          (p: LoyaltyProgram) => p.active,
        );
        setPrograms(activePrograms);
        if (activePrograms.length === 1)
          setSelectedProgram(activePrograms[0].id);
      }
    } catch {
    } finally {
      setProgramsLoading(false);
    }
  }

  function StampMini({
    active,
    goal,
    themeColor,
    logo,
  }: {
    active: number;
    goal: number;
    themeColor: string;
    logo: string | null;
  }) {
    const cols = goal <= 7 ? goal : Math.ceil(goal / 2);
    return (
      <div
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {Array.from({ length: goal }).map((_, i) => (
          <div
            key={i}
            className="aspect-square rounded-[5px] flex items-center justify-center text-[11px]"
            style={{
              background: i < active ? `${themeColor}20` : "#f5f0e8",
              border: `1px solid ${i < active ? `${themeColor}40` : "#e0dbd2"}`,
              fontSize: i < active ? 11 : 0,
            }}
          >
            {i < active ? logo || "☕" : ""}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-[Georgia,serif] text-[26px] font-bold text-[#1a1208] m-0 flex items-center gap-3">
          <span
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#e8a24b]"
            style={{ background: `${theme}15` }}
          >
            <FontAwesomeIcon icon={faCoffee} className="text-lg" />
          </span>
          Stamp Management
        </h1>
        <p className="text-[#888] text-sm mt-1.5 ml-[52px]">
          Add stamps and manage customer loyalty
        </p>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        {/* LEFT: Add Stamp Form */}
        <div className="md:col-span-1">
          <div className="bg-white border border-[#ede8e0] rounded-2xl p-5 shadow-sm sticky top-4">
            <div className="flex items-center gap-2 mb-4 text-xs text-[#999] font-semibold">
              <span
                className="w-[22px] h-[22px] rounded-full text-white text-[11px] font-bold inline-flex items-center justify-center"
                style={{ background: theme }}
              >
                1
              </span>
              Add Stamp
            </div>

            <form onSubmit={addStamp}>
              {/* Phone */}
              <div className="mb-3">
                <label className="flex items-center gap-1.5 text-xs text-[#555] mb-1.5 font-semibold">
                  Phone <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    ref={phoneInputRef}
                    type="tel"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="98XXXXXXXX"
                    required
                    className="w-full border-[1.5px] border-[#e0dbd2] rounded-[10px] py-2.5 px-3.5 pl-9 text-sm text-[#1a1208] outline-none bg-[#faf8f5] font-mono tracking-wider transition-all duration-200 focus:border-[#e8a24b] focus:bg-white focus:ring-2 focus:ring-[rgba(232,162,75,0.12)]"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999] text-[13px]">
                    <FontAwesomeIcon icon={faUser} />
                  </span>
                </div>
              </div>

              {/* Name */}
              <div className="mb-3">
                <label className="text-xs text-[#555] mb-1.5 font-semibold block">
                  Name <span className="text-[#bbb] font-normal">(opt)</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 80))}
                  placeholder="Sita Sharma"
                  className="w-full border-[1.5px] border-[#e0dbd2] rounded-[10px] py-2.5 px-3.5 text-[13px] text-[#1a1208] outline-none bg-[#faf8f5] transition-all duration-200 focus:border-[#e8a24b] focus:bg-white focus:ring-2 focus:ring-[rgba(232,162,75,0.12)]"
                />
              </div>

              {/* Program selector */}
              {programsLoading ? (
                <div className="mb-3 py-2 bg-[#faf8f5] rounded-lg text-[11px] text-[#999] text-center">
                  Loading…
                </div>
              ) : programs.length > 0 ? (
                <div className="mb-3">
                  <label className="text-xs text-[#555] mb-1.5 font-semibold block">
                    Stamp Type
                  </label>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedProgram(null)}
                      className="rounded-lg py-2.5 px-1.5 cursor-pointer text-center transition-all"
                      style={{
                        background: !selectedProgram ? `${theme}18` : "#faf8f5",
                        border: `2px solid ${!selectedProgram ? theme : "#e0dbd2"}`,
                      }}
                    >
                      <div className="text-lg">☕</div>
                      <div
                        className="text-[9px] font-bold"
                        style={{ color: !selectedProgram ? theme : "#666" }}
                      >
                        Default
                      </div>
                    </button>
                    {programs.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProgram(p.id)}
                        className="rounded-lg py-2.5 px-1.5 cursor-pointer text-center transition-all"
                        style={{
                          background:
                            selectedProgram === p.id ? `${theme}18` : "#faf8f5",
                          border: `2px solid ${selectedProgram === p.id ? theme : "#e0dbd2"}`,
                        }}
                      >
                        <div className="text-lg">{p.stampLogo || "☕"}</div>
                        <div
                          className="text-[9px] font-bold truncate"
                          style={{
                            color: selectedProgram === p.id ? theme : "#666",
                          }}
                        >
                          {p.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-2.5 py-2 text-xs text-red-600 mb-3 flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faTriangleExclamation} />
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full border-none rounded-[10px] py-3 text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:bg-[#ccc] disabled:cursor-not-allowed cursor-pointer text-[#0e0a06]"
                style={{ background: loading ? "#ccc" : theme }}
              >
                {loading ? (
                  "Adding…"
                ) : (
                  <>
                    <FontAwesomeIcon icon={faPlus} /> Add Stamp
                  </>
                )}
              </button>
            </form>

            {/* Result Box */}
            {result && (
              <div
                className="mt-4 p-3 rounded-[10px] border-[1.5px]"
                style={{
                  background: redeemed
                    ? "#f0fdf4"
                    : result.isRewardReady
                      ? "#fffbeb"
                      : "#faf8f5",
                  borderColor: redeemed
                    ? "#22c55e40"
                    : result.isRewardReady
                      ? "#f59e0b40"
                      : "#e0dbd2",
                }}
              >
                {redeemed ? (
                  <>
                    <div className="text-xs font-bold text-green-500 mb-1">
                      ✓ Redeemed
                    </div>
                    <div className="text-xs text-[#1a1208] mb-2">
                      Free {result.reward}
                    </div>
                    <button
                      onClick={reset}
                      className="w-full text-[#0e0a06] border-none rounded-lg py-2 text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                      style={{ background: theme }}
                    >
                      Next <FontAwesomeIcon icon={faArrowRight} />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-bold text-green-500 mb-1">
                      ✓ Stamp added
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-[30px] h-[30px] rounded-lg flex items-center justify-center text-[13px] font-extrabold shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${rc(theme, 0.25)}, ${rc(theme, 0.12)})`,
                          color: theme,
                        }}
                      >
                        {(result.customer.name || result.customer.phone)
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-[#1a1208]">
                          {result.customer.name || "No name"}
                        </div>
                        <div className="text-[10px] text-[#666] font-mono">
                          {result.customer.phone}
                        </div>
                      </div>
                    </div>
                    <div className="h-1 bg-[#f0ece4] rounded-sm overflow-hidden mb-1.5">
                      <div
                        className="h-full rounded-sm"
                        style={{
                          width: `${Math.min(100, (result.activeStamps / result.stampGoal) * 100)}%`,
                          background: theme,
                        }}
                      />
                    </div>
                    <div className="text-[11px] text-[#666] text-center mb-1.5">
                      {result.activeStamps}/{result.stampGoal} stamps
                      {result.isRewardReady && (
                        <span className="text-amber-600 font-semibold">
                          {" "}
                          — Reward ready!
                        </span>
                      )}
                    </div>
                    {result.isRewardReady && (
                      <button
                        onClick={redeemReward}
                        disabled={redeemLoading}
                        className="w-full text-[#0e0a06] border-none rounded-lg py-2 text-xs font-bold mb-1.5 flex items-center justify-center gap-1.5 disabled:bg-[#ccc] disabled:cursor-not-allowed cursor-pointer"
                        style={{
                          background: redeemLoading ? "#ccc" : "#f59e0b",
                        }}
                      >
                        {redeemLoading ? (
                          "Redeeming…"
                        ) : (
                          <>
                            <FontAwesomeIcon icon={faGift} /> Redeem Free{" "}
                            {result.reward}
                          </>
                        )}
                      </button>
                    )}
                    <button
                      onClick={reset}
                      className="w-full bg-transparent border-[1.5px] border-[#e0dbd2] rounded-lg py-2 text-[11px] text-[#666] cursor-pointer flex items-center justify-center gap-1.5 hover:bg-gray-50 transition-colors"
                    >
                      <FontAwesomeIcon icon={faRotate} /> Next Customer
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Customer Lookup */}
        <div className="md:col-span-2">
          <div className="bg-white border border-[#ede8e0] rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4 text-xs text-[#999] font-semibold">
              <span className="w-[22px] h-[22px] rounded-full bg-[#666] text-white text-[10px] inline-flex items-center justify-center">
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </span>
              Search Customer
            </div>

            <div className="relative">
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value.slice(0, 80))}
                placeholder="Search by phone or name…"
                className="w-full border-[1.5px] border-[#e0dbd2] rounded-[10px] py-2.5 px-3.5 pl-9 text-sm text-[#1a1208] outline-none bg-[#faf8f5] transition-all duration-200 focus:border-[#e8a24b] focus:bg-white focus:ring-2 focus:ring-[rgba(232,162,75,0.12)]"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999] text-[13px]">
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </span>
              {lookupQuery && (
                <button
                  onClick={() => {
                    setLookupQuery("");
                    setLookupMatches([]);
                    setSelectedCustomer(null);
                    setDropdownOpen(false);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-transparent border-none text-[#999] cursor-pointer text-sm hover:text-[#666]"
                >
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              )}
            </div>

            {/* Dropdown */}
            {dropdownOpen && lookupMatches.length > 0 && (
              <div className="mt-2 bg-white border border-[#e0dbd2] rounded-[10px] overflow-hidden max-h-[200px] overflow-y-auto">
                {lookupMatches.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => selectCustomer(m.id)}
                    disabled={lookupLoading}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 bg-transparent border-b border-[#f0ece4] text-left cursor-pointer hover:bg-[#faf8f5] disabled:cursor-not-allowed transition-colors"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[13px] font-bold shrink-0"
                      style={{ background: `${theme}15`, color: theme }}
                    >
                      {(m.name || m.phone).charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-[13px] text-[#1a1208]">
                        {m.name || "No name"}
                      </div>
                      <div className="text-[11px] text-[#666] font-mono">
                        {m.phone}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Loading / Not found states */}
            {lookupLoading && !selectedCustomer && (
              <div className="text-center py-8 text-[#999] text-[13px]">
                Searching…
              </div>
            )}
            {!lookupLoading &&
              !selectedCustomer &&
              lookupQuery.trim().length > 0 &&
              lookupMatches.length === 0 && (
                <div className="text-center py-8 text-[#999] text-[13px]">
                  No customer found for &quot;{lookupQuery}&quot;
                </div>
              )}

            {/* Customer Info */}
            {!lookupLoading && selectedCustomer && (
              <div className="mt-4">
                {/* Customer Header */}
                <div
                  className="flex items-center gap-3 mb-4 p-3 rounded-xl border border-[#ede8e0]"
                  style={{
                    background: "linear-gradient(135deg, #faf8f5, #f5f2ed)",
                  }}
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-extrabold shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${rc(selectedCustomer.themeColor || theme, 0.25)}, ${rc(selectedCustomer.themeColor || theme, 0.12)})`,
                      color: selectedCustomer.themeColor || theme,
                    }}
                  >
                    {(
                      selectedCustomer.customer?.name ||
                      selectedCustomer.customer?.phone ||
                      ""
                    )
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-[15px] text-[#1a1208]">
                      {selectedCustomer.customer?.name || "No name"}
                    </div>
                    <div className="text-xs text-[#666] font-mono">
                      {selectedCustomer.customer?.phone}
                    </div>
                  </div>
                </div>

                {/* Redeem success toast */}
                {redeemSuccess && (
                  <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs text-green-800 font-semibold mb-3 flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faCheck} /> Redeemed: {redeemSuccess}
                    <button
                      onClick={() => setRedeemSuccess(null)}
                      className="ml-auto bg-transparent border-none text-green-800 cursor-pointer text-xs"
                    >
                      <FontAwesomeIcon icon={faXmark} />
                    </button>
                  </div>
                )}

                {/* Stamp Cards List */}
                <div className="flex flex-col gap-1.5">
                  {/* Default Stamp Row */}
                  <div className="flex items-stretch gap-2.5 px-3 py-2.5 bg-white border border-[#ede8e0] rounded-[10px]">
                    <span className="text-xl shrink-0 flex items-center">
                      ☕
                    </span>
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="h-[5px] bg-[#f0ece4] rounded-sm overflow-hidden">
                          <div
                            className="h-full rounded-sm"
                            style={{
                              width: `${Math.min(100, ((selectedCustomer.customer?.activeStamps || 0) / selectedCustomer.shopGoal) * 100)}%`,
                              background: theme,
                            }}
                          />
                        </div>
                        <div className="text-[10px] font-semibold text-[#999] mt-1">
                          Default
                          {selectedCustomer.customer?.isRewardReady && (
                            <button
                              onClick={() =>
                                redeemDefaultStamp(
                                  selectedCustomer.customer!.id,
                                )
                              }
                              disabled={redeemLoading}
                              title={`Redeem Free ${selectedCustomer.shopReward}`}
                              className="text-[#0e0a06] border-none rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer mt-1 self-start disabled:bg-[#ccc] disabled:cursor-not-allowed"
                              style={{
                                background: redeemLoading ? "#ccc" : "#f59e0b",
                              }}
                            >
                              {redeemLoading ? (
                                "…"
                              ) : (
                                <>
                                  <FontAwesomeIcon icon={faGift} /> Free{" "}
                                  {selectedCustomer.shopReward}
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div
                      className="text-[13px] font-bold shrink-0 flex items-center"
                      style={{ color: theme }}
                    >
                      {selectedCustomer.customer?.activeStamps}
                      <span className="text-[#ccc] mx-0.5">/</span>
                      {selectedCustomer.shopGoal}
                    </div>
                  </div>

                  {/* Program Stamp Rows */}
                  {selectedCustomer.programStamps.map((ps) => {
                    const progTheme = ps.themeColor || theme;
                    return (
                      <div
                        key={ps.programId}
                        className="flex items-stretch gap-2.5 px-3 py-2.5 bg-white rounded-[10px]"
                        style={{ border: `1px solid ${rc(progTheme, 0.2)}` }}
                      >
                        <span className="text-xl shrink-0 flex items-center">
                          {ps.stampLogo || "☕"}
                        </span>
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="h-[5px] bg-[#f0ece4] rounded-sm overflow-hidden">
                              <div
                                className="h-full rounded-sm"
                                style={{
                                  width: `${Math.min(100, (ps.activeStamps / ps.stampGoal) * 100)}%`,
                                  background: progTheme,
                                }}
                              />
                            </div>
                            <div
                              className="text-[10px] font-semibold mt-1 truncate"
                              style={{ color: progTheme }}
                            >
                              {ps.programName}
                              {ps.isRewardReady && (
                                <button
                                  onClick={() =>
                                    redeemProgramStamp(
                                      ps.programId,
                                      selectedCustomer.customer!.id,
                                    )
                                  }
                                  disabled={redeemingProgram === ps.programId}
                                  title={`Redeem Free ${ps.reward}`}
                                  className="text-[#0e0a06] border-none rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer mt-1 self-start disabled:bg-[#ccc] disabled:cursor-not-allowed"
                                  style={{
                                    background:
                                      redeemingProgram === ps.programId
                                        ? "#ccc"
                                        : progTheme,
                                  }}
                                >
                                  {redeemingProgram === ps.programId ? (
                                    "…"
                                  ) : (
                                    <>
                                      <FontAwesomeIcon icon={faGift} /> Free{" "}
                                      {ps.reward}
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                        <div
                          className="text-[13px] font-bold shrink-0 flex items-center"
                          style={{ color: progTheme }}
                        >
                          {ps.activeStamps}
                          <span className="text-[#ccc] mx-0.5">/</span>
                          {ps.stampGoal}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

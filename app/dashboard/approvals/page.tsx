"use client";
import { faCircleCheck, faCog } from "@fortawesome/free-solid-svg-icons";
import {
  faBell,
  faLightbulb,
  faTimes,
  faVolumeUp,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState, useCallback, useRef } from "react";

interface StampRequest {
  id: string;
  phone: string;
  name: string | null;
  createdAt: string;
  activeStamps: number;
  stampGoal: number;
  customerId: string;
  maxRequestTtl?: number;
  expiresAt?: string;
  programId?: undefined;
  program?: undefined;
}
interface ProgramRequest {
  id: string;
  phone: string;
  name: string | null;
  createdAt: string;
  activeStamps: number;
  customerId: string;
  programId: string;
  program: {
    id: string;
    name: string;
    stampGoal: number;
    reward: string;
    themeColor: string | null;
    stampLogo: string | null;
  };
  maxRequestTtl?: number;
  expiresAt?: string;
}
type AnyRequest = StampRequest | ProgramRequest;

function isProgramRequest(r: AnyRequest): r is ProgramRequest {
  return !!(r as ProgramRequest).program;
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

async function subscribeToPush() {
  try {
    if (!("serviceWorker" in navigator) || !("PushManager" in window))
      return false;
    const res = await fetch("/api/push/subscribe");
    const d = await res.json();
    if (!d.success) return false;

    const reg = await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    const sub =
      existing ||
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(d.data.publicKey),
      }));
    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscription: sub.toJSON(), type: "shop" }),
    });
    return true;
  } catch {
    return false;
  }
}

export default function ApprovalsPage() {
  const [legacyRequests, setLegacyRequests] = useState<StampRequest[]>([]);
  const [programRequests, setProgramRequests] = useState<ProgramRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    msg: string;
    type: "success" | "error";
  } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false); // New state for mobile drawer
  const prevCountRef = useRef(-1);
  const audioCtxRef = useRef<AudioContext | null>(null);

  function showToast(msg: string, type: "success" | "error") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }

  useEffect(() => {
    setPushSupported("serviceWorker" in navigator && "PushManager" in window);
    if ("PushManager" in window) {
      navigator.serviceWorker.ready
        .then((reg) =>
          reg.pushManager.getSubscription().then((sub) => {
            if (sub) setPushEnabled(true);
          }),
        )
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  function unlockAudio() {
    try {
      if (!audioCtxRef.current)
        audioCtxRef.current = new (
          window.AudioContext || (window as any).webkitAudioContext
        )();
      if (audioCtxRef.current.state === "suspended")
        audioCtxRef.current.resume();
      setSoundEnabled(true);
    } catch {}
  }

  const playSound = useCallback((freqs: number[], durations: number[]) => {
    try {
      const ctx = audioCtxRef.current;
      if (!ctx || ctx.state !== "running") return;
      freqs.forEach((freq, i) => {
        const delay = durations.slice(0, i).reduce((a, b) => a + b, 0);
        const osc = ctx.createOscillator(),
          gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = "sine";
        gain.gain.setValueAtTime(0.3, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + delay + durations[i],
        );
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + durations[i]);
      });
    } catch {}
  }, []);

  const playNewRequestSound = useCallback(
    () => playSound([880, 660], [0.2, 0.2]),
    [playSound],
  );
  const playApproveSound = useCallback(
    () => playSound([523, 659, 784], [0.1, 0.1, 0.3]),
    [playSound],
  );

  const fetchRequests = useCallback(async () => {
    try {
      const [legacyRes, programRes] = await Promise.all([
        fetch("/api/requests"),
        fetch("/api/program-requests"),
      ]);
      const [legacyData, programData] = await Promise.all([
        legacyRes.json(),
        programRes.json(),
      ]);
      const newLegacy: StampRequest[] = legacyData.success
        ? legacyData.data
        : [];
      const newProgram: ProgramRequest[] = programData.success
        ? programData.data
        : [];
      const totalNew = newLegacy.length + newProgram.length;

      if (prevCountRef.current >= 0 && totalNew > prevCountRef.current) {
        playNewRequestSound();
        if (Notification.permission === "granted") {
          new Notification("New stamp request! ☕", {
            body: `${totalNew} customer${totalNew !== 1 ? "s" : ""} waiting for approval`,
            icon: "/icon-192.png",
            tag: "new-stamp-request",
          });
        }
      }
      prevCountRef.current = totalNew;
      setLegacyRequests(newLegacy);
      setProgramRequests(newProgram);
    } finally {
      setLoading(false);
    }
  }, [playNewRequestSound]);

  useEffect(() => {
    prevCountRef.current = -1;
    fetchRequests();
    const t = setInterval(fetchRequests, 3000);
    return () => clearInterval(t);
  }, [fetchRequests]);

  async function handleAction(
    id: string,
    action: "approve" | "reject",
    isProgram: boolean,
  ) {
    setActionLoading(id + action);
    try {
      const url = isProgram
        ? `/api/program-requests/${id}`
        : `/api/requests/${id}`;
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!data.success) {
        showToast(data.error, "error");
        return;
      }
      if (isProgram)
        setProgramRequests((prev) => prev.filter((r) => r.id !== id));
      else setLegacyRequests((prev) => prev.filter((r) => r.id !== id));
      prevCountRef.current = Math.max(0, prevCountRef.current - 1);

      if (action === "approve") {
        playApproveSound();
        const d = data.data;
        const name = d.customer?.name || "Customer";
        const programLabel = d.programName ? ` (${d.programName})` : "";
        showToast(
          d.isRewardReady
            ? `🎉 ${name} earned a FREE reward!${programLabel}`
            : `✓ Stamp approved — ${name} has ${d.activeStamps}/${d.stampGoal}${programLabel}`,
          "success",
        );
      } else {
        showToast("Request rejected", "error");
      }
    } catch {
      showToast("Action failed", "error");
    } finally {
      setActionLoading(null);
    }
  }

  async function enablePush() {
    unlockAudio();
    if (Notification.permission === "default")
      await Notification.requestPermission();
    if (Notification.permission === "granted") {
      const ok = await subscribeToPush();
      if (ok) {
        setPushEnabled(true);
        showToast("Push notifications enabled", "success");
      } else showToast("Push setup failed — check browser settings", "error");
    } else {
      showToast("Notification permission denied", "error");
    }
  }

  function timeAgo(s: string) {
    const sec = Math.floor((Date.now() - new Date(s).getTime()) / 1000);
    if (sec < 60) return `${sec}s ago`;
    if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
    return `${Math.floor(sec / 3600)}h ago`;
  }

  function timeRemaining(
    expiresAt: string | undefined,
    createdAt: string,
  ): { text: string; urgent: boolean } {
    if (!expiresAt) return { text: "", urgent: false };
    const remaining = Math.max(
      0,
      Math.floor((new Date(expiresAt).getTime() - now) / 1000),
    );
    const total = Math.floor(
      (new Date(expiresAt).getTime() - new Date(createdAt).getTime()) / 1000,
    );
    const urgent = remaining < 60 || remaining / total < 0.2;
    if (remaining <= 0) return { text: "Expired", urgent: true };
    if (remaining < 60) return { text: `${remaining}s left`, urgent: true };
    if (remaining < 3600)
      return {
        text: `${Math.floor(remaining / 60)}m ${remaining % 60}s left`,
        urgent,
      };
    return {
      text: `${Math.floor(remaining / 3600)}h ${Math.floor((remaining % 3600) / 60)}m left`,
      urgent,
    };
  }

  const allRequests = [
    ...legacyRequests.map((r) => ({ ...r, isProgram: false })),
    ...programRequests.map((r) => ({ ...r, isProgram: true })),
  ].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const totalCount = allRequests.length;
  const showAlertsActive = soundEnabled || pushEnabled;

  // Reusable Banner Content to avoid duplication between Desktop and Mobile views
  const AlertBannerContent = () => (
    <>
      {!pushEnabled ? (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex-1">
              <div className="font-semibold text-sm text-amber-900 mb-1">
                <FontAwesomeIcon icon={faBell} className="mr-1" /> Get instant
                alerts when customers arrive
              </div>
              <div className="text-xs text-amber-700 leading-relaxed">
                Enable push notifications to be alerted even when this tab isn't
                open. Sound alerts also require a tap to activate.
              </div>
            </div>
            <button
              onClick={enablePush}
              className="bg-amber-500 text-[#0e0a06] border-none rounded-lg px-4 py-2.5 text-[13px] font-bold cursor-pointer shrink-0 whitespace-nowrap hover:bg-amber-400 transition-colors"
            >
              {pushSupported ? (
                <>
                  <FontAwesomeIcon icon={faBell} className="mr-1" /> Enable
                  alerts
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faVolumeUp} className="mr-1" /> Enable
                  sound
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 p-3 rounded-xl flex items-center gap-2.5">
          <FontAwesomeIcon
            icon={pushEnabled ? faBell : faVolumeUp}
            className="text-green-800"
          />
          <span className="text-[13px] text-green-800 font-medium">
            {pushEnabled
              ? "Push + sound alerts active — you'll be notified even when the tab is closed"
              : "Sound alerts active"}
          </span>
        </div>
      )}
      <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex gap-2.5 items-start mt-3">
        <FontAwesomeIcon
          icon={faLightbulb}
          className="text-amber-700 mt-0.5 shrink-0"
        />
        <p className="text-[13px] text-amber-900 leading-relaxed m-0">
          Verify the customer is <strong>physically at the counter</strong>,
          then tap <strong>Approve</strong>. Their phone updates instantly.
        </p>
      </div>
    </>
  );

  return (
    <div className="max-w-[700px] relative">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[9999] text-white rounded-xl px-5 py-3 text-sm font-medium max-w-[380px] shadow-lg leading-relaxed ${toast.type === "success" ? "bg-green-800" : "bg-red-800"}`}
        >
          {toast.msg}
        </div>
      )}

      {/* Mobile Bottom Sheet Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative bg-white rounded-t-2xl p-5 pb-8 max-h-[80vh] overflow-y-auto shadow-2xl transform transition-transform">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-[#1a1208] text-base m-0">
                Alerts & Info
              </h3>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#888] hover:text-[#1a1208] bg-transparent border-none text-lg cursor-pointer p-1"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
            <AlertBannerContent />
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h1 className="font-[Georgia,serif] text-[26px] font-bold text-[#1a1208] m-0">
            Stamp Approvals
          </h1>
          <p className="text-[#888] text-sm mt-1 m-0">
            {loading
              ? "Loading…"
              : totalCount === 0
                ? "No pending requests · auto-refreshes every 5s"
                : `${totalCount} pending · refreshing every 5s`}
          </p>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="sm:hidden relative mt-1 p-2 text-[#888] hover:text-[#1a1208] bg-[#f8f5f0] rounded-lg border-none cursor-pointer transition-colors"
          aria-label="Open alerts and info menu"
        >
          <FontAwesomeIcon icon={faCog} className="text-lg" />
          {/* Green dot indicator if alerts are active */}
          {showAlertsActive && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full border-2 border-white" />
          )}
        </button>
      </div>

      {/* Desktop Compact Banners (hidden on mobile) */}
      <div className="hidden sm:flex flex-col gap-2 mb-5">
        {!pushEnabled ? (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 items-center gap-3 flex">
            <FontAwesomeIcon icon={faBell} className="text-amber-600 text-xs" />
            <p className="text-xs text-amber-800 flex-1 m-0 font-medium">
              Enable push notifications to get instant alerts when customers
              arrive.
            </p>
            <button
              onClick={enablePush}
              className="bg-amber-500 text-[#0e0a06] border-none rounded-md px-3 py-1 text-[11px] font-bold cursor-pointer shrink-0 whitespace-nowrap hover:bg-amber-400 transition-colors"
            >
              Enable
            </button>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 items-center gap-2 flex">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full shrink-0" />
            <span className="text-[11px] text-green-800 font-medium m-0">
              Push + sound alerts active
            </span>
          </div>
        )}

        <div className="bg-amber-50/50 border border-amber-100 rounded-lg px-3 py-2 items-center gap-2 flex">
          <FontAwesomeIcon
            icon={faLightbulb}
            className="text-amber-600 text-[10px]"
          />
          <p className="text-[11px] text-amber-800 m-0">
            Verify the customer is <strong>physically at the counter</strong>{" "}
            before approving.
          </p>
        </div>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="bg-white border border-[#ede8e0] rounded-[14px] p-12 text-center text-[#aaa]">
          Loading…
        </div>
      ) : allRequests.length === 0 ? (
        <div className="bg-white border border-[#ede8e0] rounded-[14px] py-16 px-8 text-center">
          <div className="text-[40px] mb-3 text-[#ede8e0]">
            <FontAwesomeIcon icon={faCircleCheck} />
          </div>
          <p className="text-[#888] text-[15px] m-0 font-medium">
            All clear — no pending requests
          </p>
          <p className="text-[#ccc] text-[13px] mt-1.5">
            New requests appear automatically with an alert
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {allRequests.map((r) => {
            const prog = r.isProgram ? (r as ProgramRequest).program : null;
            const stampGoal = prog
              ? prog.stampGoal
              : ((r as StampRequest).stampGoal ?? 7);
            const activeStamps = r.activeStamps;
            const pct = Math.min(
              100,
              Math.round((activeStamps / stampGoal) * 100),
            );
            const color = prog?.themeColor || "#e8a24b";
            const isApproving = actionLoading === r.id + "approve";
            const isRejecting = actionLoading === r.id + "reject";
            const timeData = r.expiresAt
              ? timeRemaining(r.expiresAt, r.createdAt)
              : null;
            const willComplete = activeStamps + 1 >= stampGoal;
            const rewardName = prog?.reward || "Free Item";

            return (
              <div
                key={r.id}
                className="bg-white border border-[#ede8e0] rounded-lg overflow-hidden shadow-sm transition-all duration-200"
              >
                <div
                  className="h-[3px]"
                  style={{
                    background: `linear-gradient(90deg, ${color}, ${color}cc)`,
                  }}
                />
                <div className="p-3 sm:p-3.5">
                  <div className="flex justify-between items-center mb-2.5">
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide"
                      style={{
                        background: `${color}15`,
                        border: `1px solid ${color}40`,
                        color,
                      }}
                    >
                      {prog ? prog.name : "Stamp Request"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {timeData && (
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${timeData.urgent ? "text-red-600 bg-red-50" : "text-green-600 bg-green-50"}`}
                        >
                          {timeData.text}
                        </span>
                      )}
                      <span className="text-[10px] text-[#999]">
                        {timeAgo(r.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="flex-[7] min-w-0">
                      <div className="font-bold text-[15px] text-[#1a1208] mb-0.5 truncate">
                        {r.name || "Anonymous Customer"}
                      </div>
                      <div className="text-xs text-[#666] font-mono tracking-wide mb-2.5">
                        {r.phone}
                      </div>
                      <div className="mb-1">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="flex-1 h-1.5 bg-[#f0ece4] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${pct}%`,
                                background: `linear-gradient(90deg, ${color}, ${color}dd)`,
                              }}
                            />
                          </div>
                          <span
                            className="text-[11px] font-bold whitespace-nowrap"
                            style={{ color }}
                          >
                            {activeStamps}/{stampGoal}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-[#888] font-medium">
                            {pct}% complete
                          </span>
                          {willComplete && (
                            <span className="text-[10px] font-semibold text-green-600">
                              Next: {rewardName}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex-[5] flex flex-col gap-2 w-full">
                      <button
                        onClick={() => {
                          unlockAudio();
                          handleAction(r.id, "approve", r.isProgram);
                        }}
                        disabled={!!actionLoading}
                        className="w-full py-3 sm:py-4 px-3 text-sm sm:text-[15px] font-extrabold text-white border-none rounded-lg flex items-center justify-center gap-1.5 tracking-wide transition-all duration-200 disabled:opacity-75 disabled:cursor-not-allowed"
                        style={{
                          background: `linear-gradient(135deg, ${color}, ${color}dd)`,
                          boxShadow: isApproving
                            ? "none"
                            : `0 4px 12px ${color}50`,
                        }}
                      >
                        {isApproving ? (
                          "Approving..."
                        ) : (
                          <>
                            <FontAwesomeIcon
                              icon={faCircleCheck}
                              className="text-base"
                            />{" "}
                            Accept
                          </>
                        )}
                      </button>
                      <button
                        onClick={() =>
                          handleAction(r.id, "reject", r.isProgram)
                        }
                        disabled={!!actionLoading}
                        className="w-full py-2.5 px-3 text-xs font-semibold text-red-600 border-[1.5px] border-red-200 rounded-md flex items-center justify-center gap-1 transition-all duration-200 disabled:opacity-65 disabled:cursor-not-allowed hover:bg-red-50"
                      >
                        {isRejecting ? (
                          "..."
                        ) : (
                          <>
                            <FontAwesomeIcon
                              icon={faTimes}
                              className="text-[11px]"
                            />{" "}
                            Reject
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

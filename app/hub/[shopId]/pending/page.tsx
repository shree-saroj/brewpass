"use client";
import { useState, useEffect, useRef, useCallback, use } from "react";
import {
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  MapPin,
  ShieldCheck,
  User,
  ArrowLeft,
  Info,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { StampCard } from "./../components";
import { useShopData, useAudioChime, persistWalletEntry } from "./../hooks";

export default function ScanPendingPage({
  params,
  searchParams,
}: {
  params: Promise<{ shopId: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const { shopId } = use(params);
  const sp = use(searchParams);
  const router = useRouter();
  const { shop, shopError } = useShopData(shopId);
  const { audioRef, unlockAudio, playChime } = useAudioChime();

  const phone = sp.phone || "";
  const programId = sp.programId || "";
  const programName = sp.programName || "";
  const activeStamps = parseInt(sp.activeStamps || "0", 10);
  const stampGoal = parseInt(sp.stampGoal || "0", 10);
  const reward = sp.reward || "";
  const themeColor = sp.themeColor || "";
  const customerName = sp.customerName || "";

  const [approvalStatus, setApprovalStatus] = useState<
    "waiting" | "approved" | "rejected" | "expired"
  >("waiting");
  const [approvedData, setApprovedData] = useState<{
    activeStamps: number;
    stampGoal: number;
    isRewardReady: boolean;
    reward: string;
  } | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activeTheme = themeColor || shop?.themeColor || "#D4A574";

  const pollApproval = useCallback(async () => {
    try {
      const url = programId
        ? `/api/public/approval?phone=${encodeURIComponent(phone)}&shopId=${shopId}&programId=${programId}`
        : `/api/public/approval?phone=${encodeURIComponent(phone)}&shopId=${shopId}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.success) return;
      if (data.data.status === "approved") {
        if (pollRef.current) clearInterval(pollRef.current);
        setApprovalStatus("approved");
        setApprovedData(data.data);
        if (shop) {
          persistWalletEntry({
            shopId,
            shop,
            customer: null,
            phone,
            activeStamps: data.data.activeStamps,
            stampGoal: data.data.stampGoal,
            reward: data.data.reward,
            themeColor,
          });
        }
        playChime([
          { freq: 523, delay: 0, dur: 0.15 },
          { freq: 659, delay: 0.16, dur: 0.15 },
          { freq: 784, delay: 0.32, dur: 0.4 },
        ]);
        if (Notification.permission === "granted") {
          new Notification("Stamp approved! ☕", {
            body: data.data.isRewardReady
              ? `🎉 You earned a free ${data.data.reward}!`
              : `You now have ${data.data.activeStamps}/${data.data.stampGoal} stamps.`,
            icon: "/icon-192.png",
          });
        }
      } else if (data.data.status === "rejected") {
        if (pollRef.current) clearInterval(pollRef.current);
        setApprovalStatus("rejected");
      } else if (data.data.status === "expired") {
        if (pollRef.current) clearInterval(pollRef.current);
        setApprovalStatus("expired");
      }
    } catch {}
  }, [
    phone,
    shop,
    shopId,
    programId,
    playChime,
    themeColor,
  ]);

  // CRITICAL: Reset state on shopId change (browser history support)
  useEffect(() => {
    setApprovalStatus("waiting");
    setApprovedData(null);
  }, [shopId]);

  // Start polling on mount
  useEffect(() => {
    setApprovalStatus("waiting");
    pollRef.current = setInterval(pollApproval, 3000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [pollApproval]);

  // Request notification permission
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Unlock audio on interaction
  useEffect(() => {
    const handler = () => {
      try {
        if (!audioRef.current)
          audioRef.current = new (
            window.AudioContext || (window as any).webkitAudioContext
          )();
        if (audioRef.current.state === "suspended") audioRef.current.resume();
      } catch {}
    };
    window.addEventListener("click", handler, { once: true });
    return () => window.removeEventListener("click", handler);
  }, [audioRef]);

  async function handleCancel() {
    if (pollRef.current) clearInterval(pollRef.current);
    try {
      await fetch("/api/public/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopId,
          phone: phone.trim(),
          programId: programId || undefined,
        }),
      });
    } catch {}
    router.push(`/hub/${shopId}`);
  }

  if (shopError) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8 text-center">
        <div className="max-w-xs">
          <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/5 shadow-2xl">
            <AlertCircle className="w-10 h-10 text-red-500/50" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Shop not found</h2>
          <p className="text-gray-500 text-sm mb-8">The café you're looking for doesn't exist or has been moved.</p>
          <button 
            onClick={() => router.push('/customer/hub')}
            className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-white font-bold transition-all active:scale-[0.98]"
          >
            Go to My Hub
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#f0e6d2] selection:bg-[#D4A574]/30 font-sans pb-8">
      {/* RICH BACKGROUND GRADIENT */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full opacity-[0.07] blur-[120px]"
          style={{ background: activeTheme }}
        />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-[0.03] pointer-events-none" />
      </div>

      <div className="relative max-w-md mx-auto px-5 pt-6">
        
        {/* TOP NAVIGATION */}
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => router.push(`/hub/${shopId}`)}
            className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all active:scale-90"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          {approvalStatus === "waiting" && (
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500">
              <Clock className="w-2.5 h-2.5 animate-spin" />
              <span className="text-[9px] font-black uppercase tracking-[0.2em]">Polling...</span>
            </div>
          )}
        </div>

        {/* HEADER SECTION */}
        <div className="text-center mb-6">
          <div className="relative inline-block mb-4 group">
            <div className="absolute inset-0 bg-[#D4A574]/20 blur-2xl rounded-full scale-75 group-hover:scale-100 transition-transform duration-700 opacity-50" />
            <div className="relative p-1 rounded-[2.2rem] bg-gradient-to-b from-white/10 to-transparent border border-white/10 shadow-2xl">
              <div className="w-20 h-20 rounded-[1.8rem] overflow-hidden bg-[#111] shadow-inner">
                {shop?.shopLogo ? (
                  <img
                    src={shop.shopLogo}
                    alt={shop?.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#D4A574]/20 to-[#4A3828]/20 flex items-center justify-center text-3xl">
                    {shop?.stampLogo || "☕"}
                  </div>
                )}
              </div>
            </div>
          </div>

          <h1 className="text-2xl font-black mb-1 tracking-tight truncate px-4 text-white">
            {shop?.name || "BrewPass Café"}
          </h1>

          {shop?.address && (
            <div className="flex items-center justify-center gap-1.5 text-gray-500 mb-4 px-6 min-w-0">
              <MapPin className="w-3 h-3 text-[#D4A574]/50 flex-shrink-0" />
              <p className="text-[11px] font-medium truncate">{shop.address}</p>
            </div>
          )}

          <div className="max-w-xs mx-auto">
            <div
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[9px] font-black shadow-lg border backdrop-blur-md"
              style={{
                background: approvalStatus === "approved" 
                  ? "linear-gradient(145deg, rgba(34,197,94,0.15), rgba(34,197,94,0.08))"
                  : approvalStatus === "rejected"
                    ? "linear-gradient(145deg, rgba(239,68,68,0.15), rgba(239,68,68,0.08))"
                    : `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}08)`,
                color: approvalStatus === "approved" ? "#4ade80" : approvalStatus === "rejected" ? "#fca5a5" : activeTheme,
                borderColor: approvalStatus === "approved" ? "rgba(34,197,94,0.3)" : approvalStatus === "rejected" ? "rgba(239,68,68,0.3)" : `${activeTheme}30`,
              }}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${approvalStatus === "waiting" ? "animate-pulse" : ""}`}
                style={{ background: approvalStatus === "approved" ? "#22c55e" : approvalStatus === "rejected" ? "#ef4444" : activeTheme }}
              />
              <span className="uppercase tracking-[0.2em]">
                {approvalStatus === "waiting" && "Waiting for Staff"}
                {approvalStatus === "approved" && "Stamp Approved!"}
                {approvalStatus === "rejected" && "Rejected"}
                {approvalStatus === "expired" && "Expired"}
              </span>
            </div>
          </div>
        </div>

        <main className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          {/* WAITING STATE CONTAINER */}
          {approvalStatus === "waiting" && (
            <div className="space-y-4">
              <div className="bg-[#111]/80 backdrop-blur-xl rounded-[2rem] border border-white/5 p-6 shadow-2xl text-center">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="p-1.5 bg-amber-500/10 rounded-lg">
                    <Info className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <h3 className="text-[11px] font-bold text-white tracking-widest uppercase">Next Steps</h3>
                </div>
                
                <div className="space-y-3 text-left">
                  {[
                    { n: "1", t: "Show screen to café staff", icon: <User className="w-3.5 h-3.5" /> },
                    { n: "2", t: "Wait for staff to 'Approve'", icon: <ShieldCheck className="w-3.5 h-3.5" /> },
                  ].map((st) => (
                    <div key={st.n} className="flex items-center gap-3">
                      <div 
                        className="w-7 h-7 rounded-xl flex items-center justify-center text-[11px] font-black shadow-lg shrink-0"
                        style={{ background: `${activeTheme}15`, border: `1px solid ${activeTheme}20`, color: activeTheme }}
                      >
                        {st.n}
                      </div>
                      <p className="text-[12px] font-semibold text-gray-400 leading-tight">{st.t}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="scale-90 origin-top">
                <StampCard
                  activeStamps={activeStamps}
                  stampGoal={stampGoal}
                  shopId={shopId}
                  shopName={shop?.name}
                  reward={reward}
                  themeColor={activeTheme}
                  customerName={customerName || undefined}
                  customerPhone={phone}
                />
              </div>

              <button
                onClick={handleCancel}
                className="w-full py-4 bg-white/5 hover:bg-red-500/5 border border-white/10 hover:border-red-500/20 rounded-[1.5rem] text-gray-500 hover:text-red-400 font-black uppercase tracking-[0.2em] text-[10px] transition-all"
              >
                Cancel Request
              </button>
            </div>
          )}

          {/* APPROVED STATE CONTAINER */}
          {approvalStatus === "approved" && approvedData && (
            <div className="bg-[#111]/80 backdrop-blur-xl rounded-[2.5rem] border border-green-500/20 p-6 shadow-2xl relative overflow-hidden text-center animate-in zoom-in-95 duration-500">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
              
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/20 shadow-[0_0_40px_rgba(34,197,94,0.15)] relative z-10">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              
              <h2 className="text-xl font-black text-white mb-2 tracking-tight relative z-10">
                {approvedData.isRewardReady ? "Reward Ready! 🎉" : "Stamped!"}
              </h2>
              <p className="text-gray-400 text-xs mb-6 font-medium px-4 relative z-10 leading-relaxed">
                {approvedData.isRewardReady 
                  ? `Congratulations! You've earned a free ${approvedData.reward}.` 
                  : `You're now one step closer to your free ${approvedData.reward}.`}
              </p>

              <div className="mb-8 scale-[0.9] origin-center">
                <StampCard
                  activeStamps={approvedData.activeStamps}
                  stampGoal={approvedData.stampGoal}
                  shopId={shopId}
                  shopName={shop?.name}
                  reward={approvedData.reward}
                  themeColor={activeTheme}
                  customerName={customerName || undefined}
                  customerPhone={phone}
                />
              </div>

              <button
                onClick={() => router.push(`/hub/${shopId}`)}
                className="w-full py-5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 rounded-[1.8rem] text-white font-black uppercase tracking-[0.2em] text-[11px] transition-all shadow-xl active:scale-[0.98]"
              >
                Go to Hub
              </button>
            </div>
          )}

          {/* REJECTED STATE CONTAINER */}
          {approvalStatus === "rejected" && (
            <div className="bg-[#111]/80 backdrop-blur-xl rounded-[2.5rem] border border-red-500/20 p-8 shadow-2xl relative overflow-hidden text-center">
              <div className="w-20 h-20 bg-red-500/10 rounded-[1.8rem] flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                <XCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-xl font-black text-white mb-3 tracking-tight">Request Declined</h2>
              <p className="text-gray-500 text-sm mb-8 leading-relaxed px-4">
                Your request was not approved by the café staff. Please ask them if there was a problem.
              </p>
              <button
                onClick={() => router.push(`/hub/${shopId}?type=scan`)}
                className="w-full py-5 bg-white/5 hover:bg-[#D4A574]/10 border border-white/10 hover:border-[#D4A574]/30 rounded-[1.8rem] text-white font-black uppercase tracking-[0.2em] text-[11px] transition-all active:scale-[0.98]"
              >
                Try Again
              </button>
            </div>
          )}

          {/* EXPIRED STATE CONTAINER */}
          {approvalStatus === "expired" && (
            <div className="bg-[#111]/80 backdrop-blur-xl rounded-[2.5rem] border border-white/5 p-8 shadow-2xl relative overflow-hidden text-center">
              <div className="w-20 h-20 bg-white/5 rounded-[1.8rem] flex items-center justify-center mx-auto mb-6 border border-white/10">
                <Clock className="w-10 h-10 text-gray-500" />
              </div>
              <h2 className="text-xl font-black text-white mb-3 tracking-tight">Request Expired</h2>
              <p className="text-gray-500 text-sm mb-8 leading-relaxed px-4">
                The approval window timed out. Please send a new request when you're at the counter.
              </p>
              <button
                onClick={() => router.push(`/hub/${shopId}?type=scan`)}
                className="w-full py-5 bg-[#D4A574] hover:bg-[#c29665] rounded-[1.8rem] text-black font-black uppercase tracking-[0.2em] text-[11px] transition-all active:scale-[0.98]"
              >
                New Request
              </button>
            </div>
          )}

        </main>

        <footer className="mt-16 text-center">
          <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.4em]">
            Powered by BrewPass Nepal
          </p>
        </footer>
      </div>
    </div>
  );
}

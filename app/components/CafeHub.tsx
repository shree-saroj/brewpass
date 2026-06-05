"use client";
// app/components/CafeHub.tsx

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Coffee,
  CreditCard,
  ChevronRight,
  ChevronDown,
  Utensils,
  Wifi,
  Heart,
  MessageCircle,
  QrCode,
  MapPin,
  Sparkles,
  Ticket,
  Copy,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  X,
  HeartHandshake,
} from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faInstagram,
} from "@fortawesome/free-brands-svg-icons";
import HeartNoteWall from "@/app/components/HeartNoteWall";
import {
  useShopData,
  useGPS,
  useCustomerSession,
  setupPushNotifications,
} from "../hub/[shopId]/hooks";
import { faMapLocationDot } from "@fortawesome/free-solid-svg-icons";
import Facebook from "@/components/icons/social-media/facebook";
import Youtube from "@/components/icons/social-media/youtube";
import Tiktok from "@/components/icons/social-media/tiktok";
import Instagram from "@/components/icons/social-media/instagram";
import GoogleMaps from "@/components/icons/social-media/google-maps";

interface CafeHubProps {
  shopId: string;
  mode: "table" | "scan";
}

export default function CafeHub({ shopId, mode }: CafeHubProps) {
  const router = useRouter();
  const { shop, shopError, wifiQr, heartNotes, refreshHeartNotes } =
    useShopData(shopId);
  const { coords, currentCoords, requestLocation } = useGPS();
  const customer = useCustomerSession(shopId, shop);

  const [showHeartNoteModal, setShowHeartNoteModal] = useState(false);
  const [showLeaveNoteModal, setShowLeaveNoteModal] = useState(false);
  const [showWifiModal, setShowWifiModal] = useState(false);
  const [showProgram, setShowProgram] = useState(false);
  const [showOffers, setShowOffers] = useState(false);
  const [copied, setCopied] = useState(false);

  // Leave Note Form State
  const [noteText, setNoteText] = useState("");
  const [selectedMood, setSelectedMood] = useState("happy");
  const [selectedColor, setSelectedColor] = useState("#fef9c3");
  const [submittingNote, setSubmittingNote] = useState(false);
  const [noteStatus, setNoteStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );
  const [noteErrorMessage, setNoteErrorMessage] = useState("");
  const [locationChecking, setLocationChecking] = useState(false);

  // Setup push for customer
  useEffect(() => {
    if (customer) {
      setupPushNotifications("customer");
    }
  }, [customer]);

  const activeTheme = shop?.themeColor || "#D4A574";

  // Get theme color shades
  const themeColor = activeTheme;
  const themeColorMuted = activeTheme + "80"; // 50% opacity hex (simplified)
  const themeColorDark = activeTheme + "CC"; // 80% opacity hex (simplified)
  const themeColorLight = activeTheme + "14"; // 8% hex

  if (shopError) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-red-500/10 p-6 rounded-full mb-6">
          <Coffee className="w-12 h-12 text-red-500 opacity-50" />
        </div>
        <h1 className="text-2xl font-bold mb-2 text-white">Café Not Found</h1>
        <p className="text-gray-500 mb-8 max-w-xs">
          This café is not active in our network or the link is expired.
        </p>
        <button
          onClick={() => router.push("/customer/discover")}
          className="rounded-2xl px-8 py-3 font-bold transition-transform active:scale-95"
          style={{
            background: `linear-gradient(145deg, ${activeTheme}, ${activeTheme}CC)`,
            color: "#0a0700",
            boxShadow: `0 4px 16px ${activeTheme}40`,
          }}
        >
          Discover Cafés
        </button>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-[#D4A574]/20 border-t-[#D4A574] rounded-full animate-spin" />
          <Coffee className="w-6 h-6 text-[#D4A574] absolute inset-0 m-auto animate-pulse" />
        </div>
        <p className="text-gray-500 text-xs font-black uppercase tracking-[0.3em] animate-pulse">
          Brewing Experience
        </p>
      </div>
    );
  }

  const getInitial = (name: string) => name?.charAt(0).toUpperCase() || "B";

  const handleLeaveNote = async () => {
    if (!customer || !shop) return;
    setSubmittingNote(true);
    setNoteStatus("idle");
    setNoteErrorMessage("");

    try {
      // 1. Geo-fencing check if enabled
      let finalCoords = currentCoords;
      if (shop.locationSet) {
        setLocationChecking(true);
        try {
          finalCoords = await requestLocation(true);
          const { isWithinRadius } = await import("@/lib/geo");
          const ok = isWithinRadius(
            finalCoords.lat,
            finalCoords.lng,
            shop.latitude!,
            shop.longitude!,
            shop.radiusMeters || 100,
          );
          if (!ok) {
            setNoteStatus("error");
            setSubmittingNote(false);
            setLocationChecking(false);
            return;
          }
        } catch (e) {
          setNoteStatus("error");
          setSubmittingNote(false);
          setLocationChecking(false);
          return;
        }
        setLocationChecking(false);
      }

      // 2. Submit note
      const res = await fetch("/api/public/heart-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopId,
          noteText,
          mood: selectedMood,
          color: selectedColor,
          phone: customer.phone,
          authorName: customer.name,
          latitude: finalCoords?.lat,
          longitude: finalCoords?.lng,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setNoteStatus("success");
        setNoteText("");
        refreshHeartNotes();
        setTimeout(() => {
          setShowLeaveNoteModal(false);
          setNoteStatus("idle");
        }, 2000);
      } else {
        setNoteStatus("error");
        setNoteErrorMessage(
          data.error || "Something went wrong. Please try again.",
        );
        console.error("Submission failed:", data.error);
      }
    } catch (error) {
      setNoteStatus("error");
      setNoteErrorMessage("Network error. Please check your connection.");
      console.error("Network error:", error);
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleCopyPassword = () => {
    if (wifiQr?.password) {
      navigator.clipboard.writeText(wifiQr.password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pb-20 font-sans selection:bg-[#D4A574]/30">
      <div className="max-w-md mx-auto relative">
        {/* Header Section */}
        <div className="bg-gradient-to-br from-[#1A1A1A] via-[#0A0A0A] to-black px-5 pt-6 pb-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4A574]/5 rounded-full blur-[100px] -mr-32 -mt-32 animate-pulse" />

          <div className="flex justify-center mb-4 relative z-10">
            <div
              className="rounded-full px-5 py-2 text-[10px] font-black uppercase tracking-[0.2em] border shadow-lg flex items-center gap-2.5"
              style={{
                background: `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}08)`,
                color: activeTheme,
                borderColor: `${activeTheme}30`,
                boxShadow: `0 4px 16px ${activeTheme}15`,
              }}
            >
              <HeartHandshake className="w-4 h-4 fill-current animate-pulse" />
              <span>
                Welcome
              </span>
            </div>
          </div>

          <div className="text-center mb-4 relative z-10">
            <div className="relative inline-block mb-3 group">
              <div className="absolute inset-0 bg-[#D4A574]/20 rounded-[1.8rem] blur-xl group-hover:bg-[#D4A574]/30 transition-all duration-500 scale-90" />
              <div className="bg-white rounded-[2rem] w-20 h-20 flex items-center justify-center text-4xl relative shadow-2xl overflow-hidden p-0.5 border-2 border-white/10 transition-transform duration-500 group-hover:scale-105 group-hover:rotate-2">
                {shop.shopLogo ? (
                  <img
                    src={shop.shopLogo}
                    alt={shop.name}
                    className="w-full h-full object-cover rounded-[1.8rem]"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#D4A574]/20 to-[#4A3828]/20 flex items-center justify-center text-4xl">
                    {shop.stampLogo || "☕"}
                  </div>
                )}
              </div>
            </div>

            <h1 className="text-2xl font-black mb-1.5 tracking-tight group-hover:text-[#D4A574] transition-colors">
              {shop.name}
            </h1>

            <div className="flex items-center justify-center gap-1.5 text-gray-500 mb-4">
              <MapPin className="w-3.5 h-3.5 text-[#D4A574]/50" />
              <p className="text-xs font-medium">
                {shop.address || "Kathmandu, Nepal"}
              </p>
            </div>

            <div className="max-w-xs mx-auto">
              <button
                onClick={() => setShowProgram(!showProgram)}
                className="w-full inline-flex items-center justify-between gap-2.5 rounded-2xl px-5 py-3 text-[10px] font-black shadow-xl backdrop-blur-sm border transition-all active:scale-[0.98]"
                style={{
                  background: `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}08)`,
                  color: activeTheme,
                  borderColor: `${activeTheme}30`,
                  boxShadow: `0 4px 20px ${activeTheme}10`,
                }}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px_currentColor]"
                    style={{ background: activeTheme }}
                  ></span>
                  <span className="uppercase tracking-[0.2em]">
                    Loyalty Program
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="bg-white/10 text-white/50 px-2 py-0.5 rounded-md text-[9px] font-bold">
                    {(shop.loyaltyPrograms?.length || 0) + 1}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ${showProgram ? "rotate-180" : ""}`}
                  />
                </div>
              </button>

              {showProgram && (
                <div className="mt-1.5 bg-[#111] border border-white/5 rounded-2xl p-4 text-left animate-in slide-in-from-top-2 duration-300 shadow-2xl">
                  <div className="space-y-3">
                    {/* Default Shop Program */}
                    <div className="flex items-start gap-3 group">
                      <div
                        className="p-2 rounded-lg mt-0.5 transition-colors"
                        style={{ background: `${activeTheme}15` }}
                      >
                        <Sparkles
                          className="w-3.5 h-3.5"
                          style={{ color: activeTheme }}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="text-[9px] font-black uppercase tracking-widest text-gray-500 mb-0.5">
                          Primary Program
                        </div>
                        <div className="text-xs font-bold text-white group-hover:text-[#D4A574] transition-colors">
                          Free {shop.reward || "Drink"} after {shop.stampGoal}{" "}
                          stamps
                        </div>
                      </div>
                    </div>

                    {/* Additional Loyalty Programs */}
                    {shop.loyaltyPrograms &&
                      shop.loyaltyPrograms.map((prog) => (
                        <div
                          key={prog.id}
                          className="flex items-start gap-3 group border-t border-white/5 pt-4"
                        >
                          <div
                            className="p-2 rounded-lg mt-0.5 transition-colors"
                            style={{
                              background: `${prog.themeColor || activeTheme}15`,
                            }}
                          >
                            <Sparkles
                              className="w-3.5 h-3.5"
                              style={{ color: prog.themeColor || activeTheme }}
                            />
                          </div>
                          <div className="flex-1">
                            <div className="text-[9px] font-black uppercase tracking-widest text-gray-500 mb-0.5">
                              {prog.name}
                            </div>
                            <div className="text-xs font-bold text-white group-hover:text-[#D4A574] transition-colors">
                              Free {prog.reward} after {prog.stampGoal} stamps
                            </div>
                            {prog.description && (
                              <p className="text-[9px] text-gray-500 mt-1 leading-relaxed line-clamp-2">
                                {prog.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-5 -mt-4 relative z-10">
          {/* Special Offers Section - Separate Accordion */}
          {shop.offers && shop.offers.length > 0 && (
            <div className="max-w-xs mx-auto mb-4">
              <button
                onClick={() => setShowOffers(!showOffers)}
                className="w-full inline-flex items-center justify-between gap-2.5 rounded-2xl px-5 py-3 text-[10px] font-black uppercase tracking-[0.2em] shadow-xl backdrop-blur-sm border transition-all active:scale-[0.98]"
                style={{
                  background: "rgba(34,197,94,0.1)",
                  color: "#22c55e",
                  borderColor: "rgba(34,197,94,0.2)",
                  boxShadow: "0 4px 16px rgba(34,197,94,0.1)",
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Special Offers</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded-md text-[9px] font-bold">
                    {shop.offers.length}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ${showOffers ? "rotate-180" : ""}`}
                  />
                </div>
              </button>

              {showOffers && (
                <div className="mt-1.5 bg-[#111] border border-white/5 rounded-2xl p-4 text-left animate-in slide-in-from-top-2 duration-300 shadow-2xl">
                  <div className="space-y-3">
                    {shop.offers.map((offer) => {
                      const hasLink = (offer as any).link;
                      const content = (
                        <div
                          key={offer.id}
                          className="flex items-start gap-3 group cursor-pointer py-1"
                        >
                          <div className="bg-white/5 p-2 rounded-lg mt-0.5 group-hover:bg-green-500/10 transition-colors">
                            <span className="text-sm">
                              {offer.emoji || "✨"}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-xs font-bold text-white group-hover:text-green-400 transition-colors truncate">
                                {offer.title}
                              </h4>
                              {hasLink && (
                                <ExternalLink className="w-3 h-3 text-gray-600 group-hover:text-green-500 transition-colors shrink-0" />
                              )}
                            </div>
                            {offer.description && (
                              <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">
                                {offer.description}
                              </p>
                            )}
                          </div>
                        </div>
                      );

                      if (hasLink) {
                        return (
                          <a
                            key={offer.id}
                            href={hasLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block no-underline"
                          >
                            {content}
                          </a>
                        );
                      }
                      return content;
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Scan Mode: Primary Action (Request Stamp) */}
          {mode === "scan" && (
            <button
              onClick={() => router.push(`/hub/${shopId}/request?type=${mode}`)}
              className="w-full rounded-3xl p-5 mb-4 shadow-2xl active:scale-[0.97] transition-all flex items-center justify-center gap-3 group border-b-4"
              style={{
                background: `linear-gradient(145deg, ${activeTheme}, ${activeTheme}CC)`,
                color: "#0a0700",
                borderColor: activeTheme + "80",
                boxShadow: `0 8px 32px ${activeTheme}40`,
              }}
            >
              <Ticket className="w-6 h-6 group-hover:rotate-12 transition-transform" />
              <span className="text-lg font-black uppercase tracking-wider">
                Request a Stamp
              </span>
            </button>
          )}

          {/* Feature Grid - Hidden in scan mode for focused counter experience */}
          {mode === "table" && (
            <div
              className={`grid ${wifiQr ? "grid-cols-3" : "grid-cols-2"} gap-3 mb-4`}
            >
              <button
                onClick={() => router.push(`/menu/${shopId}?type=${mode}`)}
                className="bg-[#111] hover:bg-[#151515] border border-white/5 rounded-3xl p-4 flex flex-col items-center gap-3 transition-all group active:scale-95 shadow-lg"
              >
                <div
                  className="rounded-2xl p-3.5 transition-colors"
                  style={{
                    background: `${activeTheme}15`,
                    border: `1px solid ${activeTheme}30`,
                  }}
                >
                  <Utensils
                    className="w-5 h-5"
                    style={{ color: activeTheme }}
                  />
                </div>
                <div className="text-center">
                  <div className="text-xs font-bold mb-0.5">Menu</div>
                  <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">
                    Explore
                  </div>
                </div>
              </button>

              {wifiQr && (
                <button
                  onClick={() => setShowWifiModal(true)}
                  className="bg-[#111] hover:bg-[#151515] border border-white/5 rounded-3xl p-4 flex flex-col items-center gap-3 transition-all group active:scale-95 shadow-lg"
                >
                  <div
                    className="rounded-2xl p-3.5 transition-colors"
                    style={{
                      background: `${activeTheme}15`,
                      border: `1px solid ${activeTheme}30`,
                    }}
                  >
                    <Wifi className="w-5 h-5" style={{ color: activeTheme }} />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-bold mb-0.5">WiFi</div>
                    <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">
                      Connect
                    </div>
                  </div>
                </button>
              )}

              <button
                onClick={() => router.push(`/hub/${shopId}/heartnotes`)}
                className="bg-[#111] hover:bg-[#151515] border border-white/5 rounded-3xl p-4 flex flex-col items-center gap-3 transition-all group active:scale-95 shadow-lg"
              >
                <div
                  className="rounded-2xl p-3.5 transition-colors"
                  style={{
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.3)",
                  }}
                >
                  <Heart className="w-5 h-5 text-red-500" />
                </div>
                <div className="text-center">
                  <div className="text-xs font-bold mb-0.5">Heart Notes</div>
                  <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">
                    Memories
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* Primary Action Card: Check Card */}
          {mode === "table" && (
            <button
              onClick={() => router.push(`/hub/${shopId}/card?type=${mode}`)}
              className="w-full rounded-2xl p-4 mb-6 shadow-xl transition-all group active:scale-[0.98] relative overflow-hidden"
              style={{
                background: `linear-gradient(145deg, ${activeTheme}, ${activeTheme}CC)`,
                color: "#0a0700",
                border: "none",
                boxShadow: `0 6px 24px ${activeTheme}30`,
              }}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl -mr-12 -mt-12" />
              <div className="flex items-center gap-3 relative z-10">
                <div className="bg-black/10 rounded-xl p-3 border border-black/5 group-hover:border-black/10 transition-colors shadow-lg">
                  <CreditCard className="w-6 h-6 text-[#0a0700]" />
                </div>
                <div className="text-left flex-1">
                  <div className="text-base font-black mb-0.5 tracking-tight">
                    Check my card
                  </div>
                  <div className="text-black/60 text-[10px] font-medium">
                    View your stamps and rewards
                  </div>
                </div>
                <div className="bg-black/10 p-1.5 rounded-full group-hover:bg-black/20 transition-colors">
                  <ChevronRight className="w-4 h-4 text-[#0a0700] opacity-50" />
                </div>
              </div>
            </button>
          )}

          {/* Heart Notes Wall Preview */}
          <div className="bg-[#111] rounded-[2rem] p-6 border border-white/5 mb-4 shadow-2xl relative overflow-hidden group">
            <div
              className="absolute top-0 right-0 w-24 h-24 opacity-10 rounded-full blur-2xl -mr-12 -mt-12"
              style={{ background: activeTheme }}
            />
            <div className="flex items-center justify-between mb-5 relative z-10">
              <div className="flex items-center gap-2.5">
                <div
                  className="p-1.5 rounded-lg"
                  style={{
                    background: "rgba(239,68,68,0.2)",
                    border: "1px solid rgba(239,68,68,0.3)",
                  }}
                >
                  <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                </div>
                <h3 className="text-base font-black tracking-tight">
                  Latest Memories
                </h3>
              </div>
              <button
                onClick={() => router.push(`/hub/${shopId}/heartnotes`)}
                className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors hover:bg-white/5"
                style={{ color: activeTheme }}
              >
                <span>Full Wall</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5 relative z-10">
              {heartNotes.length > 0 ? (
                heartNotes.slice(0, 4).map((note: any, i: number) => (
                  <div
                    key={i}
                    style={{
                      background:
                        note.color || (i % 2 === 0 ? "#FFEB3B" : "#C8E6C9"),
                    }}
                    className={`rounded-2xl p-4 relative shadow-xl transform transition-transform group-hover:scale-[1.02] ${i % 2 === 0 ? "-rotate-1" : "rotate-1"}`}
                  >
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-6 h-6 bg-red-500 rounded-full border-[3px] border-white shadow-md"></div>
                    <p className="text-gray-900 text-[11px] mb-2 font-black leading-[1.3] line-clamp-3">
                      {note.noteText}
                    </p>
                    <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest opacity-40">
                      <span className="text-gray-800 flex items-center gap-1">
                        <span className="text-[10px]">
                          {note.mood === "happy"
                            ? "😊"
                            : note.mood === "grateful"
                              ? "🙏"
                              : note.mood === "cozy"
                                ? "🧸"
                                : note.mood === "inspired"
                                  ? "✨"
                                  : "💭"}
                        </span>
                        <span>{note.mood || "Happy"}</span>
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 py-4 text-center">
                  <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest italic opacity-50">
                    No notes yet. Be the first!
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                if (!customer) {
                  router.push(
                    `/customer/auth?returnTo=/hub/${shopId}?type=${mode}`,
                  );
                  return;
                }
                setShowLeaveNoteModal(true);
              }}
              className="w-full mt-5 rounded-2xl py-3 flex items-center justify-center gap-2.5 font-black uppercase tracking-[0.2em] text-[10px] transition-all active:scale-95 border shadow-lg group"
              style={{
                background: `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}08)`,
                borderColor: `${activeTheme}30`,
                color: activeTheme,
              }}
            >
              <MessageCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>{customer ? "Leave a Note" : "Login to leave a note"}</span>
            </button>
          </div>

          {/* User Profile / Join Widget */}
          {!customer ? (
            <div className="bg-[#111] rounded-[2rem] p-5 border border-white/5 mb-6 shadow-xl relative overflow-hidden group">
              <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl -mr-12 -mb-12" />
              <div className="flex items-center gap-5 relative z-10">
                <div className="bg-white/5 rounded-full w-14 h-14 flex items-center justify-center border border-white/10 shadow-inner group-hover:bg-white/10 transition-colors duration-500">
                  <span className="text-2xl group-hover:scale-110 transition-transform">
                    👋
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-black uppercase tracking-widest text-[#D4A574] mb-1">
                    New to BrewPass?
                  </h3>
                  <p className="text-gray-500 text-[11px] leading-relaxed">
                    Join to collect stamps and unlock rewards.
                  </p>
                </div>
                <button
                  onClick={() =>
                    router.push(
                      `/customer/auth?returnTo=/hub/${shopId}?type=${mode}`,
                    )
                  }
                  className="rounded-2xl px-5 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all active:scale-90"
                  style={{
                    background: `linear-gradient(145deg, ${activeTheme}, ${activeTheme}CC)`,
                    color: "#0a0700",
                    boxShadow: `0 4px 16px ${activeTheme}40`,
                  }}
                >
                  Join
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#111] rounded-[2rem] p-5 border border-white/5 mb-6 shadow-xl flex items-center justify-between group hover:border-[#D4A574]/20 transition-colors">
              <div className="flex items-center gap-4">
                <div
                  className="rounded-full w-14 h-14 flex items-center justify-center border-2 shadow-lg group-hover:scale-105 transition-transform duration-500"
                  style={{
                    background: `linear-gradient(145deg, ${activeTheme}40, #2A1818)`,
                    borderColor: activeTheme,
                  }}
                >
                  <span
                    className="text-xl font-black"
                    style={{ color: activeTheme }}
                  >
                    {getInitial(customer.name)}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">
                    {customer.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <ShieldCheck
                      className="w-3.5 h-3.5"
                      style={{ color: activeTheme }}
                    />
                    <p className="text-gray-600 text-[9px] font-black uppercase tracking-widest">
                      Active BrewPass Member
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => router.push("/customer")}
                className="p-3.5 rounded-2xl hover:opacity-80 transition-all border border-white/5 active:scale-90"
                style={{
                  background: `linear-gradient(145deg, ${activeTheme}, ${activeTheme}CC)`,
                  color: "#0a0700",
                }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Social Media Links */}
          {(shop.facebook ||
            shop.youtube ||
            shop.tiktok ||
            shop.instagram ||
            shop.googleMaps) && (
              <div className="bg-[#111] rounded-[2rem] p-1 border border-white/5 gap-5 mb-8 shadow-xl flex items-center justify-center group hover:border-[#D4A574]/20 transition-colors">
                {shop.facebook && (
                  <Facebook link={shop.facebook} />
                )}
                {shop.youtube && (
                  <Youtube link={shop.youtube} />
                )}
                {shop.tiktok && (
                  <Tiktok link={shop.tiktok} />
                )}
                {shop.instagram && (
                  <Instagram link={shop.instagram} />
                )}
                {shop.googleMaps && (
                  <GoogleMaps link={shop.googleMaps} />
                )}
              </div>
            )}

          {/* Footer Info Box */}
          <div className="bg-blue-950/20 border border-blue-500/10 rounded-3xl p-6 mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-400/5 rounded-full blur-2xl -mr-12 -mt-12" />
            <div className="flex items-start gap-5 relative z-10">
              <div className="bg-blue-500/20 rounded-xl p-3.5 flex-shrink-0 border border-blue-500/20">
                <QrCode className="w-5 h-5 text-blue-400" />
              </div>
              <div className="flex-1">
                <h4 className="text-blue-300 font-black uppercase tracking-[0.2em] text-[10px] mb-1.5">
                  Stamp Protocol
                </h4>
                <p className="text-gray-500 text-[11px] leading-relaxed">
                  Ready for your next stamp? Tap the{" "}
                  <span className="text-[#D4A574] font-bold">Scan QR</span>{" "}
                  button in your wallet to scan the counter code when ordering.
                </p>
              </div>
            </div>
          </div>

          {shop.googleMapsIframeLink && (
            <div className="bg-[#111] border border-white/5 rounded-3xl overflow-hidden mb-8 shadow-2xl">
              <div className="px-5 pt-5 pb-3 border-b border-white/5">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D4A574] mb-1">
                  Find us on Google Maps
                </div>
              </div>
              <div className="p-3">
                <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black border border-white/5">
                  <iframe
                    src={shop.googleMapsIframeLink}
                    title={`${shop.name} Google Maps`}
                    className="w-full h-full"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          )}

          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-4 opacity-10">
              <div className="h-px w-12 bg-white" />
              <Sparkles className="w-4 h-4" />
              <div className="h-px w-12 bg-white" />
            </div>
            <p className="text-gray-800 text-[9px] font-black uppercase tracking-[0.5em] pb-8">
              BrewPass Nepal
            </p>
          </div>
        </div>
      </div>

      {/* WiFi Modal */}
      {
        showWifiModal && wifiQr && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-8 sm:items-center sm:p-0">
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300"
              onClick={() => setShowWifiModal(false)}
            />
            <div className="relative bg-[#0F0F0F] w-full max-w-sm rounded-[2.5rem] border border-white/10 shadow-2xl animate-in slide-in-from-bottom-10 duration-500 overflow-hidden">
              <div className="bg-gradient-to-br from-[#4A3828] to-black p-8 text-center border-b border-white/5">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/10">
                  <Wifi className="w-8 h-8 text-[#D4A574]" />
                </div>
                <h3 className="text-2xl font-black tracking-tight mb-2">
                  Free WiFi
                </h3>
                <p className="text-gray-500 text-xs">
                  Scan the code to connect instantly
                </p>
              </div>

              <div className="p-8">
                <div className="bg-white p-4 rounded-3xl inline-block mx-auto mb-8 shadow-2xl">
                  <img src={wifiQr.qrCode} alt="WiFi QR" className="w-40 h-40" />
                </div>

                <div className="space-y-4">
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/5 flex items-center justify-between">
                    <div className="text-left">
                      <div className="text-[9px] font-black uppercase tracking-widest text-gray-500 mb-0.5">
                        Network Name
                      </div>
                      <div className="text-sm font-bold">{wifiQr.ssid}</div>
                    </div>
                    <Copy className="w-4 h-4 text-gray-600" />
                  </div>

                  {wifiQr.password && (
                    <button
                      onClick={handleCopyPassword}
                      className="w-full bg-white/5 rounded-2xl p-4 border border-white/5 flex items-center justify-between group active:scale-[0.98] transition-all"
                    >
                      <div className="text-left">
                        <div className="text-[9px] font-black uppercase tracking-widest text-gray-500 mb-0.5">
                          Password
                        </div>
                        <div className="text-sm font-bold text-[#D4A574]">
                          {wifiQr.password}
                        </div>
                      </div>
                      {copied ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 animate-in zoom-in" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-600 group-hover:text-[#D4A574] transition-colors" />
                      )}
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setShowWifiModal(false)}
                  className="w-full mt-8 py-4 text-gray-500 font-black uppercase tracking-[0.2em] text-[10px] hover:text-white transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* Heart Notes Modal */}
      {
        showHeartNoteModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300"
              onClick={() => setShowHeartNoteModal(false)}
            />
            <div className="relative bg-[#0F0F0F] w-full max-w-sm rounded-[2.5rem] border border-white/10 shadow-2xl animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[90vh]">
              <div className="p-1">
                <HeartNoteWall
                  shopId={shopId}
                  shopName={shop.name}
                  theme={activeTheme}
                  userCoords={coords}
                  locationSet={shop.locationSet}
                  shopLatitude={shop.latitude}
                  shopLongitude={shop.longitude}
                  shopRadius={shop.radiusMeters}
                  onRequestLocation={requestLocation}
                  customerPhone={customer?.phone}
                  customerName={customer?.name}
                />
              </div>
              <button
                onClick={() => setShowHeartNoteModal(false)}
                className="w-full py-6 text-gray-500 font-black uppercase tracking-[0.2em] text-[10px] hover:text-white transition-colors border-t border-white/5"
              >
                Close Wall
              </button>
            </div>
          </div>
        )
      }
      {/* Leave Note Drawer */}
      {
        showLeaveNoteModal && shop && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
              onClick={() => setShowLeaveNoteModal(false)}
            />
            <div className="relative bg-[#0F0F0F] w-full max-w-md rounded-t-[2.5rem] border-t border-white/10 shadow-2xl animate-in slide-in-from-bottom-full duration-500 overflow-hidden flex flex-col max-h-[92vh]">
              {/* Drawer Handle */}
              <div className="w-full flex justify-center py-4 relative">
                <div className="w-12 h-1 bg-white/20 rounded-full" />
              </div>

              <div className="px-6 pb-8 overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-red-500/10 border border-red-500/20">
                      <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black tracking-tight">
                        Leave a Memory
                      </h3>
                      <p className="text-gray-500 text-[11px] uppercase tracking-widest font-bold">
                        at {shop.name}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowLeaveNoteModal(false)}
                    className="p-2 hover:bg-white/5 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                {noteStatus === "success" ? (
                  <div className="py-12 text-center animate-in zoom-in-95 duration-500">
                    <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/20">
                      <CheckCircle2 className="w-10 h-10 text-green-500" />
                    </div>
                    <h4 className="text-xl font-black mb-2">Note Submitted!</h4>
                    <p className="text-gray-500 text-sm px-8">
                      Your memory has been sent for review and will appear on the
                      wall soon.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-8 pb-4">
                    {/* Preview Section */}
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-3 block">
                        Live Preview
                      </label>
                      <div className="flex justify-center">
                        <div
                          className="w-full max-w-[240px] aspect-square rounded-lg p-6 shadow-2xl relative transform -rotate-1 transition-all duration-300"
                          style={{ background: selectedColor }}
                        >
                          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 bg-red-500 rounded-full border-[4px] border-white shadow-lg" />
                          <div className="text-3xl mb-4">
                            {selectedMood === "happy"
                              ? "😊"
                              : selectedMood === "grateful"
                                ? "🙏"
                                : selectedMood === "cozy"
                                  ? "🧸"
                                  : selectedMood === "inspired"
                                    ? "✨"
                                    : "💭"}
                          </div>
                          <p className="text-gray-900 font-bold text-lg leading-tight break-words">
                            {noteText || "Your beautiful memory starts here..."}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Input Section */}
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-3 block">
                        Your Memory
                      </label>
                      <textarea
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Write something lovely..."
                        maxLength={140}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder:text-white/20 focus:outline-none focus:border-[#D4A574]/50 transition-colors resize-none h-32 font-medium"
                      />
                      <div className="text-right text-[10px] font-bold text-gray-600 mt-2">
                        {noteText.length}/140
                      </div>
                    </div>

                    {/* Mood Selector */}
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-3 block">
                        How do you feel?
                      </label>
                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          "happy",
                          "grateful",
                          "cozy",
                          "inspired",
                          "reflective",
                        ].map((m) => (
                          <button
                            key={m}
                            onClick={() => setSelectedMood(m)}
                            className={`px-3 py-2.5 rounded-xl border text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${selectedMood === m ? "bg-white/10 border-white/20 text-white" : "bg-transparent border-white/5 text-gray-500 hover:border-white/10"}`}
                          >
                            <span className="text-base">
                              {m === "happy"
                                ? "😊"
                                : m === "grateful"
                                  ? "🙏"
                                  : m === "cozy"
                                    ? "🧸"
                                    : m === "inspired"
                                      ? "✨"
                                      : "💭"}
                            </span>
                            <span>{m}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Selector */}
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-3 block">
                        Note Color
                      </label>
                      <div className="flex gap-3">
                        {[
                          "#fef9c3",
                          "#fce7f3",
                          "#dbeafe",
                          "#dcfce7",
                          "#fed7aa",
                        ].map((c) => (
                          <button
                            key={c}
                            onClick={() => setSelectedColor(c)}
                            className={`w-10 h-10 rounded-xl transition-all ${selectedColor === c ? "scale-110 shadow-lg border-2 border-white" : "scale-100 opacity-60 hover:opacity-100"}`}
                            style={{ background: c }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Status & Submit */}
                    <div className="space-y-4">
                      {noteStatus === "error" && (
                        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-medium text-center">
                          {noteErrorMessage ||
                            (shop.locationSet
                              ? "You must be at the café to leave a note. Please check your location."
                              : "Something went wrong. Please try again.")}
                        </div>
                      )}

                      <button
                        disabled={submittingNote || !noteText.trim()}
                        onClick={handleLeaveNote}
                        className="w-full rounded-2xl py-5 shadow-2xl active:scale-[0.97] transition-all flex items-center justify-center gap-3 group border-b-4 disabled:opacity-50 disabled:grayscale disabled:active:scale-100"
                        style={{
                          background: `linear-gradient(145deg, ${activeTheme}, ${activeTheme}CC)`,
                          color: "#0a0700",
                          borderColor: activeTheme + "80",
                          boxShadow: `0 8px 32px ${activeTheme}40`,
                        }}
                      >
                        {submittingNote ? (
                          <>
                            <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                            <span className="text-base font-black uppercase tracking-wider">
                              {locationChecking
                                ? "Verifying Location..."
                                : "Sharing Note..."}
                            </span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                            <span className="text-base font-black uppercase tracking-wider">
                              Submit Memory
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setShowLeaveNoteModal(false)}
                  className="w-full mt-6 py-4 text-gray-500 font-black uppercase tracking-[0.2em] text-[10px] hover:text-white transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}

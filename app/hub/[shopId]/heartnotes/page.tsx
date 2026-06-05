"use client";
import { use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, MessageCircle, MapPin, Sparkles } from "lucide-react";
import { useShopData, useGPS, useCustomerSession } from "../hooks";
import HeartNoteWall from "@/app/components/HeartNoteWall";
import {
  PageLayout,
  GlobalStyles,
  rc,
  bg,
  card,
  btnG,
} from "../components";

export default function HeartNotesPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = use(params);
  const router = useRouter();
  const { shop, shopError, heartNotes } = useShopData(shopId);
  const { coords, requestLocation } = useGPS();
  const customer = useCustomerSession(shopId, shop);

  const activeTheme = shop?.themeColor || "#D4A574";

  if (shopError) {
    return (
      <PageLayout>
        <GlobalStyles />
        <div
          style={{
            minHeight: "100vh",
            background: bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            textAlign: "center",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <div>
            <div style={{ fontSize: 48, marginBottom: 20, opacity: 0.25 }}>
              <Heart className="w-12 h-12 text-red-500" />
            </div>
            <p
              style={{
                color: "rgba(240,230,210,0.45)",
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              Café not found
            </p>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!shop) {
    return (
      <PageLayout>
        <GlobalStyles />
        <div
          style={{
            minHeight: "100vh",
            background: bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <div className="animate-spin w-12 h-12 border-4 border-[#D4A574]/20 border-t-[#D4A574] rounded-full" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <GlobalStyles />
      <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap" rel="stylesheet" />
      
      {/* Header */}
      <div
        className="a0"
        style={{ textAlign: "center", padding: "32px 0 24px" }}
      >
        <button
          onClick={() => router.back()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            color: "rgba(240,230,210,0.5)",
            fontSize: 13,
            fontWeight: 600,
            background: "none",
            border: "none",
            cursor: "pointer",
            marginBottom: 20,
            padding: 0,
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              background: "rgba(239,68,68,0.15)",
              padding: 12,
              borderRadius: 14,
              border: "1px solid rgba(239,68,68,0.3)",
            }}
          >
            <Heart className="w-6 h-6 text-red-500 fill-red-500" />
          </div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#f0e6d2",
              letterSpacing: -0.5,
            }}
          >
            Heart Notes Wall
          </h1>
        </div>
        
        <p
          style={{
            color: "rgba(240,230,210,0.35)",
            fontSize: 13,
            maxWidth: 280,
            margin: "0 auto",
            lineHeight: 1.5,
          }}
        >
          Read memories and love notes left by other visitors at {shop.name}
        </p>
      </div>

      {/* Heart Notes Wall */}
      <div className="px-5 mb-12">
        {heartNotes && heartNotes.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {heartNotes.map((note: any, i: number) => (
              <div
                key={note.id || i}
                style={{
                  background: note.color || (i % 2 === 0 ? "#fef9c3" : "#dbeafe"),
                  transform: `rotate(${[ -1.5, 1.2, -0.8, 1.5, -1.1 ][i % 5]}deg)`,
                }}
                className="rounded-lg p-5 shadow-xl relative transition-transform hover:scale-105 hover:rotate-0 duration-300 min-h-[160px] flex flex-col"
              >
                {/* Pin Effect */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-7 h-7 bg-red-500 rounded-full border-[3.5px] border-white shadow-md flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white/40 rounded-full blur-[1px]" />
                </div>

                <div className="text-2xl mb-3">
                  {note.mood === "happy" ? "😊" : note.mood === "grateful" ? "🙏" : note.mood === "cozy" ? "🧸" : note.mood === "inspired" ? "✨" : "💭"}
                </div>
                
                <p className="text-gray-900 font-bold text-sm leading-relaxed flex-1 italic" style={{ fontFamily: "'Caveat', cursive" }}>
                  {note.noteText}
                </p>

                <div className="mt-4 flex items-center justify-between opacity-30 text-[9px] font-black uppercase tracking-widest text-gray-900">
                  <span>{note.mood || "Happy"}</span>
                  <span>{new Date(note.approvedAt || Date.now()).toLocaleDateString("en-NP", { day: "numeric", month: "short" })}</span>
                </div>

                {/* Corner Fold */}
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-black/5 rounded-tl-lg" />
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#111] rounded-[2rem] p-12 text-center border border-white/5">
            <div className="text-4xl mb-4 opacity-20">📌</div>
            <p className="text-gray-500 text-xs font-black uppercase tracking-widest leading-relaxed">
              No memories captured here yet.<br/>Be the first to leave one!
            </p>
          </div>
        )}
      </div>

      <div
        style={{
          textAlign: "center",
          marginTop: 36,
          paddingBottom: 8,
          fontSize: 9,
          color: "rgba(240,230,210,0.1)",
          letterSpacing: 0.8,
        }}
      >
        POWERED BY BREWPASS NEPAL
      </div>
    </PageLayout>
  );
}

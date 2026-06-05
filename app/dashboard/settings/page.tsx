"use client";
import { faCreditCard } from "@fortawesome/free-regular-svg-icons";
import {
  faArrowRight,
  faBook,
  faBoreHole,
  faCheckCircle,
  faCircleArrowRight,
  faCircleCheck,
  faDownload,
  faHandPointRight,
  faInbox,
  faLightbulb,
  faLocationDot,
  faMapMarkerAlt,
  faMinus,
  faMobileAlt,
  faMobileRetro,
  faMugHot,
  faPlus,
  faPrint,
  faQrcode,
  faSave,
  faStar,
  faStore,
  faTimesCircle,
  faWifi,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { useNotifications } from "@/components/ui/NotificationsProvider";
import { drawPosterWrappedText, wrapPosterText } from "@/lib/poster-layout";
import {
  cleanOptionalUrl,
  normalizeGoogleMapsIframeInput,
  isValidSocialMediaLink,
  isValidGoogleMapsLink,
} from "@/lib/link-validation";

interface ShopData {
  id: string;
  name: string;
  email: string;
  address: string | null;
  phone: string | null;
  facebook: string | null;
  youtube: string | null;
  tiktok: string | null;
  instagram: string | null;
  googleMaps: string | null;
  googleMapsIframeLink: string | null;
  stampGoal: number;
  reward: string;
  qrCode: string | null;
  plan: string;
  planExpiresAt: string | null;
  planActive: boolean;
  freeLimit: number;
  stampLogo: string | null;
  shopLogo: string | null;
  themeColor: string | null;
  wifiName: string | null;
  wifiPassword: string | null;
  wifiType: string | null;
  wifiHidden: boolean;
  latitude?: number | null;
  longitude?: number | null;
  radiusMeters?: number | null;
  locationSet?: boolean;
}

const PLAN_INFO = {
  free: { label: "Free", color: "#666", bg: "#f8f5f0", price: "NPR 0" },
  basic: {
    label: "Basic",
    color: "#1d4ed8",
    bg: "#eff6ff",
    price: "NPR 1,500/mo",
  },
  pro: { label: "Pro", color: "#d97706", bg: "#fffbeb", price: "NPR 3,500/mo" },
};

const PLAN_BORDER: Record<string, string> = {
  free: "border-[#e0dbd2]",
  basic: "border-[#bfdbfe]",
  pro: "border-[#fde68a]",
};

const THEME_COLORS = [
  "#e8a24b",
  "#e05454",
  "#3b82f6",
  "#10b981",
  "#8b5cf6",
  "#ec4899",
  "#f97316",
  "#06b6d4",
  "#84cc16",
  "#6366f1",
];


const TAGLINE_PRESETS = [
  "Scan & Get Rewarded ☕",
  "Your Next Free Coffee Starts Here",
  "Collect Stamps. Earn Rewards.",
  "Loyalty Has Never Been This Easy",
  "Scan. Stamp. Sip. Repeat.",
  "Join Our Loyalty Program Today!",
  "Every Visit Brings You Closer to Free Coffee",
];

const PX_PER_MM = 96 / 25.4;
const DEFAULT_STAMP_POSTER_SIZE = { width: 212, height: 265 };
const DEFAULT_TABLE_POSTER_SIZE = { width: 106, height: 132 };
const STAMP_POSTER_BASE_PX = { width: 800, height: 1000 };
const TABLE_POSTER_BASE_PX = { width: 400, height: 500 };

function clampPosterDimensionMm(value: number, fallback: number) {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(635, Math.max(20, Math.round(value)));
}
function mmToPx(value: number) {
  return Math.max(1, Math.round(value * PX_PER_MM));
}

type SettingsTab =
  | "branding"
  | "shop"
  | "qr"
  | "wifi"
  | "guide"
  | "print"
  | "location"
  | "dynamic_qr";

const cardCls =
  "bg-white border border-[#ede8e0] rounded-[14px] p-5 sm:p-7 mb-6";
const lblCls = "block text-[13px] text-[#555] mb-1.5 font-medium";
const inpCls =
  "w-full border border-[#e0dbd2] rounded-lg px-3.5 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.12)] transition-all min-h-[42px]";

function SaveBtn({
  onClick,
  saving,
  saved,
  label,
}: {
  onClick?: () => void;
  saving: boolean;
  saved: boolean;
  label: string;
}) {
  return (
    <button
      type={onClick ? "button" : "submit"}
      onClick={onClick}
      disabled={saving}
      className={`${saved ? "bg-green-500" : "bg-[#e8a24b]"} text-[#0e0a06] border-none rounded-lg px-6 py-2.5 text-sm font-semibold cursor-pointer transition-colors disabled:opacity-70 disabled:cursor-not-allowed min-h-[42px]`}
    >
      {saved ? (
        <>
          <FontAwesomeIcon icon={faCircleCheck} /> Saved!
        </>
      ) : saving ? (
        "Saving…"
      ) : (
        label
      )}
    </button>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const [shop, setShop] = useState<ShopData | null>(null);
  const [activeTab, setActiveTab] = useState<SettingsTab>("branding");
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    facebook: "",
    youtube: "",
    tiktok: "",
    instagram: "",
    googleMaps: "",
    googleMapsIframeLink: "",
    stampGoal: 7,
    reward: "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [stampLogo, setStampLogo] = useState("☕");
  const [shopLogo, setShopLogo] = useState("");
  const [themeColor, setThemeColor] = useState("#e8a24b");
  const [brandingSaving, setBrandingSaving] = useState(false);
  const [brandingSaved, setBrandingSaved] = useState(false);
  const shopLogoRef = useRef<HTMLInputElement>(null);

  const [qrLoading, setQrLoading] = useState(false);
  const [qrData, setQrData] = useState<{
    qrCode: string;
    scanUrl: string;
  } | null>(null);
  const [tableQrData, setTableQrData] = useState<{
    qrCode: string;
    scanUrl: string;
  } | null>(null);

  const [locSaving, setLocSaving] = useState(false);
  const [locSaved, setLocSaved] = useState(false);
  const [locError, setLocError] = useState("");
  const [locGetting, setLocGetting] = useState(false);
  const [manualLat, setManualLat] = useState("");
  const { toast: notify } = useNotifications();
  const [manualLng, setManualLng] = useState("");
  const [radius, setRadius] = useState(150);

  const [wifiForm, setWifiForm] = useState({
    wifiName: "",
    wifiPassword: "",
    wifiType: "WPA",
    wifiHidden: false,
  });
  const [wifiQr, setWifiQr] = useState<{ qrCode: string; ssid: string } | null>(
    null,
  );
  const [wifiSaving, setWifiSaving] = useState(false);
  const [wifiSaved, setWifiSaved] = useState(false);

  const [printTagline, setPrintTagline] = useState(
    "Your Next Free Coffee Starts Here",
  );
  const [printSubline, setPrintSubline] = useState(
    "Scan the QR code to collect stamps & earn free rewards",
  );
  const [printBg, setPrintBg] = useState("#0e0a06");
  const [printAccent, setPrintAccent] = useState("#e8a24b");
  const [stampPosterSize, setStampPosterSize] = useState(
    DEFAULT_STAMP_POSTER_SIZE,
  );
  const [tablePosterSize, setTablePosterSize] = useState(
    DEFAULT_TABLE_POSTER_SIZE,
  );
  const [stampPosterSizeInput, setStampPosterSizeInput] = useState({
    width: String(DEFAULT_STAMP_POSTER_SIZE.width),
    height: String(DEFAULT_STAMP_POSTER_SIZE.height),
  });
  const [tablePosterSizeInput, setTablePosterSizeInput] = useState({
    width: String(DEFAULT_TABLE_POSTER_SIZE.width),
    height: String(DEFAULT_TABLE_POSTER_SIZE.height),
  });
  const printRef = useRef<HTMLDivElement>(null);
  const tablePrintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const handler = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node))
        setMoreOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [moreOpen]);

  function updateStampPosterSize(field: "width" | "height", raw: string) {
    setStampPosterSizeInput((p) => ({ ...p, [field]: raw }));
    const parsed = Number.parseInt(raw || "", 10);
    if (Number.isFinite(parsed)) {
      setStampPosterSize((p) => ({
        ...p,
        [field]: clampPosterDimensionMm(
          parsed,
          field === "width"
            ? DEFAULT_STAMP_POSTER_SIZE.width
            : DEFAULT_STAMP_POSTER_SIZE.height,
        ),
      }));
    }
  }
  function updateTablePosterSize(field: "width" | "height", raw: string) {
    setTablePosterSizeInput((p) => ({ ...p, [field]: raw }));
    const parsed = Number.parseInt(raw || "", 10);
    if (Number.isFinite(parsed)) {
      setTablePosterSize((p) => ({
        ...p,
        [field]: clampPosterDimensionMm(
          parsed,
          field === "width"
            ? DEFAULT_TABLE_POSTER_SIZE.width
            : DEFAULT_TABLE_POSTER_SIZE.height,
        ),
      }));
    }
  }
  function commitStampPosterSize(field: "width" | "height") {
    const fallback =
      field === "width"
        ? DEFAULT_STAMP_POSTER_SIZE.width
        : DEFAULT_STAMP_POSTER_SIZE.height;
    const next = clampPosterDimensionMm(stampPosterSize[field], fallback);
    setStampPosterSize((p) => ({ ...p, [field]: next }));
    setStampPosterSizeInput((p) => ({ ...p, [field]: String(next) }));
  }
  function commitTablePosterSize(field: "width" | "height") {
    const fallback =
      field === "width"
        ? DEFAULT_TABLE_POSTER_SIZE.width
        : DEFAULT_TABLE_POSTER_SIZE.height;
    const next = clampPosterDimensionMm(tablePosterSize[field], fallback);
    setTablePosterSize((p) => ({ ...p, [field]: next }));
    setTablePosterSizeInput((p) => ({ ...p, [field]: String(next) }));
  }

  useEffect(() => {
    fetch("/api/shops/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) return;
        const s = d.data;
        setShop(s);
        setForm({
          name: s.name,
          address: s.address || "",
          phone: s.phone || "",
          facebook: s.facebook || "",
          youtube: s.youtube || "",
          tiktok: s.tiktok || "",
          instagram: s.instagram || "",
          googleMaps: s.googleMaps || "",
          googleMapsIframeLink: s.googleMapsIframeLink || "",
          stampGoal: s.stampGoal,
          reward: s.reward,
        });
        setStampLogo(s.stampLogo || "☕");
        setShopLogo(s.shopLogo || "");
        setThemeColor(s.themeColor || "#e8a24b");
        setWifiForm({
          wifiName: s.wifiName || "",
          wifiPassword: s.wifiPassword || "",
          wifiType: s.wifiType || "WPA",
          wifiHidden: s.wifiHidden || false,
        });
        setPrintAccent(s.themeColor || "#e8a24b");
        fetch("/api/qr")
          .then((r) => r.json())
          .then((q) => {
            if (q.success) setQrData(q.data);
          })
          .catch(() => { });
        fetch("/api/qr/table")
          .then((r) => r.json())
          .then((q) => {
            if (q.success) setTableQrData(q.data);
          })
          .catch(() => { });
        setManualLat(s.latitude ? String(s.latitude) : "");
        setManualLng(s.longitude ? String(s.longitude) : "");
        setRadius(s.radiusMeters || 150);
      });
  }, []);

  async function useMyLocation() {
    setLocGetting(true);
    setLocError("");
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        }),
      );
      setManualLat(String(pos.coords.latitude));
      setManualLng(String(pos.coords.longitude));
    } catch {
      setLocError("Could not get location. Please enter coordinates manually.");
    } finally {
      setLocGetting(false);
    }
  }

  async function saveLocation() {
    setLocSaving(true);
    setLocError("");
    setLocSaved(false);
    try {
      const lat = parseFloat(manualLat),
        lng = parseFloat(manualLng);
      if (isNaN(lat) || isNaN(lng)) {
        setLocError("Invalid coordinates");
        return;
      }
      const res = await fetch("/api/shops/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: lat,
          longitude: lng,
          radiusMeters: radius,
        }),
      });
      const d = await res.json();
      if (!d.success) {
        setLocError(d.error);
        return;
      }
      setShop((p) =>
        p
          ? {
            ...p,
            latitude: lat,
            longitude: lng,
            radiusMeters: radius,
            locationSet: true,
          }
          : p,
      );
      setLocSaved(true);
      setTimeout(() => setLocSaved(false), 3000);
    } finally {
      setLocSaving(false);
    }
  }

  async function clearLocation() {
    setLocSaving(true);
    try {
      await fetch("/api/shops/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clearLocation: true }),
      });
      setManualLat("");
      setManualLng("");
      setShop((p) =>
        p ? { ...p, latitude: null, longitude: null, locationSet: false } : p,
      );
    } finally {
      setLocSaving(false);
    }
  }

  async function saveShop(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const googleMaps = cleanOptionalUrl(form.googleMaps);
      if (googleMaps && !isValidGoogleMapsLink(googleMaps)) {
        setError("Please enter a valid Google Maps or Google review link.");
        return;
      }

      const socialLinks = [
        ["facebook", "Facebook"],
        ["youtube", "YouTube"],
        ["tiktok", "TikTok"],
        ["instagram", "Instagram"],
      ] as const;
      for (const [field, label] of socialLinks) {
        const value = cleanOptionalUrl(form[field]);
        if (value && !isValidSocialMediaLink(value, field)) {
          setError(`Please enter a valid ${label} link.`);
          return;
        }
      }

      const rawGoogleMapsIframe = cleanOptionalUrl(form.googleMapsIframeLink);
      const googleMapsIframeLink = normalizeGoogleMapsIframeInput(
        rawGoogleMapsIframe,
      );
      if (rawGoogleMapsIframe && !googleMapsIframeLink) {
        setError("Please paste a valid Google Maps iframe or src URL.");
        return;
      }

      const res = await fetch("/api/shops/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          googleMaps: googleMaps || null,
          googleMapsIframeLink: googleMapsIframeLink || null,
          stampGoal: Number(form.stampGoal),
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error);
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      setShop((p) => (p ? { ...p, ...data.data } : p));
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function saveBranding() {
    setBrandingSaving(true);
    setBrandingSaved(false);
    try {
      const res = await fetch("/api/shops/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stampLogo,
          shopLogo: shopLogo || null,
          themeColor,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBrandingSaved(true);
        setTimeout(() => setBrandingSaved(false), 3000);
        setShop((p) =>
          p ? { ...p, stampLogo, shopLogo: shopLogo || null, themeColor } : p,
        );
      }
    } catch {
      /* */
    } finally {
      setBrandingSaving(false);
    }
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      notify("Image must be under 300KB", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => setShopLogo(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  async function generateQR() {
    setQrLoading(true);
    try {
      const res = await fetch("/api/qr");
      const d = await res.json();
      if (d.success) setQrData(d.data);
      const tableRes = await fetch("/api/qr/table");
      const tableD = await tableRes.json();
      if (tableD.success) setTableQrData(tableD.data);
    } finally {
      setQrLoading(false);
    }
  }

  async function saveWifi(e: React.FormEvent) {
    e.preventDefault();
    setWifiSaving(true);
    setWifiSaved(false);
    try {
      const res = await fetch("/api/wifi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(wifiForm),
      });
      const d = await res.json();
      if (d.success) {
        setWifiSaved(true);
        setTimeout(() => setWifiSaved(false), 3000);
        if (wifiForm.wifiName.trim()) {
          const qrRes = await fetch("/api/wifi");
          const qrD = await qrRes.json();
          if (qrD.success) setWifiQr(qrD.data);
        } else setWifiQr(null);
      }
    } catch {
      /* */
    } finally {
      setWifiSaving(false);
    }
  }

  async function downloadPoster(format: "png" | "jpg") {
    if (!qrData || !shop) return;
    const posterWidthMm = clampPosterDimensionMm(
      stampPosterSize.width,
      DEFAULT_STAMP_POSTER_SIZE.width,
    );
    const posterHeightMm = clampPosterDimensionMm(
      stampPosterSize.height,
      DEFAULT_STAMP_POSTER_SIZE.height,
    );
    const outW = mmToPx(posterWidthMm),
      outH = mmToPx(posterHeightMm);
    const baseW = STAMP_POSTER_BASE_PX.width,
      baseH = STAMP_POSTER_BASE_PX.height;
    const sx = outW / baseW,
      sy = outH / baseH,
      s = Math.min(sx, sy);
    const X = (v: number) => v * sx,
      Y = (v: number) => v * sy,
      S = (v: number) => v * s;
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = printBg;
    ctx.fillRect(0, 0, outW, outH);
    ctx.fillStyle = printAccent;
    ctx.fillRect(0, 0, outW, Y(8));
    ctx.fillRect(0, outH - Y(8), outW, Y(8));
    [
      [X(40), Y(40)],
      [X(760), Y(40)],
      [X(40), Y(960)],
      [X(760), Y(960)],
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, S(6), 0, Math.PI * 2);
      ctx.fillStyle = printAccent + "60";
      ctx.fill();
    });
    ctx.textAlign = "center";
    ctx.font = `bold ${S(32)}px Georgia, serif`;
    ctx.fillStyle = printAccent;
    ctx.fillText("BrewPass", X(400), Y(82));
    const bw = ctx.measureText("Brew").width;
    ctx.fillStyle = "#f5ede0";
    ctx.fillText(
      "Pass",
      X(400) + bw / 2 - ctx.measureText("Pass").width / 2 + bw / 2,
      Y(82),
    );
    if (shopLogo && shopLogo.startsWith("data:")) {
      const img = new Image();
      img.src = shopLogo;
      await new Promise((r) => {
        img.onload = r;
        img.onerror = r;
      });
      ctx.save();
      ctx.beginPath();
      ctx.arc(X(400), Y(175), S(55), 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, X(345), Y(120), X(110), Y(110));
      ctx.restore();
    } else {
      ctx.font = `${S(64)}px serif`;
      ctx.textAlign = "center";
      ctx.fillText(stampLogo || "☕", X(400), Y(200));
    }
    ctx.font = `bold ${S(38)}px Georgia, serif`;
    ctx.fillStyle = "#f5ede0";
    ctx.textAlign = "center";
    const snl = drawPosterWrappedText(ctx, {
      text: shop.name,
      x: X(400),
      startY: Y(276),
      maxWidth: X(650),
      lineHeight: Y(40),
      maxLines: 2,
    });
    ctx.font = `${S(22)}px Georgia, serif`;
    ctx.fillStyle = printAccent;
    drawPosterWrappedText(ctx, {
      text: printTagline,
      x: X(400),
      startY: Math.max(Y(324), snl.nextY + Y(8)),
      maxWidth: X(640),
      lineHeight: Y(30),
      maxLines: 2,
    });
    const qrImg = new Image();
    qrImg.src = qrData.qrCode;
    await new Promise((r) => {
      qrImg.onload = r;
      qrImg.onerror = r;
    });
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, X(230), Y(390), X(340), Y(340), S(20));
    ctx.fill();
    ctx.drawImage(qrImg, X(250), Y(410), X(300), Y(300));
    ctx.font = `${S(17)}px Georgia, serif`;
    ctx.fillStyle = "rgba(245,237,224,0.6)";
    ctx.textAlign = "center";
    const sl = drawPosterWrappedText(ctx, {
      text: printSubline,
      x: X(400),
      startY: Y(780),
      maxWidth: X(580),
      lineHeight: Y(26),
      maxLines: 3,
    });
    const rl = [`Collect ${shop.stampGoal} stamps`, `Get ${shop.reward}`];
    ctx.font = `bold ${S(17)}px Georgia, serif`;
    const rby = sl.nextY + Y(16),
      rbh = Y(20) + Y(22) * rl.length;
    ctx.fillStyle = printAccent + "20";
    roundRect(ctx, X(200), rby, X(400), rbh, S(26));
    ctx.fill();
    ctx.strokeStyle = printAccent + "60";
    ctx.lineWidth = Math.max(1, S(1.5));
    roundRect(ctx, X(200), rby, X(400), rbh, S(26));
    ctx.stroke();
    ctx.fillStyle = printAccent;
    rl.forEach((l, i) => ctx.fillText(l, X(400), rby + Y(22) + i * Y(22)));
    ctx.font = `${S(13)}px Georgia, serif`;
    ctx.fillStyle = "rgba(245,237,224,0.25)";
    ctx.textAlign = "center";
    ctx.fillText("Powered by BrewPass Nepal 🇳🇵", X(400), Y(970));
    const link = document.createElement("a");
    link.download = `${shop.name.replace(/\s+/g, "_")}_counter_poster_${posterWidthMm}mmx${posterHeightMm}mm.${format}`;
    link.href = canvas.toDataURL(
      format === "jpg" ? "image/jpeg" : "image/png",
      0.95,
    );
    link.click();
  }

  async function downloadTablePoster(format: "png" | "jpg") {
    if (!tableQrData || !shop) return;
    const posterWidthMm = clampPosterDimensionMm(
      tablePosterSize.width,
      DEFAULT_TABLE_POSTER_SIZE.width,
    );
    const posterHeightMm = clampPosterDimensionMm(
      tablePosterSize.height,
      DEFAULT_TABLE_POSTER_SIZE.height,
    );
    const outW = mmToPx(posterWidthMm),
      outH = mmToPx(posterHeightMm);
    const baseW = TABLE_POSTER_BASE_PX.width,
      baseH = TABLE_POSTER_BASE_PX.height;
    const sx = outW / baseW,
      sy = outH / baseH,
      s = Math.min(sx, sy);
    const X = (v: number) => v * sx,
      Y = (v: number) => v * sy,
      S = (v: number) => v * s;
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#e9e9e9";
    ctx.fillRect(0, 0, outW, outH);
    ctx.textAlign = "center";
    ctx.fillStyle = "#111";
    ctx.font = `bold ${S(32)}px Georgia, serif`;
    let titleY = Y(50);
    const lines = wrapPosterText(ctx, shop.name.toUpperCase(), {
      maxWidth: X(320),
      maxLines: 2,
    });
    lines.forEach((l) => {
      ctx.fillText(l, outW / 2, titleY);
      titleY += Y(42);
    });
    ctx.font = `bold ${S(20)}px Georgia, serif`;
    ctx.fillStyle = "#333";
    ctx.fillText("SCAN TO", outW / 2, titleY + Y(10));
    const qrImg = new Image();
    qrImg.src = tableQrData.qrCode;
    await new Promise((r) => {
      qrImg.onload = r;
      qrImg.onerror = r;
    });
    const qrSize = Math.min(X(240), Y(240)),
      qrX = (outW - qrSize) / 2,
      qrY = titleY + Y(25);
    ctx.fillStyle = "#fff";
    ctx.fillRect(qrX - S(10), qrY - S(10), qrSize + S(20), qrSize + S(20));
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
    ctx.font = `${S(16)}px Georgia, serif`;
    ctx.fillStyle = "#222";
    ctx.fillText(
      "Menu | WIFI | Rewards | Offers | Notes",
      outW / 2,
      qrY + qrSize + Y(40),
    );
    ctx.font = `${S(14)}px Georgia, serif`;
    ctx.fillStyle = "#444";
    ctx.fillText("BrewPass Powered By Ojas", outW / 2, outH - Y(25));
    const link = document.createElement("a");
    link.download = `${shop.name.replace(/\s+/g, "_")}_table_poster_${posterWidthMm}mmx${posterHeightMm}mm.${format}`;
    link.href = canvas.toDataURL(
      format === "jpg" ? "image/jpeg" : "image/png",
      0.95,
    );
    link.click();
  }

  function printPoster(node: HTMLDivElement | null) {
    if (!node) return;
    const preview = window.open("", "_blank", "width=900,height=1000");
    if (!preview) return;
    preview.document.write(
      "<html><head><title>Print QR Poster</title><style>@page{size:auto;margin:0}html,body{margin:0;padding:0;width:fit-content;height:fit-content;background:#fff}body{display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}[data-print-poster='true']{display:block;margin:0!important;width:fit-content!important;max-width:none!important;overflow:visible!important;page-break-inside:avoid;break-inside:avoid}img{max-width:100%;height:auto}</style></head><body>" +
      node.outerHTML +
      "<script>window.onload=function(){var imgs=Array.prototype.slice.call(document.images||[]);if(!imgs.length){setTimeout(function(){window.print()},120);return}Promise.all(imgs.map(function(img){return new Promise(function(resolve){if(img.complete&&img.naturalWidth>0){resolve();return}var done=function(){img.removeEventListener('load',done);img.removeEventListener('error',done);resolve()};img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});setTimeout(done,6000)})})).then(function(){setTimeout(function(){window.print()},120)})}</script></body></html>",
    );
    preview.document.close();
  }

  function roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  if (!shop)
    return <div className="py-12 text-center text-[#aaa]">Loading…</div>;

  const planInfo =
    PLAN_INFO[shop.plan as keyof typeof PLAN_INFO] || PLAN_INFO.free;
  const planBorder = PLAN_BORDER[shop.plan] || PLAN_BORDER.free;
  const isExpired =
    shop.planExpiresAt && new Date(shop.planExpiresAt) < new Date();

  const TABS: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "branding",
      label: "Branding",
      icon: <FontAwesomeIcon icon={faMugHot} />,
    },
    {
      id: "shop",
      label: "Shop Info",
      icon: <FontAwesomeIcon icon={faStore} />,
    },
    { id: "qr", label: "QR Code", icon: <FontAwesomeIcon icon={faQrcode} /> },
    {
      id: "location",
      label: "Location",
      icon: <FontAwesomeIcon icon={faMapMarkerAlt} />,
    },
    {
      id: "print",
      label: "Print QR",
      icon: <FontAwesomeIcon icon={faPrint} />,
    },
    { id: "wifi", label: "WiFi", icon: <FontAwesomeIcon icon={faWifi} /> },
    {
      id: "dynamic_qr",
      label: "Dynamic QR",
      icon: <FontAwesomeIcon icon={faMobileAlt} />,
    },
    { id: "guide", label: "Guide", icon: <FontAwesomeIcon icon={faBook} /> },
  ];
  const MORE_IDS: SettingsTab[] = ["dynamic_qr", "guide", "qr"];
  const MAIN_TABS = TABS.filter((t) => !MORE_IDS.includes(t.id));
  const MORE_TABS = TABS.filter((t) => MORE_IDS.includes(t.id));
  const moreActive = MORE_IDS.includes(activeTab);

  return (
    <div className="max-w-[720px] lg:max-w-[860px] mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="font-serif text-xl sm:text-[26px] font-bold text-[#1a1208] m-0">
          Settings
        </h1>
        <p className="text-[#888] text-xs sm:text-sm mt-1">
          Manage your shop profile, branding, and loyalty program
        </p>
      </div>

      {/* Plan card */}
      <div
        className={`bg-[${planInfo.bg}] border ${planBorder} rounded-[14px] p-4 sm:p-5 mb-6 flex justify-between items-center flex-wrap gap-3 sm:gap-4`}
        style={{ background: planInfo.bg }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="text-white text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-md"
              style={{ background: planInfo.color }}
            >
              {planInfo.label}
            </span>
            {!shop.planActive && (
              <span className="bg-[#fef2f2] text-[#dc2626] text-[11px] px-2.5 py-0.5 rounded-md border border-[#fecaca]">
                Expired
              </span>
            )}
          </div>
          <div className="text-[13px] text-[#666] mt-1.5">
            {shop.plan === "free"
              ? `Up to ${shop.freeLimit} customers`
              : "Unlimited customers"}
          </div>
          {shop.planExpiresAt && (
            <div
              className={`text-xs mt-0.5 ${isExpired ? "text-[#dc2626]" : "text-[#888]"}`}
            >
              {isExpired
                ? "⚠ Expired"
                : `Active until ${new Date(shop.planExpiresAt).toLocaleDateString("en-NP", { day: "numeric", month: "long", year: "numeric" })}`}
            </div>
          )}
        </div>
        <div className="text-right shrink-0">
          <div
            className="text-base sm:text-lg font-bold"
            style={{ color: planInfo.color }}
          >
            {planInfo.price}
          </div>
          <div className="text-[11px] sm:text-xs text-[#aaa] mt-0.5">
            Contact admin to upgrade
          </div>
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1.5 sm:gap-2 flex-wrap mb-6">
        {MAIN_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setActiveTab(t.id);
              setMoreOpen(false);
            }}
            className={`shrink-0 flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-[13px] cursor-pointer border transition-colors min-h-[36px] ${activeTab === t.id
              ? "bg-[#e8a24b] text-[#0e0a06] border-[#e8a24b] font-semibold"
              : "bg-white text-[#666] border-[#e0dbd2] active:bg-[#f8f5f0]"
              }`}
          >
            <span className="text-xs">{t.icon}</span>
            {t.label}
          </button>
        ))}

        <div className="relative" ref={moreRef}>
          <button
            onClick={() => setMoreOpen((v) => !v)}
            className={`shrink-0 flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-[13px] cursor-pointer border transition-all min-h-[36px] ${moreOpen
              ? "border-[#e8a24b] font-bold shadow-lg"
              : moreActive
                ? "bg-[#fff5e6] text-[#a05c11] border-[#e8a24b] font-semibold"
                : "bg-white text-[#666] border-[#e0dbd2] active:bg-[#f8f5f0]"
              }`}
            style={
              moreOpen
                ? {
                  background: "linear-gradient(135deg, #e8a24b, #f4c179)",
                  boxShadow: "0 6px 18px rgba(232,162,75,0.28)",
                }
                : undefined
            }
          >
            <FontAwesomeIcon
              icon={moreOpen ? faMinus : faPlus}
              className="text-xs"
            />{" "}
            More
          </button>

          {moreOpen && (
            <div className="absolute top-full right-0 mt-1.5 min-w-[180px] bg-white border border-[#e0dbd2] rounded-xl shadow-xl z-20 p-1.5">
              {MORE_TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveTab(t.id);
                    setMoreOpen(false);
                  }}
                  className={`w-full rounded-lg px-3 py-2.5 text-[13px] cursor-pointer flex items-center gap-2 text-left transition-colors min-h-[36px] ${activeTab === t.id
                    ? "bg-[#fffbeb] text-[#d97706] font-semibold"
                    : "text-[#555] active:bg-[#f8f5f0]"
                    }`}
                >
                  <span className="text-xs">{t.icon}</span> {t.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ═══ BRANDING ═══ */}
      {activeTab === "branding" && (
        <div className={cardCls}>
          <h2 className="text-[15px] font-semibold text-[#1a1208] mt-0 mb-0.5">
            <FontAwesomeIcon icon={faCreditCard} /> Card Branding
          </h2>
          <p className="text-[13px] text-[#888] mt-0 mb-5">
            Customize how your digital loyalty card looks to customers
          </p>

          <div className="mb-5">
            <label className={lblCls}>
              Shop logo{" "}
              <span className="text-[#bbb] font-normal">
                (shows on scan page, max 300KB)
              </span>
            </label>
            <div className="flex items-center gap-4">
              {shopLogo ? (
                <img
                  src={shopLogo}
                  alt="Logo"
                  className="w-14 h-14 rounded-xl object-cover border-2 border-[#e0dbd2] shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-[#f8f5f0] border-2 border-dashed border-[#e0dbd2] flex items-center justify-center text-xl shrink-0">
                  ☕
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  ref={shopLogoRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
                <button
                  type="button"
                  onClick={() => shopLogoRef.current?.click()}
                  className="bg-white border border-[#e0dbd2] rounded-lg px-3.5 py-2 text-[13px] text-[#555] cursor-pointer active:bg-[#f8f5f0] transition-colors min-h-[36px]"
                >
                  {shopLogo ? "Change" : "Upload"}
                </button>
                {shopLogo && (
                  <button
                    type="button"
                    onClick={() => setShopLogo("")}
                    className="bg-transparent border-none text-xs text-[#dc2626] cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label className={lblCls}>Default Stamp Icon</label>
            <div className="flex flex-wrap gap-1.5 p-2 bg-[#f8f5f0] rounded-xl border border-[#ede8e0] max-h-[120px] overflow-y-auto mb-2">
              {["☕", "🍵", "🧋", "⭐", "❤️", "🌟", "🎯", "💎", "🏆", "🎨", "🔥", "✨", "🍕", "🍔", "🍺", "🎉", "🎁"].map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setStampLogo(e)}
                  className="text-xl w-10 h-10 rounded-lg border-2 cursor-pointer transition-all flex items-center justify-center"
                  style={{
                    borderColor: stampLogo === e ? themeColor : "transparent",
                    background: stampLogo === e ? `${themeColor}15` : "transparent",
                  }}
                >
                  {e}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#999]">This icon will be used as the default for your primary stamp cards.</p>
          </div>

          <div className="mb-6">
            <label className={lblCls}>Shop Theme Color</label>
            <div className="flex gap-2.5 flex-wrap items-center mb-3">
              {THEME_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setThemeColor(c)}
                  className="w-8 h-8 rounded-full cursor-pointer transition-all hover:scale-110 shadow-sm"
                  style={{
                    background: c,
                    border: `2px solid ${themeColor === c ? "#fff" : "transparent"}`,
                    outline: themeColor === c ? `2px solid ${c}` : "none",
                    outlineOffset: 1,
                  }}
                />
              ))}
              <input
                type="color"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                className="w-8 h-8 rounded-full border-2 border-dashed border-[#ccc] cursor-pointer p-0.5 bg-transparent"
              />
            </div>
            <div
              className="rounded-xl p-3 flex items-center gap-3 relative overflow-hidden"
              style={{ background: "#0e0a06" }}
            >
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  background: `radial-gradient(circle at 20% 50%, ${themeColor}, transparent 60%)`,
                }}
              />
              <div
                className="relative w-10 h-10 rounded-lg flex items-center justify-center text-xl shrink-0"
                style={{
                  background: `${themeColor}20`,
                  border: `1px solid ${themeColor}40`,
                }}
              >
                {stampLogo}
              </div>
              <div className="relative min-w-0">
                <div className="text-sm font-bold text-[#f0e6d2] truncate">Brand Preview</div>
                <div className="text-[11px] font-medium" style={{ color: themeColor }}>
                  Global Accent Color
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-xl p-4 text-[13px] text-[#0369a1] mb-6">
            <div className="flex items-start gap-3">
              <FontAwesomeIcon icon={faLightbulb} className="mt-0.5" />
              <div>
                <span className="font-bold">Note:</span> These settings define your shop's <b>global brand</b>. You can still set unique themes for individual cards in the
                <button
                  onClick={() => router.push("/dashboard/loyalty-programs")}
                  className="bg-transparent border-none text-[#0369a1] font-bold underline cursor-pointer p-0 ml-1"
                >
                  Loyalty tab
                </button>
                .
              </div>
            </div>
          </div>

          <SaveBtn
            onClick={saveBranding}
            saving={brandingSaving}
            saved={brandingSaved}
            label="Save branding"
          />
        </div>
      )}

      {/* ═══ SHOP INFO ═══ */}
      {activeTab === "shop" && (
        <form onSubmit={saveShop}>
          <div className={cardCls}>
            <h2 className="text-[15px] font-semibold text-[#1a1208] mt-0 mb-5">
              <FontAwesomeIcon icon={faStore} /> Shop Information
            </h2>
            <div className="grid gap-4">
              <div>
                <label className={lblCls}>Shop Name</label>
                <input
                  className={inpCls}
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className={lblCls}>
                  Email{" "}
                  <span className="text-[#bbb] font-normal">
                    (cannot change)
                  </span>
                </label>
                <input
                  className={`${inpCls} bg-[#f8f5f0] text-[#bbb]`}
                  value={shop.email}
                  disabled
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={lblCls}>Phone</label>
                  <input
                    className={inpCls}
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="98XXXXXXXX"
                  />
                </div>
                <div>
                  <label className={lblCls}>Address</label>
                  <input
                    className={inpCls}
                    value={form.address}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, address: e.target.value }))
                    }
                    placeholder="Thamel, Kathmandu"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ═══ SOCIAL MEDIA ═══ */}
          <div className={cardCls}>
            <h2 className="text-[15px] font-semibold text-[#1a1208] mt-0 mb-5">
              📱 Social Media & Maps
            </h2>
            <div className="grid gap-4">
              <div>
                <label className={lblCls}>Facebook</label>
                <input
                  className={inpCls}
                  value={form.facebook}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, facebook: e.target.value }))
                  }
                  placeholder="https://facebook.com/yourpage"
                />
              </div>
              <div>
                <label className={lblCls}>YouTube</label>
                <input
                  className={inpCls}
                  value={form.youtube}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, youtube: e.target.value }))
                  }
                  placeholder="https://youtube.com/c/yourchannel"
                />
              </div>
              <div>
                <label className={lblCls}>TikTok</label>
                <input
                  className={inpCls}
                  value={form.tiktok}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, tiktok: e.target.value }))
                  }
                  placeholder="https://tiktok.com/@yourhandle"
                />
              </div>
              <div>
                <label className={lblCls}>Instagram</label>
                <input
                  className={inpCls}
                  value={form.instagram}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, instagram: e.target.value }))
                  }
                  placeholder="https://instagram.com/yourprofile"
                />
              </div>
              <div>
                <label className={lblCls}>Google Maps</label>
                <input
                  className={inpCls}
                  value={form.googleMaps}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, googleMaps: e.target.value }))
                  }
                  placeholder="https://maps.google.com/..."
                />
                <p className="text-[11px] text-[#888] mt-1.5">
                  Paste the public Google review or Maps link customers should open.
                </p>
              </div>
              <div>
                <label className={lblCls}>Google Maps iframe</label>
                <textarea
                  className={`${inpCls} min-h-[110px] resize-y`}
                  value={form.googleMapsIframeLink}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, googleMapsIframeLink: e.target.value }))
                  }
                  placeholder='<iframe src="https://www.google.com/maps/embed?..." width="400" height="300" style="border:0;" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>'
                />
                <p className="text-[11px] text-[#888] mt-1.5">
                  Paste the full Google Maps iframe or just the src URL.
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-[#fef2f2] border border-[#fecaca] rounded-lg px-3.5 py-2.5 text-[13px] text-[#dc2626] mb-4">
              {error}
            </div>
          )}
          <SaveBtn saving={saving} saved={saved} label="Save changes" />
        </form>
      )}

      {/* ═══ QR CODE ═══ */}
      {activeTab === "qr" && (
        <div className={cardCls}>
          <h2 className="text-[15px] font-semibold text-[#1a1208] mt-0 mb-0.5">
            <FontAwesomeIcon icon={faQrcode} /> QR Code
          </h2>
          <p className="text-[13px] text-[#888] mt-0 mb-5">
            Print and place at your table. Customers scan to request stamps.
          </p>

          {tableQrData ? (
            <div className="text-center">
              <div
                ref={tablePrintRef}
                data-print-poster="true"
                className="bg-white rounded-2xl overflow-hidden mx-auto mb-5 border border-white/20 shadow-lg font-serif w-full max-w-[360px] text-black"
              >
                <div className="h-1 bg-white" />
                <div className="py-5 px-6 text-center">
                  <div className="text-xl font-bold text-black mb-4">
                    {shop.name}
                  </div>
                  <div className="font-semibold text-black/80 leading-tight mb-4">
                    SCAN TO
                  </div>
                  <div className="bg-white rounded-xl inline-block shadow-md">
                    <img
                      src={tableQrData.qrCode}
                      alt="Table QR"
                      loading="eager"
                      decoding="sync"
                      className="w-56 h-56 block"
                    />
                  </div>
                  <div className="text-[13px] font-semibold text-black/80 leading-snug mt-4 mb-2">
                    Menu | WIFI | Rewards | Offers | Notes
                  </div>
                  <div className="font-serif text-[11px] font-bold text-black">
                    BrewPass Powered By Ojas
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4 w-full">
                <div>
                  <label className={lblCls}>Width (mm)</label>
                  <input
                    type="number"
                    min={20}
                    max={635}
                    value={tablePosterSizeInput.width}
                    onChange={(e) =>
                      updateTablePosterSize("width", e.target.value)
                    }
                    onBlur={() => commitTablePosterSize("width")}
                    className={inpCls}
                  />
                </div>
                <div>
                  <label className={lblCls}>Height (mm)</label>
                  <input
                    type="number"
                    min={20}
                    max={635}
                    value={tablePosterSizeInput.height}
                    onChange={(e) =>
                      updateTablePosterSize("height", e.target.value)
                    }
                    onBlur={() => commitTablePosterSize("height")}
                    className={inpCls}
                  />
                </div>
              </div>

              <div className="text-[11px] text-[#888] mb-4">
                Export: {tablePosterSize.width} × {tablePosterSize.height} mm
              </div>

              <div className="flex gap-2 justify-center flex-wrap mb-4">
                <button
                  onClick={async () => await downloadTablePoster("png")}
                  className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-4 py-2.5 text-[13px] font-semibold cursor-pointer min-h-[40px]"
                >
                  <FontAwesomeIcon icon={faDownload} /> Download
                </button>
                <button
                  onClick={() => printPoster(tablePrintRef.current)}
                  className="bg-green-50 text-[#16a34a] border border-green-200 rounded-lg px-4 py-2.5 text-[13px] font-semibold cursor-pointer min-h-[40px]"
                >
                  <FontAwesomeIcon icon={faPrint} /> Print
                </button>
                <button
                  onClick={generateQR}
                  disabled={qrLoading}
                  className="bg-white border border-[#e0dbd2] rounded-lg px-4 py-2.5 text-[13px] text-[#666] cursor-pointer min-h-[40px] disabled:opacity-60"
                >
                  {qrLoading ? "Generating…" : "Regenerate"}
                </button>
              </div>

              <div className="bg-[#f8f5f0] border border-[#e0dbd2] rounded-lg px-3.5 py-2.5 flex items-center gap-2 mb-4">
                <code className="flex-1 text-[11px] text-[#666] break-all text-left">
                  {tableQrData.scanUrl}
                </code>
                <button
                  onClick={() =>
                    navigator.clipboard.writeText(tableQrData.scanUrl)
                  }
                  className="bg-transparent border-none text-[#e8a24b] text-xs cursor-pointer font-medium whitespace-nowrap"
                >
                  Copy
                </button>
              </div>

              <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-xl p-3 sm:p-4 text-[13px] text-[#0369a1] text-left">
                <FontAwesomeIcon icon={faLightbulb} /> Want a branded poster? Go
                to the{" "}
                <button
                  onClick={() => setActiveTab("print")}
                  className="bg-transparent border-none text-[#0369a1] font-semibold cursor-pointer underline p-0 text-[13px]"
                >
                  Print QR tab
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="w-28 h-28 bg-[#f8f5f0] border-2 border-dashed border-[#e0dbd2] rounded-xl mx-auto mb-5 flex items-center justify-center text-[#ccc] text-sm">
                No QR yet
              </div>
              <button
                onClick={generateQR}
                disabled={qrLoading}
                className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed min-h-[42px]"
              >
                {qrLoading ? "Generating…" : "Generate QR Code"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ═══ PRINT QR ═══ */}
      {activeTab === "print" && (
        <div>
          {!qrData && (
            <div className="bg-[#fffbeb] border border-[#fde68a] rounded-xl p-4 mb-6 text-[13px] text-[#92400e]">
              ⚠ You need to generate a QR code first. Go to the{" "}
              <button
                onClick={() => setActiveTab("qr")}
                className="bg-transparent border-none text-[#92400e] font-bold cursor-pointer underline p-0 text-[13px]"
              >
                QR Code tab
              </button>
              .
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left: Controls */}
            <div className={cardCls}>
              <h2 className="text-[15px] font-semibold text-[#1a1208] mt-0 mb-5">
                <FontAwesomeIcon icon={faInbox} /> Customise Poster
              </h2>

              <div className="mb-4">
                <label className={lblCls}>Main tagline</label>
                <input
                  className={inpCls}
                  value={printTagline}
                  onChange={(e) => setPrintTagline(e.target.value)}
                  placeholder="Your Next Free Coffee Starts Here"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {TAGLINE_PRESETS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setPrintTagline(t)}
                      className={`text-[11px] rounded-full px-2.5 py-1 cursor-pointer border transition-colors ${printTagline === t
                        ? "bg-[#e8a24b] text-[#0e0a06] border-[#e8a24b]"
                        : "bg-[#f8f5f0] text-[#666] border-[#e0dbd2] active:bg-[#f0ece4]"
                        }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className={lblCls}>Sub-description</label>
                <textarea
                  className={`${inpCls} min-h-[64px] resize-y`}
                  value={printSubline}
                  onChange={(e) => setPrintSubline(e.target.value)}
                  placeholder="Scan the QR code to collect stamps & earn free rewards"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className={lblCls}>Background</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={printBg}
                      onChange={(e) => setPrintBg(e.target.value)}
                      className="w-10 h-9 rounded-lg border border-[#e0dbd2] cursor-pointer p-0.5"
                    />
                    <span className="text-xs text-[#888]">{printBg}</span>
                  </div>
                </div>
                <div>
                  <label className={lblCls}>Accent</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={printAccent}
                      onChange={(e) => setPrintAccent(e.target.value)}
                      className="w-10 h-9 rounded-lg border border-[#e0dbd2] cursor-pointer p-0.5"
                    />
                    <span className="text-xs text-[#888]">{printAccent}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-1">
                <div>
                  <label className={lblCls}>Width (mm)</label>
                  <input
                    type="number"
                    min={20}
                    max={635}
                    value={stampPosterSizeInput.width}
                    onChange={(e) =>
                      updateStampPosterSize("width", e.target.value)
                    }
                    onBlur={() => commitStampPosterSize("width")}
                    className={inpCls}
                  />
                </div>
                <div>
                  <label className={lblCls}>Height (mm)</label>
                  <input
                    type="number"
                    min={20}
                    max={635}
                    value={stampPosterSizeInput.height}
                    onChange={(e) =>
                      updateStampPosterSize("height", e.target.value)
                    }
                    onBlur={() => commitStampPosterSize("height")}
                    className={inpCls}
                  />
                </div>
              </div>
              <div className="text-[11px] text-[#888] mb-5">
                Export: {stampPosterSize.width} × {stampPosterSize.height} mm
              </div>

              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => downloadPoster("png")}
                  disabled={!qrData}
                  className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-5 py-2.5 text-[13px] font-semibold cursor-pointer min-h-[40px] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FontAwesomeIcon icon={faDownload} /> Download
                </button>
                <button
                  onClick={() => printPoster(printRef.current)}
                  disabled={!qrData}
                  className="bg-green-50 text-[#16a34a] border border-green-200 rounded-lg px-5 py-2.5 text-[13px] font-semibold cursor-pointer min-h-[40px] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FontAwesomeIcon icon={faPrint} /> Print
                </button>
              </div>
            </div>

            {/* Right: Preview */}
            <div>
              <div className="text-[11px] text-[#aaa] uppercase tracking-wider mb-2 text-center">
                Live Preview
              </div>
              <div
                ref={printRef}
                data-print-poster="true"
                className="rounded-2xl overflow-hidden shadow-lg font-serif"
                style={{
                  background: printBg,
                  border: `1px solid ${printAccent}30`,
                }}
              >
                <div className="h-1" style={{ background: printAccent }} />
                <div className="py-5 px-6 text-center">
                  <div className="mb-3">
                    {shopLogo ? (
                      <img
                        src={shopLogo}
                        alt={shop.name}
                        className="w-14 h-14 rounded-xl object-cover mx-auto mb-2.5"
                        style={{ border: `2px solid ${printAccent}40` }}
                      />
                    ) : (
                      <div
                        className="w-14 h-14 rounded-xl mx-auto mb-2.5 flex items-center justify-center text-2xl"
                        style={{
                          background: `${printAccent}20`,
                          border: `2px solid ${printAccent}40`,
                        }}
                      >
                        {stampLogo || "☕"}
                      </div>
                    )}
                    <div className="font-serif text-[13px] font-bold">
                      <span style={{ color: printAccent }}>Brew</span>
                      <span className="text-[#f5ede0]">Pass</span>
                    </div>
                  </div>
                  <div className="text-xl font-bold text-[#f5ede0] mb-1.5">
                    {shop.name}
                  </div>
                  <div
                    className="text-[13px] font-semibold leading-snug mb-3"
                    style={{ color: printAccent }}
                  >
                    {printTagline}
                  </div>
                  {qrData && (
                    <div className="bg-white rounded-xl p-2.5 inline-block mx-auto shadow-md mb-3">
                      <img
                        src={qrData.qrCode}
                        alt="QR"
                        className="w-28 h-28 block"
                      />
                    </div>
                  )}
                  <div className="text-[11px] text-white/50 leading-relaxed mx-2 mb-2.5">
                    {printSubline}
                  </div>
                  <div
                    className="rounded-full px-3.5 py-1 text-[11px] font-semibold inline-block"
                    style={{
                      background: `${printAccent}18`,
                      border: `1px solid ${printAccent}40`,
                      color: printAccent,
                    }}
                  >
                    Collect {shop.stampGoal} stamps → Free {shop.reward}
                  </div>
                </div>
                <div className="h-1" style={{ background: printAccent }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ WIFI ═══ */}
      {activeTab === "wifi" && (
        <div className={cardCls}>
          <h2 className="text-[15px] font-semibold text-[#1a1208] mt-0 mb-0.5">
            <FontAwesomeIcon icon={faWifi} /> WiFi QR Code
          </h2>
          <p className="text-[13px] text-[#888] mt-0 mb-5">
            Customers scan to connect — no need to ask for the password.
          </p>
          <form onSubmit={saveWifi}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label className={lblCls}>Network name (SSID)</label>
                <input
                  className={inpCls}
                  value={wifiForm.wifiName}
                  onChange={(e) =>
                    setWifiForm((p) => ({ ...p, wifiName: e.target.value }))
                  }
                  placeholder="CafePiccolo_WiFi"
                />
              </div>
              <div>
                <label className={lblCls}>Password</label>
                <input
                  className={inpCls}
                  type="text"
                  value={wifiForm.wifiPassword}
                  onChange={(e) =>
                    setWifiForm((p) => ({ ...p, wifiPassword: e.target.value }))
                  }
                  placeholder="YourWifiPassword"
                />
              </div>
            </div>
            <SaveBtn
              saving={wifiSaving}
              saved={wifiSaved}
              label="Save & Generate WiFi QR"
            />
          </form>
          {wifiQr && (
            <div className="mt-6 text-center">
              <img
                src={wifiQr.qrCode}
                alt="WiFi QR"
                className="w-32 h-32 border-4 border-[#f0ece4] rounded-xl mx-auto mb-4 block"
              />
              <button
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = wifiQr.qrCode;
                  a.download = "wifi-qr.png";
                  a.click();
                }}
                className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-4 py-2.5 text-[13px] font-semibold cursor-pointer min-h-[40px]"
              >
                <FontAwesomeIcon icon={faDownload} /> Download WiFi QR
              </button>
            </div>
          )}
        </div>
      )}

      {/* ═══ LOCATION ═══ */}
      {activeTab === "location" && (
        <div>
          <div
            className={`border rounded-[14px] p-4 sm:p-5 mb-6 flex items-center gap-3 sm:gap-4 flex-wrap ${shop.locationSet
              ? "bg-green-50 border-green-200"
              : "bg-white border-[#e0dbd2]"
              }`}
          >
            <div
              className={`text-2xl sm:text-3xl ${shop.locationSet ? "text-green-500" : "text-[#1a1208]"}`}
            >
              <FontAwesomeIcon
                icon={shop.locationSet ? faCircleCheck : faLocationDot}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div
                className={`text-sm sm:text-[15px] font-semibold mb-0.5 ${shop.locationSet ? "text-[#16a34a]" : "text-[#1a1208]"}`}
              >
                {shop.locationSet
                  ? "Geofencing is active"
                  : "Geofencing is off"}
              </div>
              <div className="text-[13px] text-[#666]">
                {shop.locationSet
                  ? `Radius: ${shop.radiusMeters}m`
                  : "Physical location verification disabled."}
              </div>
            </div>
            {shop.locationSet && (
              <button
                onClick={clearLocation}
                className="bg-transparent border border-[#fecaca] rounded-lg px-3.5 py-2 text-[13px] text-[#dc2626] cursor-pointer shrink-0 min-h-[36px]"
              >
                Disable
              </button>
            )}
          </div>

          <div className={cardCls}>
            <button
              onClick={useMyLocation}
              disabled={locGetting}
              className="w-full bg-[#0e0a06] text-[#e8a24b] border-none rounded-xl py-3.5 text-sm font-semibold mb-5 cursor-pointer min-h-[44px] disabled:opacity-70"
            >
              {locGetting ? (
                "Getting location…"
              ) : (
                <>
                  <FontAwesomeIcon icon={faLocationDot} /> Use My Current
                  Location
                </>
              )}
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={lblCls}>Latitude</label>
                <input
                  className={inpCls}
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                />
              </div>
              <div>
                <label className={lblCls}>Longitude</label>
                <input
                  className={inpCls}
                  value={manualLng}
                  onChange={(e) => setManualLng(e.target.value)}
                />
              </div>
            </div>
            {locError && (
              <div className="bg-[#fef2f2] border border-[#fecaca] rounded-lg px-3.5 py-2.5 text-[13px] text-[#dc2626] mt-4">
                {locError}
              </div>
            )}
            <button
              onClick={saveLocation}
              disabled={locSaving}
              className="w-full bg-[#e8a24b] border-none rounded-lg py-2.5 text-sm font-semibold cursor-pointer mt-5 min-h-[42px] disabled:opacity-70"
            >
              {locSaved ? (
                <>
                  <FontAwesomeIcon icon={faCircleCheck} /> Location Saved
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faSave} /> Save Location
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ═══ DYNAMIC QR ═══ */}
      {activeTab === "dynamic_qr" && <DynamicQrTeaserTab />}

      {/* ═══ GUIDE ═══ */}
      {activeTab === "guide" && (
        <div className="bg-white border border-[#ede8e0] rounded-[14px] p-5 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold mb-4">
            BrewPass Quick Guide
          </h2>
          <div className="text-sm sm:text-[14px] text-[#555] leading-relaxed space-y-2">
            <p className="m-0">
              1. Print your QR code from the &quot;QR Code&quot; tab.
            </p>
            <p className="m-0">2. Customers scan the QR to request stamps.</p>
            <p className="m-0">3. You approve requests from your Dashboard.</p>
            <p className="m-0">
              4. Once goal is reached, reward them and tap Redeem.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function DynamicQrTeaserTab() {
  return (
    <div>
      <div
        className="rounded-2xl p-6 sm:p-8 mb-6 text-center"
        style={{
          background: "linear-gradient(135deg, #0e0a06, #1a1208)",
          border: "1px solid rgba(232,162,75,0.2)",
        }}
      >
        <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">
          <FontAwesomeIcon icon={faMobileRetro} className="text-[#e8a24b]" />
        </div>
        <h2 className="font-serif text-lg sm:text-xl font-bold text-[#e8a24b] mb-2">
          BrewPass Dynamic QR Display
        </h2>
        <p className="text-sm text-white/55 leading-relaxed max-w-md mx-auto mb-5">
          A small screen device for your counter that shows a rotating QR code.
          Each code is unique and expires every 60 seconds — making it
          impossible for customers to reuse screenshots.
        </p>
        <div className="inline-flex items-center gap-2 bg-[#e8a24b]/10 border border-[#e8a24b]/25 rounded-full px-4 py-1.5 text-xs text-[#e8a24b] font-semibold">
          <FontAwesomeIcon icon={faHandPointRight} /> Coming soon — join
          waitlist
        </div>
      </div>

      <div className="bg-white border border-[#ede8e0] rounded-[14px] p-5 sm:p-6 mb-5">
        <h3 className="font-serif text-[15px] font-bold text-[#1a1208] mt-0 mb-4">
          Why dynamic QR?
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-[#fef2f2] border border-[#fecaca] rounded-xl p-3.5">
            <div className="text-[11px] font-bold text-[#dc2626] uppercase mb-1.5">
              <FontAwesomeIcon icon={faTimesCircle} /> Static QR risks
            </div>
            <div className="text-xs text-[#666]">
              Screenshots can be shared or reused from outside the shop.
            </div>
          </div>
          <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl p-3.5">
            <div className="text-[11px] font-bold text-[#16a34a] uppercase mb-1.5">
              <FontAwesomeIcon icon={faCheckCircle} /> Dynamic QR solves it
            </div>
            <div className="text-xs text-[#555]">
              Codes rotate every 60s. Only someone physically present can scan.
            </div>
          </div>
        </div>
      </div>

      <div
        className="rounded-[14px] p-5 sm:p-6 text-center"
        style={{
          background: "linear-gradient(135deg, #0e0a06, #1a1208)",
          border: "1px solid rgba(232,162,75,0.15)",
        }}
      >
        <a
          href="mailto:hello@brewpass.com?subject=Dynamic QR Device Interest"
          className="inline-block bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-7 py-3 text-sm font-bold no-underline min-h-[42px]"
        >
          <FontAwesomeIcon icon={faBoreHole} /> Express interest{" "}
          <FontAwesomeIcon icon={faCircleArrowRight} />
        </a>
      </div>
    </div>
  );
}

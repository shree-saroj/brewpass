"use client";
import { useEffect, useRef, useState } from "react";
import { drawPosterWrappedText, wrapPosterText } from "@/lib/poster-layout";

// ─── Types ────────────────────────────────────────────────────────────────────
type ShopSummary = {
    id: string;
    name: string;
};

type ShopQrMeta = {
    id: string;
    name: string;
    stampGoal: number;
    reward: string;
    themeColor?: string | null;
    shopLogo?: string | null;
    stampLogo?: string | null;
};

type QrData = {
    qrCode?: string;
    qrCodeUrl?: string;
    scanUrl?: string;
    shop: ShopQrMeta;
};

type PosterSize = {
    width: number;
    height: number;
};

type PosterTab = "counter" | "table";

// ─── Constants ────────────────────────────────────────────────────────────────
const DEFAULT_COUNTER_POSTER_SIZE = { width: 77, height: 102 };
const DEFAULT_TABLE_POSTER_SIZE = { width: 77, height: 77 };
const STAMP_POSTER_BASE_PX = { width: 800, height: 1000 };
const TABLE_POSTER_BASE_PX = { width: 400, height: 500 };
const PX_PER_MM = 96 / 25.4;
const ACCENT = "#e8a24b";

// ─── Utility Functions ────────────────────────────────────────────────────────
function mmToPx(value: number) {
    return Math.max(1, Math.round(value * PX_PER_MM));
}

function clampPosterDimensionMm(value: number, fallback: number) {
    if (!Number.isFinite(value)) return fallback;
    return Math.min(635, Math.max(20, Math.round(value)));
}

function sizeToInputs(size: PosterSize) {
    return {
        width: String(size.width),
        height: String(size.height),
    };
}

function rc(color: string, alpha: number) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
}

async function loadImage(src: string): Promise<HTMLImageElement | null> {
    return await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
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

// ─── Canvas Renderers (for download at exact dimensions) ──────────────────────
async function renderStampPoster(
    qrData: QrData,
    size: PosterSize,
    format: "png" | "jpg" = "png",
): Promise<string | null> {
    const posterShop = qrData.shop;
    const printTagline = "Your Next Free Coffee Starts Here";
    const printSubline = "Scan the QR code to collect stamps & earn free rewards";
    const printBg = "#0e0a06";
    const printAccent = posterShop.themeColor || ACCENT;

    const posterWidthMm = clampPosterDimensionMm(size.width, DEFAULT_COUNTER_POSTER_SIZE.width);
    const posterHeightMm = clampPosterDimensionMm(size.height, DEFAULT_COUNTER_POSTER_SIZE.height);
    const outW = mmToPx(posterWidthMm);
    const outH = mmToPx(posterHeightMm);

    const sx = outW / STAMP_POSTER_BASE_PX.width;
    const sy = outH / STAMP_POSTER_BASE_PX.height;
    const s = Math.min(sx, sy);
    const X = (value: number) => value * sx;
    const Y = (value: number) => value * sy;
    const S = (value: number) => value * s;

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = printBg;
    ctx.fillRect(0, 0, outW, outH);

    ctx.fillStyle = printAccent;
    ctx.fillRect(0, 0, outW, Y(8));
    ctx.fillRect(0, outH - Y(8), outW, Y(8));

    const corners: [number, number][] = [
        [X(40), Y(40)],
        [X(760), Y(40)],
        [X(40), Y(960)],
        [X(760), Y(960)],
    ];
    corners.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, S(6), 0, Math.PI * 2);
        ctx.fillStyle = printAccent + "60";
        ctx.fill();
    });

    ctx.textAlign = "center";
    ctx.font = `bold ${S(32)}px Georgia, serif`;
    ctx.fillStyle = printAccent;
    ctx.fillText("BrewPass", X(400), Y(82));
    const brewWidth = ctx.measureText("Brew").width;
    ctx.fillStyle = "#f5ede0";
    ctx.fillText(
        "Pass",
        X(400) + brewWidth / 2 - ctx.measureText("Pass").width / 2 + ctx.measureText("Brew").width / 2,
        Y(82),
    );

    if (posterShop.shopLogo && posterShop.shopLogo.startsWith("data:")) {
        const img = await loadImage(posterShop.shopLogo);
        if (!img) return null;
        ctx.save();
        ctx.beginPath();
        ctx.arc(X(400), Y(175), S(55), 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, X(345), Y(120), X(110), Y(110));
        ctx.restore();
    } else {
        ctx.font = `${S(64)}px serif`;
        ctx.fillText(posterShop.stampLogo || "☕", X(400), Y(200));
    }

    ctx.font = `bold ${S(38)}px Georgia, serif`;
    ctx.fillStyle = "#f5ede0";
    const shopNameLayout = drawPosterWrappedText(ctx, {
        text: posterShop.name,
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
        startY: Math.max(Y(324), shopNameLayout.nextY + Y(8)),
        maxWidth: X(640),
        lineHeight: Y(30),
        maxLines: 2,
    });

    const qrImg = await loadImage(qrData.qrCodeUrl || qrData.qrCode || "");
    if (!qrImg) return null;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, X(230), Y(390), X(340), Y(340), S(20));
    ctx.fill();
    ctx.drawImage(qrImg, X(250), Y(410), X(300), Y(300));

    ctx.font = `${S(17)}px Georgia, serif`;
    ctx.fillStyle = "rgba(245,237,224,0.6)";
    const sublineLayout = drawPosterWrappedText(ctx, {
        text: printSubline,
        x: X(400),
        startY: Y(780),
        maxWidth: X(580),
        lineHeight: Y(26),
        maxLines: 3,
    });

    const rewardLines = [
        `Collect ${posterShop.stampGoal} stamps`,
        `Get ${posterShop.reward}`,
    ];
    ctx.font = `bold ${S(17)}px Georgia, serif`;
    const rewardBoxY = sublineLayout.nextY + Y(16);
    const rewardBoxHeight = Y(20) + Y(22) * rewardLines.length;
    ctx.fillStyle = printAccent + "20";
    roundRect(ctx, X(200), rewardBoxY, X(400), rewardBoxHeight, S(26));
    ctx.fill();
    ctx.strokeStyle = printAccent + "60";
    ctx.lineWidth = Math.max(1, S(1.5));
    roundRect(ctx, X(200), rewardBoxY, X(400), rewardBoxHeight, S(26));
    ctx.stroke();
    ctx.fillStyle = printAccent;
    rewardLines.forEach((line, index) => {
        ctx.fillText(line, X(400), rewardBoxY + Y(22) + index * Y(22));
    });

    ctx.font = `${S(13)}px Georgia, serif`;
    ctx.fillStyle = "rgba(245,237,224,0.25)";
    ctx.fillText("Powered by BrewPass Nepal 🇳🇵", X(400), Y(970));

    return canvas.toDataURL(format === "jpg" ? "image/jpeg" : "image/png", 0.95);
}

async function renderTablePoster(
    qrData: QrData,
    size: PosterSize,
    format: "png" | "jpg" = "png",
): Promise<string | null> {
    const posterShop = qrData.shop;
    const posterWidthMm = clampPosterDimensionMm(size.width, DEFAULT_TABLE_POSTER_SIZE.width);
    const posterHeightMm = clampPosterDimensionMm(size.height, DEFAULT_TABLE_POSTER_SIZE.height);
    const outW = mmToPx(posterWidthMm);
    const outH = mmToPx(posterHeightMm);

    const sx = outW / TABLE_POSTER_BASE_PX.width;
    const sy = outH / TABLE_POSTER_BASE_PX.height;
    const s = Math.min(sx, sy);
    const X = (value: number) => value * sx;
    const Y = (value: number) => value * sy;
    const S = (value: number) => value * s;

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#e9e9e9";
    ctx.fillRect(0, 0, outW, outH);

    ctx.textAlign = "center";
    ctx.fillStyle = "#111";
    ctx.font = `bold ${S(32)}px Georgia, serif`;
    let titleY = Y(50);
    const lines = wrapPosterText(ctx, posterShop.name.toUpperCase(), {
        maxWidth: X(320),
        maxLines: 2,
    });
    lines.forEach((line) => {
        ctx.fillText(line, outW / 2, titleY);
        titleY += Y(42);
    });

    ctx.font = `bold ${S(20)}px Georgia, serif`;
    ctx.fillStyle = "#333";
    ctx.fillText("SCAN TO", outW / 2, titleY + Y(10));

    const qrImg = await loadImage(qrData.qrCodeUrl || qrData.qrCode || "");
    if (!qrImg) return null;
    const qrSize = Math.min(X(240), Y(240));
    const qrX = (outW - qrSize) / 2;
    const qrY = titleY + Y(25);
    ctx.fillStyle = "#fff";
    ctx.fillRect(qrX - S(10), qrY - S(10), qrSize + S(20), qrSize + S(20));
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

    ctx.font = `${S(16)}px Georgia, serif`;
    ctx.fillStyle = "#222";
    ctx.fillText("Menu | WIFI | Rewards | Offers | Notes", outW / 2, qrY + qrSize + Y(40));

    ctx.font = `${S(14)}px Georgia, serif`;
    ctx.fillStyle = "#444";
    ctx.fillText("BrewPass Powered By Ojas", outW / 2, outH - Y(25));

    return canvas.toDataURL(format === "jpg" ? "image/jpeg" : "image/png", 0.95);
}

// ─── Small UI Component ───────────────────────────────────────────────────────
function PrintTabButton({
    active,
    onClick,
    label,
}: {
    active: boolean;
    onClick: () => void;
    label: string;
}) {
    return (
        <button
            onClick={onClick}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${active
                ? "bg-[#e8a24b] text-[#0e0a06] shadow-lg shadow-[#e8a24b]/20"
                : "border border-white/10 bg-[#111009] text-white hover:bg-[#0f0f0d] hover:text-white"
                }`}
        >
            {label}
        </button>
    );
}

// ─── Main Modal Component ─────────────────────────────────────────────────────
export default function ShopQrPrintModal({
    shop,
    onClose,
}: {
    shop: ShopSummary | null;
    onClose: () => void;
}) {
    const [activeTab, setActiveTab] = useState<PosterTab>("counter");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [counterQrData, setCounterQrData] = useState<QrData | null>(null);
    const [tableQrData, setTableQrData] = useState<QrData | null>(null);
    const [counterSize, setCounterSize] = useState<PosterSize>(DEFAULT_COUNTER_POSTER_SIZE);
    const [tableSize, setTableSize] = useState<PosterSize>(DEFAULT_TABLE_POSTER_SIZE);
    const [counterSizeInput, setCounterSizeInput] = useState(sizeToInputs(DEFAULT_COUNTER_POSTER_SIZE));
    const [tableSizeInput, setTableSizeInput] = useState(sizeToInputs(DEFAULT_TABLE_POSTER_SIZE));
    const [downloading, setDownloading] = useState(false);
    const [printing, setPrinting] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    // Refs for HTML-based print (outerHTML approach)
    const stampPreviewRef = useRef<HTMLDivElement>(null);
    const tablePreviewRef = useRef<HTMLDivElement>(null);

    const activeQrData = activeTab === "counter" ? counterQrData : tableQrData;
    const activeSize = activeTab === "counter" ? counterSize : tableSize;
    const activeSizeInput = activeTab === "counter" ? counterSizeInput : tableSizeInput;

    // Toast auto-dismiss
    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 3000);
        return () => clearTimeout(timer);
    }, [toast]);

    // Fetch QR data when shop changes
    useEffect(() => {
        if (!shop) return;
        let cancelled = false;

        setActiveTab("counter");
        setLoading(true);
        setError("");
        setCounterQrData(null);
        setTableQrData(null);
        setCounterSize(DEFAULT_COUNTER_POSTER_SIZE);
        setTableSize(DEFAULT_TABLE_POSTER_SIZE);
        setCounterSizeInput(sizeToInputs(DEFAULT_COUNTER_POSTER_SIZE));
        setTableSizeInput(sizeToInputs(DEFAULT_TABLE_POSTER_SIZE));

        async function loadQrData() {
            try {
                if (!shop) return;
                const [counterRes, tableRes] = await Promise.all([
                    fetch(`/api/admin/qr?shopId=${encodeURIComponent(shop.id)}`),
                    fetch(`/api/admin/qr/table?shopId=${encodeURIComponent(shop.id)}`),
                ]);
                const [counterJson, tableJson] = await Promise.all([
                    counterRes.json(),
                    tableRes.json(),
                ]);

                if (cancelled) return;

                if (counterJson?.success) {
                    setCounterQrData(counterJson.data as QrData);
                } else {
                    setError(counterJson?.error || "Could not generate counter QR");
                }

                if (tableJson?.success) {
                    setTableQrData(tableJson.data as QrData);
                } else {
                    setError((prev) => prev || tableJson?.error || "Could not generate table QR");
                }
            } catch {
                if (!cancelled) setError("Could not load QR data");
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadQrData();
        return () => {
            cancelled = true;
        };
    }, [shop]);

    // ESC to close
    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") onClose();
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    if (!shop) return null;

    // ─── Size Helpers ─────────────────────────────────────────────────────────
    function updateSize(tab: PosterTab, field: "width" | "height", raw: string) {
        const parsed = Number.parseInt(raw || "", 10);
        if (tab === "counter") {
            setCounterSizeInput((prev) => ({ ...prev, [field]: raw }));
            if (Number.isFinite(parsed)) {
                setCounterSize((prev) => ({
                    ...prev,
                    [field]: clampPosterDimensionMm(parsed, DEFAULT_COUNTER_POSTER_SIZE[field]),
                }));
            }
            return;
        }
        setTableSizeInput((prev) => ({ ...prev, [field]: raw }));
        if (Number.isFinite(parsed)) {
            setTableSize((prev) => ({
                ...prev,
                [field]: clampPosterDimensionMm(parsed, DEFAULT_TABLE_POSTER_SIZE[field]),
            }));
        }
    }

    function commitSize(tab: PosterTab, field: "width" | "height") {
        if (tab === "counter") {
            const next = clampPosterDimensionMm(counterSize[field], DEFAULT_COUNTER_POSTER_SIZE[field]);
            setCounterSize((prev) => ({ ...prev, [field]: next }));
            setCounterSizeInput((prev) => ({ ...prev, [field]: String(next) }));
            return;
        }
        const next = clampPosterDimensionMm(tableSize[field], DEFAULT_TABLE_POSTER_SIZE[field]);
        setTableSize((prev) => ({ ...prev, [field]: next }));
        setTableSizeInput((prev) => ({ ...prev, [field]: String(next) }));
    }

    // ─── Download: manual canvas render at exact dimensions ───────────────────
    async function downloadQrPoster(format: "png" | "jpg") {
        const data = activeTab === "counter" ? counterQrData : tableQrData;
        const size = activeTab === "counter" ? counterSize : tableSize;
        if (!data) return;

        setDownloading(true);
        try {
            const dataUrl =
                activeTab === "counter"
                    ? await renderStampPoster(data, size, format)
                    : await renderTablePoster(data, size, format);

            if (!dataUrl) {
                setToast({ message: "✗ Download failed", type: "error" });
                return;
            }

            const posterType = activeTab === "counter" ? "counter_poster" : "table_poster";
            const shopName = data.shop.name || shop?.name || "shop";
            const clampedW = clampPosterDimensionMm(size.width, activeTab === "counter" ? DEFAULT_COUNTER_POSTER_SIZE.width : DEFAULT_TABLE_POSTER_SIZE.width);
            const clampedH = clampPosterDimensionMm(size.height, activeTab === "counter" ? DEFAULT_COUNTER_POSTER_SIZE.height : DEFAULT_TABLE_POSTER_SIZE.height);

            const link = document.createElement("a");
            link.download = `${shopName.replace(/\s+/g, "_")}_${posterType}_${clampedW}mmx${clampedH}mm.${format}`;
            link.href = dataUrl;
            link.click();
            setToast({ message: "✓ Downloaded successfully", type: "success" });
        } catch {
            setToast({ message: "✗ Download failed", type: "error" });
        } finally {
            setDownloading(false);
        }
    }

    // ─── Print: manual HTML outerHTML approach ────────────────────────────────
    async function printQrPoster() {
        const node = activeTab === "counter" ? stampPreviewRef.current : tablePreviewRef.current;
        if (!node) return;

        setPrinting(true);
        try {
            const w = window.open("", "_blank", "width=900,height=1000");
            if (!w) {
                setToast({ message: "✗ Could not open print window", type: "error" });
                return;
            }
            const html = node.outerHTML;
            w.document.write(`
                <html>
                    <head>
                        <title>${shop?.name}_${activeTab === "counter" ? "counter_poster" : "table_poster"}</title>
                        <style>
                            @page { size: auto; margin: 0; }
                            html, body { margin: 0; padding: 0; width: fit-content; height: fit-content; background: #ffffff; }
                            body { display: block; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                            * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                            [data-print-poster='true'] {
                                display: block;
                                margin: 0 !important;
                                width: fit-content !important;
                                max-width: none !important;
                                overflow: visible !important;
                                page-break-inside: avoid;
                                break-inside: avoid;
                            }
                            img { max-width: 100%; height: auto; }
                        </style>
                    </head>
                    <body>
                        ${html}
                        <script>
                            window.onload = function() {
                                var imgs = Array.prototype.slice.call(document.images || []);
                                if (!imgs.length) {
                                    setTimeout(function() { window.print(); }, 120);
                                    return;
                                }
                                Promise.all(
                                    imgs.map(function(img) {
                                        return new Promise(function(resolve) {
                                            if (img.complete && img.naturalWidth > 0) { resolve(); return; }
                                            var done = function() {
                                                img.removeEventListener('load', done);
                                                img.removeEventListener('error', done);
                                                resolve();
                                            };
                                            img.addEventListener('load', done, { once: true });
                                            img.addEventListener('error', done, { once: true });
                                            setTimeout(done, 6000);
                                        });
                                    })
                                ).then(function() {
                                    setTimeout(function() { window.print(); }, 120);
                                });
                            };
                        </script>
                    </body>
                </html>
            `);
            w.document.close();
        } catch {
            setToast({ message: "✗ Print failed", type: "error" });
        } finally {
            setPrinting(false);
        }
    }

    const footerDisabled = loading || !activeQrData || downloading || printing;
    const modalTitle = activeTab === "counter" ? "Counter QR" : "Table QR";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6">
            {/* Toast */}
            {toast && (
                <div
                    className={`fixed left-1/2 top-6 z-[60] -translate-x-1/2 rounded-2xl px-5 py-3 text-sm font-semibold shadow-xl transition-all ${toast.type === "success"
                        ? "border border-emerald-500/30 bg-emerald-950/90 text-emerald-200"
                        : "border border-red-500/30 bg-red-950/90 text-red-200"
                        }`}
                >
                    {toast.message}
                </div>
            )}

            <div className="relative flex max-h-[calc(100vh-3rem)] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#111009] shadow-2xl">
                {/* ─── Header ─────────────────────────────────────────────────── */}
                <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
                    <div className="w-full">
                        <div className="text-[11px] uppercase tracking-[0.24em] text-[#e8a24b]">
                            Print QR
                        </div>
                        <h2 className="mt-1 text-xl font-semibold text-white">{shop.name}</h2>
                        <p className="mt-1 text-sm text-white/50">
                            Choose a poster style, tune the print size, then download or print.
                        </p>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div className="flex gap-2 rounded-full bg-[#111009] p-1.5">
                                <PrintTabButton
                                    active={activeTab === "counter"}
                                    onClick={() => setActiveTab("counter")}
                                    label="Counter QR"
                                />
                                <PrintTabButton
                                    active={activeTab === "table"}
                                    onClick={() => setActiveTab("table")}
                                    label="Table QR"
                                />
                            </div>

                            <div className="flex items-center gap-3">
                                <label className="text-xs text-white/45">W (mm)</label>
                                <input
                                    type="number"
                                    min={20}
                                    max={635}
                                    value={activeSizeInput.width}
                                    onChange={(e) => updateSize(activeTab, "width", e.target.value)}
                                    onBlur={() => commitSize(activeTab, "width")}
                                    className="w-20 rounded-2xl border border-white/10 bg-[#111009] px-3 py-2 text-sm text-white outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/40"
                                />
                                <label className="text-xs text-white/45">H (mm)</label>
                                <input
                                    type="number"
                                    min={20}
                                    max={635}
                                    value={activeSizeInput.height}
                                    onChange={(e) => updateSize(activeTab, "height", e.target.value)}
                                    onBlur={() => commitSize(activeTab, "height")}
                                    className="w-20 rounded-2xl border border-white/10 bg-[#111009] px-3 py-2 text-sm text-white outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/40"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="shrink-0 rounded-full border border-white/10 bg-[#111009] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0f0f0d]"
                    >
                        Close
                    </button>
                </div>

                {/* ─── Error ──────────────────────────────────────────────────── */}
                {error && (
                    <div className="mx-5 mt-5 rounded-2xl border border-red-500/20 bg-red-950/20 px-4 py-3 text-sm text-red-200 sm:mx-6">
                        {error}
                    </div>
                )}

                {/* ─── Main Content ───────────────────────────────────────────── */}
                <div className="grid flex-1 gap-5 overflow-y-auto px-5 py-5 sm:px-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
                    {/* Settings Panel */}
                    <div className="rounded-[24px] border border-white/10 bg-[#111009] p-4 shadow-sm sm:p-5">
                        <div className="mb-4">
                            <div className="text-[11px] uppercase tracking-[0.2em] text-white/40">
                                {modalTitle} settings
                            </div>
                            <p className="mt-1 text-sm text-white/55">
                                Adjust the poster dimensions for this export.
                            </p>
                        </div>

                        <div className="text-sm text-white/55">
                            Use the tabs above to switch poster style and configure width/height (mm).
                        </div>

                        <div className="mt-3 text-[11px] text-white/45">
                            Export: {activeSize.width} × {activeSize.height} mm
                        </div>

                        {/* Scan URL for table QR */}
                        {activeTab === "table" && tableQrData?.scanUrl && (
                            <div className="mt-4">
                                <div className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/40">
                                    Scan URL
                                </div>
                                <div
                                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#080707] p-3"
                                    style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.06)" }}
                                >
                                    <code
                                        className="flex-1 truncate text-xs"
                                        style={{ color: "rgba(255,255,255,0.5)", wordBreak: "break-all", textAlign: "left" }}
                                    >
                                        {tableQrData.scanUrl}
                                    </code>
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(tableQrData.scanUrl!);
                                            setToast({ message: "✓ URL copied", type: "success" });
                                        }}
                                        style={{
                                            background: rc("#e8a24b", 0.14),
                                            border: `1px solid ${rc("#e8a24b", 0.28)}`,
                                            borderRadius: 6,
                                            padding: "6px 10px",
                                            fontSize: 11,
                                            color: "#e8a24b",
                                            cursor: "pointer",
                                            fontFamily: "inherit",
                                            fontWeight: 600,
                                        }}
                                    >
                                        Copy
                                    </button>
                                </div>
                            </div>
                        )}

                        <div
                            className="mt-5 rounded-2xl px-4 py-3 text-[13px] leading-relaxed"
                            style={{
                                border: `1px solid ${rc("#e8a24b", 0.2)}`,
                                background: rc("#e8a24b", 0.1),
                                color: "#f7dca6",
                            }}
                        >
                            <span className="font-semibold">{modalTitle}:</span> use the live
                            preview on the right, then export or print from the footer. Download
                            renders at exact dimensions; print uses the visual preview.
                        </div>

                        {loading && (
                            <div
                                className="mt-4 rounded-2xl px-4 py-3 text-sm"
                                style={{
                                    border: "1px solid rgba(255,255,255,0.06)",
                                    background: "#111009",
                                    color: "rgba(255,255,255,0.5)",
                                }}
                            >
                                Loading QR data…
                            </div>
                        )}
                    </div>

                    {/* Preview Panel */}
                    <div className="rounded-[24px] border border-white/10 bg-[#111009] p-4 shadow-sm sm:p-5">
                        <div className="mb-3 text-center text-[11px] uppercase tracking-[0.24em] text-white/35">
                            Live Preview
                        </div>
                        <div
                            className="flex min-h-[520px] items-center justify-center overflow-auto rounded-[22px] border border-white/5 bg-[#080707] p-4 sm:p-6"
                        >
                            {loading ? (
                                <div
                                    className="flex min-h-[420px] w-full items-center justify-center rounded-[22px] border border-dashed border-white/10 text-sm"
                                    style={{ color: "rgba(255,255,255,0.4)" }}
                                >
                                    Preparing preview…
                                </div>
                            ) : activeTab === "counter" && counterQrData ? (
                                /* ─── Stamp / Counter Preview (inline styles for print) ─── */
                                <div
                                    ref={stampPreviewRef}
                                    data-print-poster="true"
                                    style={{
                                        background: "#0e0a06",
                                        borderRadius: 16,
                                        overflow: "hidden",
                                        border: `1px solid ${(counterQrData.shop.themeColor || ACCENT)}30`,
                                        boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                                        fontFamily: "Georgia, serif",
                                        maxWidth: 420,
                                        width: "100%",
                                        margin: "0 auto",
                                    }}
                                >
                                    <div
                                        style={{
                                            height: 5,
                                            background: counterQrData.shop.themeColor || ACCENT,
                                        }}
                                    />
                                    <div style={{ padding: "20px 24px 24px", textAlign: "center" }}>
                                        <div style={{ marginBottom: 12 }}>
                                            {counterQrData.shop.shopLogo ? (
                                                <img
                                                    src={counterQrData.shop.shopLogo}
                                                    alt={counterQrData.shop.name}
                                                    style={{
                                                        width: 60,
                                                        height: 60,
                                                        borderRadius: 14,
                                                        objectFit: "cover",
                                                        border: `2px solid ${(counterQrData.shop.themeColor || ACCENT)}40`,
                                                        display: "block",
                                                        margin: "0 auto 10px",
                                                    }}
                                                />
                                            ) : (
                                                <div
                                                    style={{
                                                        width: 60,
                                                        height: 60,
                                                        borderRadius: 14,
                                                        background: (counterQrData.shop.themeColor || ACCENT) + "20",
                                                        border: `2px solid ${(counterQrData.shop.themeColor || ACCENT)}40`,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        fontSize: 28,
                                                        margin: "0 auto 10px",
                                                    }}
                                                >
                                                    {counterQrData.shop.stampLogo || "☕"}
                                                </div>
                                            )}
                                            <div style={{ fontFamily: "Georgia, serif", fontSize: 13, fontWeight: 700 }}>
                                                <span style={{ color: counterQrData.shop.themeColor || ACCENT }}>
                                                    Brew
                                                </span>
                                                <span style={{ color: "#f5ede0" }}>Pass</span>
                                            </div>
                                        </div>

                                        <div style={{ fontSize: 20, fontWeight: 700, color: "#f5ede0", marginBottom: 6 }}>
                                            {counterQrData.shop.name}
                                        </div>

                                        <div
                                            style={{
                                                fontSize: 15,
                                                color: counterQrData.shop.themeColor || ACCENT,
                                                marginBottom: 12,
                                                lineHeight: 1.4,
                                            }}
                                        >
                                            Your Next Free Coffee Starts Here
                                        </div>

                                        <div
                                            style={{
                                                background: "#fff",
                                                borderRadius: 12,
                                                display: "inline-block",
                                                padding: 10,
                                                marginBottom: 12,
                                            }}
                                        >
                                            <img
                                                src={counterQrData.qrCodeUrl || counterQrData.qrCode}
                                                alt="Stamp QR"
                                                loading="eager"
                                                decoding="sync"
                                                onError={(event) => {
                                                    const image = event.currentTarget;
                                                    if (image.src !== counterQrData.qrCode) {
                                                        image.src = counterQrData.qrCode || "";
                                                    }
                                                }}
                                                style={{ width: 220, height: 220, display: "block" }}
                                            />
                                        </div>

                                        <div
                                            style={{
                                                fontSize: 13,
                                                color: "rgba(245,237,224,0.7)",
                                                lineHeight: 1.5,
                                                marginBottom: 12,
                                            }}
                                        >
                                            Scan the QR code to collect stamps & earn free rewards
                                        </div>

                                        <div
                                            style={{
                                                borderRadius: 999,
                                                padding: "8px 12px",
                                                border: `1px solid ${(counterQrData.shop.themeColor || ACCENT)}55`,
                                                background: (counterQrData.shop.themeColor || ACCENT) + "20",
                                                fontSize: 12,
                                                color: counterQrData.shop.themeColor || ACCENT,
                                                fontWeight: 700,
                                                display: "grid",
                                                gap: 2,
                                            }}
                                        >
                                            <span>Collect {counterQrData.shop.stampGoal} stamps</span>
                                            <span>Get {counterQrData.shop.reward}</span>
                                        </div>
                                    </div>
                                </div>
                            ) : activeTab === "table" && tableQrData ? (
                                /* ─── Table Preview (inline styles for print) ─── */
                                <div
                                    ref={tablePreviewRef}
                                    data-print-poster="true"
                                    style={{
                                        background: "#ffffff",
                                        borderRadius: 16,
                                        overflow: "hidden",
                                        border: "1px solid rgba(0,0,0,0.1)",
                                        boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                                        fontFamily: "Georgia, serif",
                                        maxWidth: 360,
                                        width: "100%",
                                        margin: "0 auto",
                                        color: "#000",
                                    }}
                                >
                                    <div style={{ height: 5, background: "#ffffff" }} />
                                    <div style={{ padding: "20px 24px 24px", textAlign: "center" }}>
                                        <div style={{ fontSize: 20, fontWeight: 700, color: "#000", marginBottom: 18 }}>
                                            {tableQrData.shop.name}
                                        </div>

                                        <div style={{ fontWeight: 600, color: "rgba(0,0,0)", lineHeight: 1.5 }}>
                                            SCAN TO
                                        </div>

                                        <div
                                            style={{
                                                background: "#fff",
                                                borderRadius: 12,
                                                display: "inline-block",
                                                boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                                            }}
                                        >
                                            <img
                                                src={tableQrData.qrCodeUrl || tableQrData.qrCode}
                                                alt="Table QR"
                                                loading="eager"
                                                decoding="sync"
                                                onError={(event) => {
                                                    const image = event.currentTarget;
                                                    if (image.src !== tableQrData.qrCode) {
                                                        image.src = tableQrData.qrCode || "";
                                                    }
                                                }}
                                                style={{ width: 225, height: 225, display: "block" }}
                                            />
                                        </div>

                                        <div
                                            style={{
                                                fontSize: 13,
                                                fontWeight: 600,
                                                color: "rgba(0,0,0)",
                                                lineHeight: 1.5,
                                                marginBottom: 8,
                                            }}
                                        >
                                            Menu | WIFI | Rewards | Offers | Notes
                                        </div>

                                        <div
                                            style={{
                                                fontFamily: "Georgia, serif",
                                                fontSize: 11,
                                                fontWeight: 700,
                                                color: "#000",
                                            }}
                                        >
                                            BrewPass Powered By Ojas
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    className="flex min-h-[420px] w-full items-center justify-center rounded-[22px] border border-dashed border-white/10 text-sm"
                                    style={{ color: "rgba(255,255,255,0.4)" }}
                                >
                                    No preview available
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ─── Footer ─────────────────────────────────────────────────── */}
                <div className="border-t border-white/10 bg-[#080707] px-5 py-4 sm:px-6">
                    <div className="flex gap-3 sm:justify-end">
                        <button
                            onClick={() => downloadQrPoster("png")}
                            disabled={footerDisabled}
                            className="flex-1 rounded-2xl bg-[#e8a24b] px-4 py-3 text-sm font-semibold text-[#0e0a06] transition hover:bg-[#f1b55d] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:min-w-[160px]"
                        >
                            {downloading ? "Rendering…" : "Download PNG"}
                        </button>
                        <button
                            onClick={printQrPoster}
                            disabled={footerDisabled}
                            className="flex-1 rounded-2xl border border-white/10 bg-[#111009] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0f0f0d] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:min-w-[160px]"
                        >
                            {printing ? "Preparing…" : "Print"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
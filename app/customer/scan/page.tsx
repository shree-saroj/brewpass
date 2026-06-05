"use client";
// app/customer/scan/page.tsx

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import QrScanner from "qr-scanner";
import { QrCode, Loader2, Sparkles, AlertCircle, Camera, X, Scan } from "lucide-react";
import Link from "next/link";

export default function ScanPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [isSecure, setIsSecure] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [manualId, setManualId] = useState("");
  const [showManual, setShowManual] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const qrScannerRef = useRef<QrScanner | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && !window.isSecureContext && window.location.hostname !== "localhost") {
      setIsSecure(false);
    }
    return () => {
      stopCamera();
    };
  }, []);

  async function startCamera() {
    setError("");
    if (!videoRef.current) return;

    try {
      // QrScanner is a very robust library used by top-tier web apps
      const qrScanner = new QrScanner(
        videoRef.current,
        (result) => {
          // Automatic detection is possible, but we will focus on the capture button 
          // as requested by the user. However, we can also handle auto-success.
          // handleScanResult(result.data);
        },
        {
          preferredCamera: 'environment',
          highlightScanRegion: true,
          highlightCodeOutline: true,
          maxScansPerSecond: 1, // Keep CPU low while just previewing
        }
      );

      qrScannerRef.current = qrScanner;
      await qrScanner.start();
      setIsCameraActive(true);
    } catch (err: any) {
      console.error("Camera start error:", err);
      setError("Could not access camera. Please check permissions and ensure you are on HTTPS.");
    }
  }

  async function stopCamera() {
    if (qrScannerRef.current) {
      qrScannerRef.current.destroy();
      qrScannerRef.current = null;
    }
    setIsCameraActive(false);
  }

  async function captureAndScan() {
    if (!videoRef.current || processing) return;
    
    setProcessing(true);
    setError("");

    try {
      // Use QrScanner's static scanImage method which is extremely powerful
      // It can take the video element directly and process the current frame
      const result = await QrScanner.scanImage(videoRef.current, {
        returnDetailedScanResult: true
      });

      if (result && result.data) {
        await handleScanResult(result.data);
      } else {
        setError("No QR code detected. Make sure it's centered and well-lit.");
        setProcessing(false);
      }
    } catch (err) {
      setError("No QR code found in this frame. Try again.");
      setProcessing(false);
    }
  }

  async function handleScanResult(decodedText: string) {
    let shopId = decodedText;
    let type = "table";

    // Flexible parsing for various link formats
    if (decodedText.includes("/scan/")) {
      type = "scan";
      shopId = decodedText.split("/scan/")[1].split("?")[0].split("/")[0];
    } else if (decodedText.includes("/table/")) {
      type = "table";
      shopId = decodedText.split("/table/")[1].split("?")[0].split("/")[0];
    } else if (decodedText.includes("/shop/")) {
      shopId = decodedText.split("/shop/")[1].split("?")[0].split("/")[0];
    } else if (decodedText.includes("/s/")) {
      shopId = decodedText.split("/s/")[1].split("?")[0].split("/")[0];
    }

    try {
      const res = await fetch("/api/customer-auth/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ shopId }),
      });
      const d = await res.json();

      if (d.success) {
        stopCamera();
        // Redirect to the new unified hub route
        router.push(`/hub/${shopId}?type=${type}`);
      } else {
        // If shop is not found, provide a clearer message
        const msg = d.error === "Shop not found" 
          ? "This café hasn't joined BrewPass yet." 
          : (d.error || "Could not verify this café.");
        setError(msg);
        setProcessing(false);
      }
    } catch (err) {
      setError("Connection error. Please try again.");
      setProcessing(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#4A3828] via-[#3A2818] to-[#2A1818] px-6 pt-8 pb-6 mb-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4A574]/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <QrCode className="w-8 h-8 text-[#D4A574]" />
            <h1 className="text-3xl font-bold">
              <span className="text-[#D4A574]">Scan</span> QR Code
            </h1>
          </div>
          <p className="text-gray-400 text-sm">Align the QR code and tap Capture</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6">
        {error && (
          <div className="mb-6 bg-red-950/30 border border-red-500/30 p-4 rounded-2xl flex items-center gap-3 text-red-400 animate-in fade-in zoom-in duration-300">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm flex-1">{error}</p>
            <button onClick={() => setError("")} className="text-xs font-bold uppercase">Dismiss</button>
          </div>
        )}

        {!isSecure ? (
          <div className="bg-[#111] border border-white/5 rounded-[2rem] p-10 text-center shadow-2xl">
            <AlertCircle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-4">Secure Connection Needed</h3>
            <button 
              onClick={() => setShowManual(true)}
              className="w-full bg-orange-500 text-black py-5 rounded-2xl font-bold"
            >
              Enter Code Manually
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="relative">
              <div className={`bg-[#0A0A0A] rounded-[2.5rem] overflow-hidden border-2 transition-all duration-500 relative aspect-square ${isCameraActive ? 'border-[#D4A574]/50' : 'border-white/5'}`}>
                <video 
                  ref={videoRef}
                  muted
                  playsInline
                  className={`w-full h-full object-cover transition-opacity duration-700 ${isCameraActive ? 'opacity-100' : 'opacity-0'}`}
                />
                
                {isCameraActive && (
                   <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                     <div className="w-64 h-64 border-2 border-white/20 rounded-3xl">
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#D4A574] rounded-tl-xl -mt-1 -ml-1"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#D4A574] rounded-tr-xl -mt-1 -mr-1"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#D4A574] rounded-bl-xl -mb-1 -ml-1"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#D4A574] rounded-br-xl -mb-1 -mr-1"></div>
                     </div>
                   </div>
                )}

                {!isCameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center bg-gradient-to-b from-[#111] to-black">
                    <Camera className="w-16 h-16 text-[#D4A574] mb-6" />
                    <h2 className="text-2xl font-bold mb-3">Live Scanner</h2>
                    <p className="text-gray-500 text-sm mb-10 max-w-[240px]">Align any café QR code to collect stamps and view details.</p>
                    <button 
                      onClick={startCamera}
                      className="bg-[#D4A574] text-black px-12 py-5 rounded-2xl font-bold uppercase tracking-widest text-sm"
                    >
                      Open Camera
                    </button>
                  </div>
                )}

                {processing && (
                  <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center gap-6 animate-in fade-in duration-300">
                    <Loader2 className="w-16 h-16 text-[#D4A574] animate-spin" />
                    <div className="text-center">
                      <p className="text-[#D4A574] font-bold text-xl animate-pulse tracking-wide uppercase">Verifying Café</p>
                    </div>
                  </div>
                )}
              </div>

              {isCameraActive && !processing && (
                <div className="absolute bottom-8 left-0 right-0 flex justify-center px-8 gap-4 animate-in slide-in-from-bottom-8 duration-500">
                  <button 
                    onClick={stopCamera}
                    className="bg-black/60 backdrop-blur-xl text-white p-5 rounded-3xl border border-white/10"
                  >
                    <X className="w-7 h-7" />
                  </button>
                  <button 
                    onClick={captureAndScan}
                    className="flex-1 bg-gradient-to-r from-[#D4A574] to-[#B88A58] text-black py-5 rounded-[1.5rem] font-bold flex items-center justify-center gap-3 shadow-2xl shadow-[#D4A574]/20 active:scale-95 transition-all"
                  >
                    <Camera className="w-7 h-7" />
                    <span className="text-lg uppercase tracking-wider font-black">Capture QR</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {showManual && (
          <div className="mt-8 bg-[#111] border border-white/5 rounded-[2rem] p-8 shadow-2xl">
            <h3 className="text-xl font-bold mb-6">Manual Entry</h3>
            <div className="flex gap-3">
              <input 
                type="text"
                placeholder="Enter Café ID or URL…"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                className="flex-1 bg-black border border-white/10 rounded-2xl px-5 py-4 text-sm focus:border-[#D4A574] outline-none"
              />
              <button 
                onClick={() => handleScanResult(manualId)}
                disabled={processing || !manualId.trim()}
                className="bg-[#D4A574] text-black px-8 rounded-2xl font-bold"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {!showManual && isSecure && (
           <button 
             onClick={() => setShowManual(true)}
             className="w-full mt-6 text-gray-600 hover:text-[#D4A574] text-xs uppercase tracking-[0.2em] font-bold transition-colors py-2"
           >
             Manual Input Fallback
           </button>
        )}

        <div className="mt-12 bg-gradient-to-br from-[#111] to-black border border-white/5 rounded-[2rem] p-8">
          <div className="flex items-start gap-5">
            <Sparkles className="w-6 h-6 text-[#D4A574] mt-1" />
            <div>
              <h3 className="text-lg font-bold mb-1 text-white">Advanced Engine</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                We're using the same high-performance scanning technology as top-tier web tools to ensure your QR code is detected instantly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

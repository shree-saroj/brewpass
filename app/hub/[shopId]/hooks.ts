import { useState, useEffect, useRef, useCallback } from "react";
import type { ShopInfo } from "./types";
import { updateWalletEntry } from "@/lib/wallet";

export function useGPS() {
  const [geoState, setGeoState] = useState<
    "idle" | "requesting" | "granted" | "denied" | "unavailable"
  >("idle");
  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
  } | null>(null);
  const [geoError, setGeoError] = useState("");
  const coordsRef = useRef<{
    lat: number;
    lng: number;
    accuracy: number;
  } | null>(null);

  const pendingPromiseRef = useRef<Promise<{
    lat: number;
    lng: number;
    accuracy: number;
  }> | null>(null);

  const requestLocation = useCallback(
    (
      silent = false,
    ): Promise<{ lat: number; lng: number; accuracy: number }> => {
      // If we already have a request in flight, return that promise
      if (pendingPromiseRef.current) {
        return pendingPromiseRef.current;
      }

      // If we already have fresh coordinates, return them
      if (coordsRef.current) {
        return Promise.resolve(coordsRef.current);
      }

      const promise = new Promise<{
        lat: number;
        lng: number;
        accuracy: number;
      }>((resolve, reject) => {
        if (!navigator.geolocation) {
          setGeoState("unavailable");
          reject(new Error("unavailable"));
          return;
        }

        if (!silent) setGeoState("requesting");

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const result = {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
            };
            coordsRef.current = result;
            setCoords(result);
            setGeoState("granted");
            pendingPromiseRef.current = null;
            resolve(result);
          },
          (err) => {
            setGeoState("denied");
            setGeoError(
              err.code === err.PERMISSION_DENIED
                ? "Location permission denied."
                : "Could not get your location.",
            );
            pendingPromiseRef.current = null;
            reject(err);
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
        );
      });

      pendingPromiseRef.current = promise;
      return promise;
    },
    [],
  );
  return { geoState, coords, currentCoords: coordsRef.current, geoError, requestLocation };
}

export function useShopData(shopId: string) {
  const [shop, setShop] = useState<ShopInfo | null>(null);
  const [shopError, setShopError] = useState(false);
  const [wifiQr, setWifiQr] = useState<{
    qrCode: string;
    ssid: string;
    password: string | null;
  } | null>(null);
  const [heartNotes, setHeartNotes] = useState<any[]>([]);

  const refreshHeartNotes = useCallback(() => {
    fetch(`/api/public/heart-notes?shopId=${shopId}`)
      .then((r) => r.json())
      .then((heartRes) => {
        if (heartRes?.success) setHeartNotes(heartRes.data);
      })
      .catch(() => {});
  }, [shopId]);

  useEffect(() => {
    Promise.all([
      fetch(`/api/scan/${shopId}`).then((r) => r.json()),
      fetch(`/api/public/wifi?shopId=${shopId}`).then((r) => r.json()).catch(() => null),
      fetch(`/api/public/heart-notes?shopId=${shopId}`).then((r) => r.json()).catch(() => null),
    ])
      .then(([shopRes, wifiRes, heartRes]) => {
        if (shopRes.success) setShop(shopRes.data);
        else setShopError(true);
        
        if (wifiRes?.success && wifiRes.data?.configured)
          setWifiQr(wifiRes.data);
          
        if (heartRes?.success)
          setHeartNotes(heartRes.data);
      })
      .catch(() => setShopError(true));
  }, [shopId]);

  return { shop, shopError, wifiQr, heartNotes, refreshHeartNotes };
}

export function useCustomerSession(shopId: string, shop: ShopInfo | null) {
  const [customer, setCustomer] = useState<{
    name: string;
    phone: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/customer-auth/me", {
      credentials: "include",
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setCustomer(d.data);
          if (shop) {
            fetch("/api/customer-auth/wallet", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                shopId,
                shopName: shop.name,
              }),
            }).catch(() => {});
          }
        }
      })
      .catch(() => {});
  }, [shopId, shop]);

  return customer;
}

export function useAudioChime() {
  const audioRef = useRef<AudioContext | null>(null);

  const unlockAudio = useCallback(() => {
    try {
      if (!audioRef.current)
        audioRef.current = new (
          window.AudioContext || (window as any).webkitAudioContext
        )();
      if (audioRef.current.state === "suspended") audioRef.current.resume();
    } catch {}
  }, []);

  const playChime = useCallback(
    (notes: { freq: number; delay: number; dur: number }[]) => {
      try {
        const ctx = audioRef.current;
        if (!ctx || ctx.state !== "running") return;
        notes.forEach(({ freq, delay, dur }) => {
          const osc = ctx.createOscillator(),
            gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = freq;
          osc.type = "sine";
          gain.gain.setValueAtTime(0.28, ctx.currentTime + delay);
          gain.gain.exponentialRampToValueAtTime(
            0.001,
            ctx.currentTime + delay + dur,
          );
          osc.start(ctx.currentTime + delay);
          osc.stop(ctx.currentTime + delay + dur + 0.01);
        });
      } catch {}
    },
    [],
  );

  return { audioRef, unlockAudio, playChime };
}

export function persistWalletEntry(params: {
  shopId: string;
  shop: ShopInfo;
  customer: { name: string; phone: string } | null;
  phone: string;
  activeStamps: number;
  stampGoal: number;
  reward: string;
  themeColor?: string | null;
}) {
  const {
    shopId,
    shop,
    customer: cust,
    phone,
    activeStamps,
    stampGoal,
    reward,
    themeColor,
  } = params;
  if (!shop || !phone.trim()) return;

  updateWalletEntry({
    shopId,
    shopName: shop.name,
    shopLogo: shop.shopLogo ?? null,
    stampLogo: shop.stampLogo ?? null,
    themeColor: themeColor || shop.themeColor || "#e8a24b",
    address: shop.address || null,
    activeStamps,
    stampGoal,
    reward,
    phone: phone.trim(),
  });

  if (cust) {
    fetch("/api/customer-auth/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        shopId,
        shopName: shop.name,
      }),
    }).catch(() => {});
  }
}

export async function setupPushNotifications(type: "shop" | "customer") {
  try {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
    const res = await fetch("/api/push/subscribe");
    const d = await res.json();
    if (!d.success) return;

    const reg = await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    if (existing) return;

    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(d.data.publicKey),
    });

    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscription: sub.toJSON(), type }),
    });
  } catch {}
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

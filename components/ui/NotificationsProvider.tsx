"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

type Toast = { id: number; message: string; variant?: "info" | "success" | "error" };

type ConfirmOptions = { title?: string; message: string; confirmText?: string; cancelText?: string };

type ConfirmState = ConfirmOptions & { resolve: (v: boolean) => void };

type NotificationsContextValue = {
    toast: (message: string, variant?: Toast["variant"]) => void;
    confirm: (opts: ConfirmOptions) => Promise<boolean>;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

    useEffect(() => {
        if (!confirmState) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                confirmState.resolve(false);
                setConfirmState(null);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [confirmState]);

    const toast = (message: string, variant: Toast["variant"] = "info") => {
        const id = Date.now() + Math.floor(Math.random() * 1000);
        setToasts((t) => [...t, { id, message, variant }]);
        setTimeout(() => {
            setToasts((t) => t.filter((x) => x.id !== id));
        }, 3000);
    };

    const confirm = (opts: ConfirmOptions) => {
        return new Promise<boolean>((resolve) => {
            setConfirmState({ resolve, title: opts.title, message: opts.message, confirmText: opts.confirmText, cancelText: opts.cancelText });
        });
    };

    const value = useMemo(() => ({ toast, confirm }), []);

    return (
        <NotificationsContext.Provider value={value}>
            {children}
            {/* Toast container */}
            <div style={{ position: "fixed", right: 16, top: 16, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
                {toasts.map((t) => (
                    <div key={t.id} style={{ padding: 10, borderRadius: 6, background: t.variant === "error" ? "#4c1f1f" : t.variant === "success" ? "#063f2f" : "#0f172a", color: "#fff", minWidth: 200, boxShadow: "0 4px 12px rgba(0,0,0,0.4)" }}>
                        {t.message}
                    </div>
                ))}
            </div>

            {/* Confirm dialog */}
            {confirmState && (
                <div
                    aria-modal="true"
                    role="dialog"
                    style={{ position: "fixed", inset: 0, zIndex: 10000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)" }}
                    onClick={() => {
                        confirmState.resolve(false);
                        setConfirmState(null);
                    }}
                >
                    <div onClick={(event) => event.stopPropagation()} style={{ background: "#0b0b0b", color: "#fff", padding: 20, borderRadius: 8, width: 480, maxWidth: "90%" }}>
                        {confirmState.title && <h3 style={{ marginTop: 0 }}>{confirmState.title}</h3>}
                        <div style={{ marginTop: 8 }}>{confirmState.message}</div>
                        <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end", gap: 8 }}>
                            <button type="button" onClick={() => { confirmState.resolve(false); setConfirmState(null); }} style={{ background: "transparent", color: "#fff" }}>{confirmState.cancelText || "Cancel"}</button>
                            <button type="button" onClick={() => { confirmState.resolve(true); setConfirmState(null); }} style={{ background: "#2563eb", color: "#fff", padding: "6px 12px", borderRadius: 6 }}>{confirmState.confirmText || "Confirm"}</button>
                        </div>
                    </div>
                </div>
            )}
        </NotificationsContext.Provider>
    );
}

export function useNotifications() {
    const ctx = useContext(NotificationsContext);
    if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
    return ctx;
}

export default NotificationsProvider;

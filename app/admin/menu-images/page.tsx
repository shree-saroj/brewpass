"use client";

import { useNotifications } from "@/components/ui/NotificationsProvider";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type MenuImageRow = {
    id: string;
    name: string;
    fileName: string;
    filePath: string;
    originalName: string | null;
    mimeType: string;
    size: number;
    createdAt: string;
};

export default function AdminMenuImagesPage() {
    const [items, setItems] = useState<MenuImageRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [form, setForm] = useState({ name: "", file: null as File | null });
    const { toast, confirm } = useNotifications();

    const router = useRouter();
    async function load() {
        setLoading(true);
        try {
            const res = await fetch("/api/menu-images");
            if (res.status === 401) {
                router.replace("/admin/login");
                return;
            }
            const data = await res.json();
            if (!data.success) {
                setError(data.error || "Failed to load images");
                return;
            }
            setItems(data.data || []);
        } catch {
            setError("Failed to load images");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return items;
        return items.filter((item) =>
            item.name.toLowerCase().includes(q) ||
            item.originalName?.toLowerCase().includes(q)
        );
    }, [items, search]);

    async function upload(e: React.FormEvent) {
        e.preventDefault();
        if (!form.name.trim() || !form.file) return;
        setSaving(true);
        setError("");
        try {
            const body = new FormData();
            body.set("name", form.name.trim());
            body.set("file", form.file);
            const res = await fetch("/api/menu-images", { method: "POST", body });
            const data = await res.json();
            if (!data.success) {
                setError(data.error || "Upload failed");
                toast(data.error || "Upload failed", "error");
                return;
            }
            setForm({ name: "", file: null });
            // Reset native input if possible
            const fileEl = document.getElementById("file-upload") as HTMLInputElement;
            if (fileEl) fileEl.value = "";
            await load();
            toast("Image uploaded successfully", "success");
        } catch {
            setError("Upload failed");
            toast("Upload failed", "error");
        } finally {
            setSaving(false);
        }
    }

    async function deleteImage(id: string) {
        const ok = await confirm({
            title: "Delete menu image",
            message: "Permanently delete this image from menu assets?",
            confirmText: "Delete",
            cancelText: "Cancel"
        });
        if (!ok) return;
        const res = await fetch(`/api/menu-images/${id}`, { method: "DELETE" });
        const data = await res.json();
        if (!data.success) {
            toast(data.error || "Delete failed", "error");
            return;
        }
        setItems((prev) => prev.filter((item) => item.id !== id));
        toast("Image deleted successfully", "success");
    }

    return (
        <div className="space-y-6">
            {/* Header & Upload Section */}
            <section className="rounded-2xl border border-white/5 bg-[#111009] p-6 space-y-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Menu Image Assets</h1>
                    <p className="text-sm text-white/55 mt-1">Upload and manage product and banner images used in café menus.</p>
                </div>

                <form onSubmit={upload} className="grid gap-3 sm:grid-cols-2 md:grid-cols-[1.5fr_1.5fr_auto] pt-2">
                    <div>
                        <input
                            value={form.name}
                            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                            placeholder="Asset label (e.g., Cold Brew Latte)"
                            className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/50"
                            required
                        />
                    </div>
                    <div>
                        <input
                            id="file-upload"
                            type="file"
                            accept="image/*"
                            onChange={(e) => setForm((p) => ({ ...p, file: e.target.files?.[0] || null }))}
                            className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2 text-xs text-white/60 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-white/15 cursor-pointer outline-none focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/50"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={Boolean(saving || !form.file || !form.name.trim())}
                        suppressHydrationWarning
                        className="rounded-xl bg-[#e8a24b] px-6 py-2.5 text-sm font-semibold text-[#0a0906] transition hover:bg-[#f7dca6] active:scale-[0.98] disabled:opacity-50"
                    >
                        {saving ? "Uploading..." : "Upload Asset"}
                    </button>
                </form>

                <div className="mt-4 md:max-w-xs pt-2">
                    <div className="relative">
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search assets..."
                            className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/50"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 text-xs"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-2.5 text-sm text-red-200">
                        {error}
                    </div>
                )}
            </section>

            {/* Images Grid */}
            <section className="rounded-2xl border border-white/10 bg-[#111009] p-6">
                {loading ? (
                    <div className="py-12 text-center text-sm text-white/45">Loading images…</div>
                ) : filtered.length === 0 ? (
                    <div className="py-12 text-center text-sm text-white/45">No image assets found.</div>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                        {filtered.map((item) => (
                            <div
                                key={item.id}
                                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111009] hover:border-white/10 transition duration-300 flex flex-col h-full"
                            >
                                <div className="aspect-[4/3] bg-[#080707] overflow-hidden relative">
                                    <img
                                        src={item.filePath}
                                        alt={item.name}
                                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                    />
                                </div>
                                <div className="p-4 flex flex-col justify-between flex-1 space-y-3">
                                    <div className="space-y-1">
                                        <div className="font-semibold text-sm text-white truncate" title={item.name}>
                                            {item.name}
                                        </div>
                                        <div className="text-xs text-white/40 truncate font-mono" title={item.originalName || item.fileName}>
                                            {item.originalName || item.fileName}
                                        </div>
                                    </div>

                                    <div className="space-y-2.5 pt-1">
                                        <div className="flex items-center justify-between text-[10px] text-white/35 font-medium tracking-wider uppercase">
                                            <span>{(item.size / 1024).toFixed(1)} KB</span>
                                            <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <button
                                            onClick={() => deleteImage(item.id)}
                                            className="w-full rounded-xl border border-red-500/20 bg-red-500/10 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/20 hover:border-red-500/30 transition active:scale-[0.98]"
                                        >
                                            Delete Asset
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

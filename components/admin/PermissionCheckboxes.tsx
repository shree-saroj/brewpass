"use client";
import React from "react";

const PERMISSIONS = [
    "stats.read",
    "shops.read",
    "shops.manage",
    "shops.delete",
    "customers.read",
    "customers.manage",
    "customers.delete",
    "users.read",
    "users.create",
    "users.manage",
    "users.delete",
    "emojis.read",
    "emojis.manage",
    "waitlist.read",
    "waitlist.manage",
    "menu-images.read",
    "export.read",
];

export default function PermissionCheckboxes({
    value = [],
    onChange,
}: {
    value?: string[];
    onChange: (next: string[]) => void;
}) {
    const has = (p: string) => Array.isArray(value) && value.includes(p);

    function toggle(p: string) {
        const next = has(p) ? value.filter((x) => x !== p) : [...(value || []), p];
        onChange(next);
    }

    return (
        <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
            {PERMISSIONS.map((p) => {
                const checked = has(p);
                return (
                    <label
                        key={p}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border transition cursor-pointer select-none ${checked
                            ? "bg-[#e8a24b]/10 border-[#e8a24b]/30 text-[#f7dca6]"
                            : "bg-[#111009] border-white/10 text-white/70 hover:bg-white/10"
                            }`}
                    >
                        <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggle(p)}
                            className="rounded border-white/20 bg-black/40 text-[#e8a24b] focus:ring-0 focus:ring-offset-0 focus:outline-none transition cursor-pointer"
                        />
                        <span className="text-xs font-mono">{p}</span>
                    </label>
                );
            })}
        </div>
    );
}

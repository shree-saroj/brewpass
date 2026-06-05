"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMugHot } from "@fortawesome/free-solid-svg-icons";

export interface CardHistoryItem {
    id: string;
    createdAt: string;
    redeemed: boolean;
    redeemedAt: string | null;
}

export interface CustomerCardInfo {
    cardId: string;
    cardType: "default" | "program";
    programId?: string;
    programName?: string;
    title: string;
    subtitle: string;
    description: string | null;
    stampGoal: number;
    reward: string;
    stampLogo: string | null;
    shopLogo: string | null;
    themeColor: string | null;
    activeStamps: number;
    totalStamps: number;
    totalRedemptions: number;
    isRewardReady: boolean;
    firstVisit: string | null;
    lastVisit: string | null;
    history: CardHistoryItem[];
}

function rc(hex: string, a: number) {
    const h = hex.replace("#", "");
    const r = parseInt(h.slice(0, 2), 16),
        g = parseInt(h.slice(2, 4), 16),
        b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${a})`;
}

function fmtDate(value: string | null) {
    if (!value) return "—";
    return new Date(value).toLocaleDateString("en-NP", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export default function CustomerCardsAccordion({
    cards,
    openCardId,
    onToggleCard,
}: {
    cards: CustomerCardInfo[];
    openCardId: string | null;
    onToggleCard: (cardId: string) => void;
}) {
    if (cards.length === 0) {
        return (
            <div
                style={{
                    padding: "14px 16px",
                    borderRadius: 16,
                    border: "1px dashed rgba(255,255,255,0.12)",
                    color: "rgba(240,230,210,0.35)",
                    fontSize: 13,
                }}
            >
                No cards found for this shop.
            </div>
        );
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {cards.map((card) => {
                const accent = card.themeColor || "#e8a24b";
                const expanded = openCardId === card.cardId;
                const progress = Math.min(
                    100,
                    Math.round((card.activeStamps / Math.max(1, card.stampGoal)) * 100),
                );
                const remaining = Math.max(0, card.stampGoal - card.activeStamps);

                return (
                    <div
                        key={card.cardId}
                        style={{
                            background: "rgba(255,255,255,0.028)",
                            border: `1px solid ${expanded ? rc(accent, 0.32) : "rgba(255,255,255,0.08)"}`,
                            borderRadius: 18,
                            overflow: "hidden",
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => onToggleCard(card.cardId)}
                            style={{
                                width: "100%",
                                background: expanded ? rc(accent, 0.08) : "transparent",
                                border: "none",
                                padding: "14px 16px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                                textAlign: "left",
                            }}
                        >
                            <div
                                style={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: 14,
                                    flexShrink: 0,
                                    background: `linear-gradient(145deg, ${rc(accent, 0.34)}, ${rc(accent, 0.12)})`,
                                    border: `1px solid ${rc(accent, 0.28)}`,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 22,
                                }}
                            >
                                {card.stampLogo || <FontAwesomeIcon icon={faMugHot} />}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 8,
                                        flexWrap: "wrap",
                                        marginBottom: 3,
                                    }}
                                >
                                    <div
                                        style={{ fontSize: 14, fontWeight: 700, color: "#f0e6d2" }}
                                    >
                                        {card.title}
                                    </div>
                                    <span
                                        style={{
                                            fontSize: 10,
                                            padding: "3px 8px",
                                            borderRadius: 999,
                                            background: rc(accent, 0.12),
                                            color: rc(accent, 0.95),
                                            fontWeight: 700,
                                            textTransform: "uppercase",
                                            letterSpacing: 0.8,
                                        }}
                                    >
                                        {card.cardType === "default" ? "Default" : "Program"}
                                    </span>
                                </div>
                                <div
                                    style={{
                                        fontSize: 12,
                                        color: "rgba(240,230,210,0.38)",
                                        lineHeight: 1.45,
                                    }}
                                >
                                    {card.subtitle}
                                </div>
                            </div>
                            <div style={{ textAlign: "right", flexShrink: 0 }}>
                                <div style={{ fontSize: 16, fontWeight: 800, color: accent }}>
                                    {card.activeStamps}/{card.stampGoal}
                                </div>
                                <div style={{ fontSize: 10, color: "rgba(240,230,210,0.28)" }}>
                                    {expanded ? "-" : "+"}
                                </div>
                            </div>
                        </button>

                        {expanded && (
                            <div style={{ padding: "0 16px 16px", marginTop: 8 }}>
                                {card.description && (
                                    <div
                                        style={{
                                            marginBottom: 12,
                                            padding: "10px 12px",
                                            borderRadius: 12,
                                            background: "rgba(255,255,255,0.03)",
                                            color: "rgba(240,230,210,0.48)",
                                            fontSize: 12,
                                            lineHeight: 1.6,
                                        }}
                                    >
                                        {card.description}
                                    </div>
                                )}

                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "repeat(3, 1fr)",
                                        gap: 8,
                                        marginBottom: 12,
                                    }}
                                >
                                    {[
                                        { label: "Active", value: card.activeStamps },
                                        { label: "Total", value: card.totalStamps },
                                        { label: "Redeemed", value: card.totalRedemptions },
                                    ].map((item) => (
                                        <div
                                            key={item.label}
                                            style={{
                                                background: "rgba(255,255,255,0.03)",
                                                border: "1px solid rgba(255,255,255,0.06)",
                                                borderRadius: 14,
                                                padding: "10px 8px",
                                                textAlign: "center",
                                            }}
                                        >
                                            <div style={{ fontSize: 18, fontWeight: 800, color: "#f0e6d2" }}>
                                                {item.value}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 9,
                                                    color: "rgba(240,230,210,0.28)",
                                                    textTransform: "uppercase",
                                                    letterSpacing: 1,
                                                }}
                                            >
                                                {item.label}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div
                                    style={{
                                        height: 6,
                                        borderRadius: 999,
                                        overflow: "hidden",
                                        background: "rgba(255,255,255,0.05)",
                                        marginBottom: 10,
                                    }}
                                >
                                    <div
                                        style={{
                                            width: `${progress}%`,
                                            height: "100%",
                                            background: `linear-gradient(90deg, ${rc(accent, 0.5)}, ${accent})`,
                                            borderRadius: 999,
                                        }}
                                    />
                                </div>
                                <div
                                    style={{
                                        fontSize: 11,
                                        color: "rgba(240,230,210,0.42)",
                                        marginBottom: 12,
                                    }}
                                >
                                    {remaining === 0
                                        ? `Reward ready for free ${card.reward}`
                                        : `${remaining} more stamp${remaining !== 1 ? "s" : ""} for free ${card.reward}`}
                                </div>

                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "1fr 1fr",
                                        gap: 8,
                                        marginBottom: 12,
                                    }}
                                >
                                    {[
                                        { label: "First visit", value: fmtDate(card.firstVisit) },
                                        { label: "Last visit", value: fmtDate(card.lastVisit) },
                                    ].map((item) => (
                                        <div
                                            key={item.label}
                                            style={{
                                                background: "rgba(255,255,255,0.03)",
                                                border: "1px solid rgba(255,255,255,0.06)",
                                                borderRadius: 14,
                                                padding: "10px 12px",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    fontSize: 9,
                                                    color: "rgba(240,230,210,0.26)",
                                                    textTransform: "uppercase",
                                                    letterSpacing: 1,
                                                }}
                                            >
                                                {item.label}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 12,
                                                    color: "#f0e6d2",
                                                    marginTop: 4,
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {item.value}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div
                                    style={{
                                        background: "rgba(255,255,255,0.03)",
                                        border: "1px solid rgba(255,255,255,0.06)",
                                        borderRadius: 14,
                                        padding: "12px",
                                    }}
                                >
                                    <div
                                        style={{
                                            fontSize: 10,
                                            color: "rgba(240,230,210,0.26)",
                                            textTransform: "uppercase",
                                            letterSpacing: 1,
                                            marginBottom: 10,
                                        }}
                                    >
                                        Stamp history
                                    </div>
                                    {card.history.length === 0 ? (
                                        <div style={{ fontSize: 12, color: "rgba(240,230,210,0.38)" }}>
                                            No stamp activity yet.
                                        </div>
                                    ) : (
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: 8,
                                                maxHeight: 180,
                                                overflowY: "auto",
                                            }}
                                        >
                                            {card.history.map((entry, index) => (
                                                <div
                                                    key={entry.id}
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "space-between",
                                                        gap: 12,
                                                        background: "rgba(0,0,0,0.16)",
                                                        border: "1px solid rgba(255,255,255,0.04)",
                                                        borderRadius: 12,
                                                        padding: "8px 10px",
                                                    }}
                                                >
                                                    <div style={{ minWidth: 0 }}>
                                                        <div
                                                            style={{
                                                                fontSize: 12,
                                                                color: "#f0e6d2",
                                                                fontWeight: 600,
                                                            }}
                                                        >
                                                            {card.cardType === "default"
                                                                ? `Default stamp ${index + 1}`
                                                                : `Program stamp ${index + 1}`}
                                                        </div>
                                                        <div
                                                            style={{
                                                                fontSize: 10,
                                                                color: "rgba(240,230,210,0.3)",
                                                            }}
                                                        >
                                                            {fmtDate(entry.createdAt)}
                                                            {entry.redeemedAt
                                                                ? ` · redeemed ${fmtDate(entry.redeemedAt)}`
                                                                : ""}
                                                        </div>
                                                    </div>
                                                    <div
                                                        style={{
                                                            fontSize: 10,
                                                            fontWeight: 700,
                                                            color: entry.redeemed ? "#4ade80" : accent,
                                                            textTransform: "uppercase",
                                                            letterSpacing: 0.8,
                                                        }}
                                                    >
                                                        {entry.redeemed ? "Redeemed" : "Active"}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

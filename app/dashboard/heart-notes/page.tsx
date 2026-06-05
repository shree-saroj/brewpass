"use client";
import {
  faArrowRotateLeft,
  faCheck,
  faCheckCircle,
  faClipboardList,
  faEdit,
  faHeart,
  faHourglassHalf,
  faRefresh,
  faTimes,
  faTimesCircle,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState, useCallback } from "react";

interface HeartNote {
  id: string;
  authorName: string;
  authorPhone: string;
  noteText: string;
  mood: string;
  color: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  approvedAt: string | null;
  expiresAt: string;
  reportCount: number;
}

const MOOD_EMOJI: Record<string, string> = {
  happy: "😊",
  grateful: "🙏",
  reflective: "💭",
  cozy: "🧸",
  inspired: "✨",
};
const MOOD_LABELS: Record<string, string> = {
  happy: "Happy",
  grateful: "Grateful",
  reflective: "Reflective",
  cozy: "Cozy",
  inspired: "Inspired",
};
const NOTE_COLORS = [
  { value: "#fef9c3", label: "Sunny" },
  { value: "#fce7f3", label: "Rose" },
  { value: "#dbeafe", label: "Sky" },
  { value: "#dcfce7", label: "Mint" },
  { value: "#ffe4e6", label: "Blush" },
  { value: "#f3e8ff", label: "Lavender" },
  { value: "#fed7aa", label: "Peach" },
];

const COLOR_BG: Record<string, string> = {
  "#fef9c3": "bg-yellow-100",
  "#fce7f3": "bg-pink-100",
  "#dbeafe": "bg-blue-100",
  "#dcfce7": "bg-green-100",
  "#ffe4e6": "bg-rose-100",
  "#f3e8ff": "bg-purple-100",
  "#fed7aa": "bg-orange-100",
};

const COLOR_RING: Record<string, string> = {
  "#fef9c3": "ring-yellow-100",
  "#fce7f3": "ring-pink-100",
  "#dbeafe": "ring-blue-100",
  "#dcfce7": "ring-green-100",
  "#ffe4e6": "ring-rose-100",
  "#f3e8ff": "ring-purple-100",
  "#fed7aa": "ring-orange-100",
};

type TabStatus = "pending" | "approved" | "rejected" | "all";

// Static class mappings for tabs to work with Tailwind JIT
const TAB_STYLES: Record<TabStatus, { active: string; inactive: string }> = {
  pending: {
    active: "bg-amber-500 text-white shadow-md",
    inactive: "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50",
  },
  approved: {
    active: "bg-green-500 text-white shadow-md",
    inactive: "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50",
  },
  rejected: {
    active: "bg-red-500 text-white shadow-md",
    inactive: "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50",
  },
  all: {
    active: "bg-gray-500 text-white shadow-md",
    inactive: "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50",
  },
};

function StickyPreview({
  note,
  mini = false,
}: {
  note: HeartNote;
  mini?: boolean;
}) {
  return (
    <div
      className={`rounded-sm relative shadow-md font-['Caveat',_'Segoe_UI',_cursive] -rotate-[1.2deg] shrink-0 ${
        mini ? "w-28 sm:w-32" : "w-40 sm:w-48"
      } ${COLOR_BG[note.color] || "bg-yellow-100"} ${
        mini
          ? "pt-2.5 px-2.5 pb-4 min-h-[70px]"
          : "pt-3.5 px-3.5 pb-5 min-h-[90px]"
      }`}
    >
      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full shadow-sm bg-gradient-to-br from-red-400 to-red-700" />
      <div className={`mb-1 ${mini ? "text-xs sm:text-sm" : "text-base"}`}>
        {MOOD_EMOJI[note.mood] || "☕"}
      </div>
      <div
        className={`text-gray-800 leading-snug break-words ${
          mini ? "text-xs sm:text-sm" : "text-sm sm:text-base"
        }`}
      >
        {note.noteText}
      </div>
      <div className="absolute bottom-1.5 right-1.5 text-[9px] sm:text-[10px] text-black/30 font-sans">
        {MOOD_LABELS[note.mood]}
      </div>
    </div>
  );
}

function EditModal({
  note,
  onClose,
  onSave,
}: {
  note: HeartNote;
  onClose: () => void;
  onSave: (updates: {
    noteText: string;
    mood: string;
    color: string;
  }) => Promise<void>;
}) {
  const [text, setText] = useState(note.noteText);
  const [mood, setMood] = useState(note.mood);
  const [color, setColor] = useState(note.color);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    if (!text.trim() || text.length < 3) {
      setError("Note must be at least 3 characters");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({ noteText: text.trim(), mood, color });
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-200">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800">
            Edit Note
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors flex items-center justify-center"
            aria-label="Close edit modal"
          >
            <FontAwesomeIcon icon={faTimes} className="text-sm sm:text-base" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          className="p-4 sm:p-6 space-y-4 sm:space-y-5"
        >
          <div className="flex justify-center">
            <StickyPreview
              note={{ ...note, noteText: text || note.noteText, mood, color }}
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-600 mb-2">
              Note text{" "}
              <span className="text-gray-400">({text.length}/280)</span>
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={280}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm sm:text-base text-gray-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all resize-none"
              placeholder="Write your note..."
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-600 mb-2">
              Mood
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.entries(MOOD_EMOJI).map(([m, emoji]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`rounded-lg px-3 py-2.5 text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                    mood === m
                      ? "bg-amber-50 border-2 border-amber-500 text-amber-700"
                      : "bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}
                  aria-pressed={mood === m}
                >
                  <span className="text-base sm:text-lg">{emoji}</span>
                  <span className="hidden sm:inline">{MOOD_LABELS[m]}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-600 mb-2">
              Note color
            </label>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {NOTE_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  title={c.label}
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg transition-transform hover:scale-110 ${COLOR_BG[c.value]} ${
                    color === c.value
                      ? "border-3 border-gray-800 ring-2 ring-offset-2 ring-gray-800/20"
                      : "border-2 border-transparent"
                  }`}
                  aria-pressed={color === c.value}
                />
              ))}
            </div>
          </div>

          {error && (
            <div
              className="bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 text-sm text-red-600 flex items-center gap-2"
              role="alert"
            >
              <FontAwesomeIcon icon={faTimes} className="text-red-400" />
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-4 border-t border-gray-200">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg py-2.5 sm:py-3 text-sm sm:text-base font-medium disabled:opacity-50 transition-colors"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg px-5 py-2.5 sm:py-3 text-sm sm:text-base font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function HeartNotesPage() {
  const [notes, setNotes] = useState<HeartNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabStatus>("pending");
  const [actionId, setActionId] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState<HeartNote | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HeartNote | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  const fetchNotes = useCallback(
    async (status: TabStatus = activeTab) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/heart-notes?status=${status}`);
        const d = await res.json();
        if (d.success) setNotes(d.data);
      } finally {
        setLoading(false);
      }
    },
    [activeTab],
  );

  useEffect(() => {
    fetchNotes(activeTab);
  }, [activeTab, fetchNotes]);

  useEffect(() => {
    if (activeTab !== "pending") return;
    const t = setInterval(() => fetchNotes("pending"), 15000);
    return () => clearInterval(t);
  }, [activeTab, fetchNotes]);

  async function handleAction(
    id: string,
    action: "approve" | "reject" | "pending",
  ) {
    setActionId(id + action);
    try {
      const res = await fetch(`/api/heart-notes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const d = await res.json();
      if (d.success) {
        setNotes((prev) =>
          prev.map((n) =>
            n.id === id
              ? {
                  ...n,
                  status:
                    action === "approve"
                      ? "approved"
                      : action === "reject"
                        ? "rejected"
                        : "pending",
                  approvedAt:
                    action === "approve" ? new Date().toISOString() : null,
                }
              : n,
          ),
        );
        if (activeTab !== "all")
          setNotes((prev) => prev.filter((n) => n.id !== id));
        showToast(
          action === "approve"
            ? "✓ Approved"
            : action === "reject"
              ? "Rejected"
              : "Moved to pending",
        );
      } else {
        showToast(d.error || "Action failed");
      }
    } catch {
      showToast("Something went wrong");
    } finally {
      setActionId(null);
    }
  }

  async function handleEdit(
    id: string,
    updates: { noteText: string; mood: string; color: string },
  ) {
    const res = await fetch(`/api/heart-notes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const d = await res.json();
    if (!d.success) throw new Error(d.error || "Save failed");
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n)),
    );
    showToast("✓ Note updated");
  }

  async function handleDelete(note: HeartNote) {
    setDeleting(true);
    try {
      const res = await fetch(`/api/heart-notes/${note.id}`, {
        method: "DELETE",
      });
      const d = await res.json();
      if (d.success) {
        setNotes((prev) => prev.filter((n) => n.id !== note.id));
        setDeleteTarget(null);
        showToast("🗑 Note deleted");
      } else {
        showToast(d.error || "Delete failed");
      }
    } catch {
      showToast("Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  function isExpired(note: HeartNote) {
    try {
      return new Date(note.expiresAt) < new Date();
    } catch {
      return false;
    }
  }

  // Filter notes based on active tab
  const tabNotes =
    activeTab === "all" ? notes : notes.filter((n) => n.status === activeTab);

  return (
    <>
      {toast && (
        <div
          className={`fixed top-4 right-4 z-[9999] text-white rounded-lg px-4 py-3 text-sm font-medium shadow-lg animate-in slide-in-from-top-2 ${
            toast.startsWith("🗑") || toast.startsWith("Rejected")
              ? "bg-red-600"
              : "bg-green-600"
          }`}
          role="alert"
        >
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 flex items-center gap-2">
              <FontAwesomeIcon
                icon={faHeart}
                className="text-amber-500 text-xl sm:text-2xl"
              />
              Heart Notes
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Anonymous notes · moderate & approve
              {activeTab === "pending" && " · auto-refreshes"}
            </p>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-6 text-sm text-gray-700 flex items-start gap-2">
        <FontAwesomeIcon
          icon={faHeart}
          className="text-amber-500 mt-0.5 shrink-0"
        />
        <span>
          Notes are anonymous. Approved ones appear on your public memory wall.
        </span>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        {/* Mobile: Grid layout | Desktop: Flex row */}
        <div className="grid grid-cols-2 md:flex md:flex-wrap gap-2 md:gap-1 lg:gap-2">
          {(
            [
              {
                id: "pending" as const,
                label: "Pending",
                icon: faHourglassHalf,
              },
              {
                id: "approved" as const,
                label: "Approved",
                icon: faCheckCircle,
              },
              {
                id: "rejected" as const,
                label: "Rejected",
                icon: faTimesCircle,
              },
              {
                id: "all" as const,
                label: "All Notes",
                icon: faClipboardList,
              },
            ] as const
          ).map((tab) => {
            const styles = TAB_STYLES[tab.id];
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 md:px-4 md:py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${activeTab === tab.id ? styles.active : styles.inactive} ${activeTab === tab.id ? "md:shadow-md" : ""}`}
                aria-current={activeTab === tab.id ? "page" : undefined}
              >
                <FontAwesomeIcon
                  icon={tab.icon}
                  className="text-sm flex-shrink-0"
                />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="inline sm:hidden">
                  {tab.label.split(" ")[0]}
                </span>
              </button>
            );
          })}

          {/* Refresh button - full width on mobile, inline on desktop */}
          <button
            onClick={() => fetchNotes(activeTab)}
            title="Refresh"
            aria-label="Refresh notes"
            className="col-span-2 md:col-span-1 md:ml-auto w-full md:w-10 h-10 rounded-full md:rounded-full bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 md:gap-0 text-sm font-medium md:text-base md:flex md:items-center md:justify-center"
          >
            <FontAwesomeIcon icon={faRefresh} className="text-sm" />
            <span className="md:hidden">Refresh</span>
          </button>
        </div>
      </div>
      {/* Content */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-amber-500"></div>
          <p className="text-gray-500 mt-4">Loading notes...</p>
        </div>
      ) : tabNotes.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-xl py-16 px-6 text-center">
          <div className="text-4xl mb-4">
            <FontAwesomeIcon icon={faHeart} className="text-gray-300" />
          </div>
          <p className="text-gray-600 font-medium mb-1">
            No {activeTab === "all" ? "" : activeTab} notes
          </p>
          <p className="text-gray-400 text-sm">
            {activeTab === "pending"
              ? "Visitor notes appear here for review"
              : "Nothing here yet"}
          </p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {tabNotes.map((n) => (
            <div
              key={n.id}
              className={`bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow ${
                isExpired(n) ? "opacity-60" : ""
              }`}
            >
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Sticky preview */}
                <div className="flex justify-center sm:justify-start">
                  <StickyPreview note={n} mini />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 space-y-3">
                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        n.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : n.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {n.status}
                    </span>
                    <span className="text-lg">{MOOD_EMOJI[n.mood]}</span>
                    <span className="text-xs text-gray-500">
                      {MOOD_LABELS[n.mood]}
                    </span>
                    {isExpired(n) && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                        Expired
                      </span>
                    )}
                    {n.reportCount > 0 && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        ⚠ {n.reportCount} report
                        {n.reportCount !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  {/* Note text */}
                  <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                    <p className="text-gray-800 text-sm sm:text-base leading-relaxed">
                      &ldquo;{n.noteText}&rdquo;
                    </p>
                  </div>

                  {/* Meta info */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <span className="font-medium text-gray-700">
                        {n.authorName}
                      </span>
                      <span className="hidden sm:inline">•</span>
                      <span className="hidden sm:inline">{n.authorPhone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>
                        {new Date(n.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span>•</span>
                      <span>
                        Expires{" "}
                        {new Date(n.expiresAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2">
                    {n.status !== "approved" && (
                      <button
                        onClick={() => handleAction(n.id, "approve")}
                        disabled={!!actionId}
                        className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs sm:text-sm font-medium disabled:opacity-50 transition-colors"
                      >
                        <FontAwesomeIcon icon={faCheck} className="text-xs" />
                        <span className="hidden sm:inline">Approve</span>
                      </button>
                    )}
                    {n.status !== "rejected" && (
                      <button
                        onClick={() => handleAction(n.id, "reject")}
                        disabled={!!actionId}
                        className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-red-600 rounded-lg text-xs sm:text-sm font-medium disabled:opacity-50 transition-colors"
                      >
                        <FontAwesomeIcon icon={faTimes} className="text-xs" />
                        <span className="hidden sm:inline">Reject</span>
                      </button>
                    )}
                    {n.status !== "pending" && (
                      <button
                        onClick={() => handleAction(n.id, "pending")}
                        disabled={!!actionId}
                        title="Move to pending"
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-600 rounded-lg text-xs font-medium disabled:opacity-50 transition-colors"
                      >
                        <FontAwesomeIcon
                          icon={faArrowRotateLeft}
                          className="text-xs"
                        />
                        <span className="hidden sm:inline">Undo</span>
                      </button>
                    )}
                    <button
                      onClick={() => setEditingNote(n)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-600 rounded-lg text-xs sm:text-sm font-medium transition-colors"
                      title="Edit note"
                      aria-label={`Edit note by ${n.authorName}`}
                    >
                      <FontAwesomeIcon icon={faEdit} className="text-xs" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                    <button
                      onClick={() => setDeleteTarget(n)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-50 border border-red-200 hover:bg-red-100 text-red-600 rounded-lg text-xs sm:text-sm font-medium transition-colors"
                      title="Delete note"
                      aria-label={`Delete note by ${n.authorName}`}
                    >
                      <FontAwesomeIcon icon={faTrash} className="text-xs" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit modal */}
      {editingNote && (
        <EditModal
          note={editingNote}
          onClose={() => setEditingNote(null)}
          onSave={(updates) => handleEdit(editingNote.id, updates)}
        />
      )}

      {/* Delete confirm modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div
            className="bg-white rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-2xl"
            role="dialog"
            aria-modal="true"
          >
            <div className="text-center">
              <div className="text-4xl mb-3">⚠️</div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">
                Delete this note?
              </h2>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-lg sm:text-xl text-gray-800 leading-snug">
                &ldquo;{deleteTarget.noteText}&rdquo;
              </p>
              <p className="text-xs sm:text-sm text-gray-500 mt-2">
                By {deleteTarget.authorName} • {MOOD_LABELS[deleteTarget.mood]}
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-6">
              This note and all its reports will be permanently deleted.
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 sm:py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm sm:text-base font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteTarget)}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 sm:py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm sm:text-base font-medium disabled:opacity-50 transition-colors"
              >
                {deleting ? "Deleting…" : "Delete note"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

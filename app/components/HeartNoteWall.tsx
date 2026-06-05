'use client'
// app/components/HeartNoteWall.tsx
// Physical sticky-note memory wall for café visitors.
// Anonymous, location-gated, shop-admin approved.

import { useState, useEffect, useCallback } from 'react'
import { isWithinRadius } from '@/lib/geo'

interface HeartNote {
  id: string
  noteText: string
  mood: string
  color: string
  approvedAt: string
  expiresAt: string
}

interface Props {
  shopId: string
  userCoords: { lat: number; lng: number } | null
  theme: string
  shopName: string
  locationSet?: boolean
  shopLatitude?: number | null
  shopLongitude?: number | null
  shopRadius?: number | null
  onRequestLocation?: () => Promise<{ lat: number; lng: number; accuracy: number }>
  // Customer identity (for posting)
  customerPhone?: string
  customerName?: string;
  initialView?: 'wall' | 'write';
}

function rc(hex: string, a: number) {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${a})`
}

// Sticky note tilt angles per position
const TILTS = [-2.1, 1.4, -1.2, 2.3, -0.8, 1.8, -2.5, 0.6, -1.9, 2.1]
const MOOD_EMOJI: Record<string, string> = {
  happy: '😊', grateful: '🙏', reflective: '💭', cozy: '🧸', inspired: '✨',
}
const MOOD_LABELS: Record<string, string> = {
  happy: 'Happy', grateful: 'Grateful', reflective: 'Reflective', cozy: 'Cozy', inspired: 'Inspired',
}
const NOTE_COLORS = [
  { value: '#fef9c3', label: 'Sunny' },
  { value: '#fce7f3', label: 'Rose' },
  { value: '#dbeafe', label: 'Sky' },
  { value: '#dcfce7', label: 'Mint' },
  { value: '#ffe4e6', label: 'Blush' },
  { value: '#f3e8ff', label: 'Lavender' },
  { value: '#fed7aa', label: 'Peach' },
]

function StickyNoteCard({ note, index }: { note: HeartNote; index: number }) {
  const tilt = TILTS[index % TILTS.length]
  const shadowColor = `rgba(0,0,0,0.18)`

  return (
    <div
      style={{
        transform: `rotate(${tilt}deg)`,
        transformOrigin: 'center top',
        background: note.color,
        borderRadius: 3,
        padding: '18px 16px 22px',
        minHeight: 120,
        position: 'relative',
        boxShadow: `2px 4px 12px ${shadowColor}, 0 1px 3px rgba(0,0,0,0.12)`,
        cursor: 'default',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        fontFamily: "'Caveat', 'Segoe UI', cursive, sans-serif",
        breakInside: 'avoid',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.transform = `rotate(${tilt * 0.4}deg) translateY(-4px)`
        ;(e.currentTarget as HTMLDivElement).style.boxShadow = `4px 8px 20px rgba(0,0,0,0.22), 0 1px 3px rgba(0,0,0,0.12)`
        ;(e.currentTarget as HTMLDivElement).style.zIndex = '10'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.transform = `rotate(${tilt}deg)`
        ;(e.currentTarget as HTMLDivElement).style.boxShadow = `2px 4px 12px ${shadowColor}, 0 1px 3px rgba(0,0,0,0.12)`
        ;(e.currentTarget as HTMLDivElement).style.zIndex = '1'
      }}
    >
      {/* Pin dot */}
      <div style={{ position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)', width: 12, height: 12, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #ff6b6b, #c0392b)', boxShadow: '0 1px 3px rgba(0,0,0,0.35), inset 0 0 3px rgba(255,255,255,0.2)', zIndex: 2 }} />

      {/* Fold corner */}
      <div style={{ position: 'absolute', bottom: 0, right: 0, width: 0, height: 0, borderStyle: 'solid', borderWidth: '0 0 18px 18px', borderColor: `transparent transparent rgba(0,0,0,0.08) transparent` }} />

      {/* Mood */}
      <div style={{ fontSize: 18, marginBottom: 8, lineHeight: 1 }}>
        {MOOD_EMOJI[note.mood] || '☕'}
      </div>

      {/* Note text */}
      <div style={{ fontSize: 17, lineHeight: 1.5, color: '#1a1208', wordBreak: 'break-word', fontWeight: 400 }}>
        {note.noteText}
      </div>

      {/* Footer */}
      <div style={{ position: 'absolute', bottom: 10, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'rgba(26,18,8,0.4)', fontFamily: 'system-ui, sans-serif' }}>
          {MOOD_LABELS[note.mood]}
        </span>
        <span style={{ fontSize: 10, color: 'rgba(26,18,8,0.3)', fontFamily: 'system-ui, sans-serif' }}>
          {new Date(note.approvedAt).toLocaleDateString('en-NP', { day: 'numeric', month: 'short' })}
        </span>
      </div>
    </div>
  )
}

type View = 'wall' | 'write'
type GeoBlock = 'none' | 'needs_location' | 'outside_radius'

export default function HeartNoteWall({
  shopId, userCoords, theme, shopName,
  locationSet = false, shopLatitude, shopLongitude, shopRadius,
  onRequestLocation, customerPhone, customerName, initialView = 'wall',
}: Props) {
  const [notes, setNotes] = useState<HeartNote[]>([])
  const [loading, setLoading] = useState(false)
  const [geoBlock, setGeoBlock] = useState<GeoBlock>('none')
  const [view, setView] = useState<View>(initialView)
  const [open, setOpen] = useState(false)
  const [requestingLoc, setRequestingLoc] = useState(false)

  // Write form
  const [noteText, setNoteText] = useState('')
  const [mood, setMood] = useState('happy')
  const [noteColor, setNoteColor] = useState('#fef9c3')
  const [submitting, setSubmitting] = useState(false)
  const [submitMsg, setSubmitMsg] = useState('')

  const loadNotes = useCallback(async () => {
    setLoading(true)
    setGeoBlock('none')
    try {
      const url = `/api/public/heart-notes?shopId=${shopId}`
      const res = await fetch(url)
      const d = await res.json()
      if (d.success) {
        setNotes(d.data)
      }
    } catch { /* silently fail */ }
    finally { setLoading(false) }
  }, [shopId])

  useEffect(() => {
    if (open) loadNotes()
  }, [open, loadNotes])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!noteText.trim()) return
    
    // Geo-block check: only allow sending notes when within radius
    if (locationSet) {
      if (!userCoords) {
        setSubmitMsg('📍 Location required to leave a Heart Note. Please share your location.')
        return
      }
      
      // Check if user is within the geofence radius
      if (shopLatitude != null && shopLongitude != null) {
        const radius = shopRadius || 150 // Default to 150 meters if not set
        const withinRadius = isWithinRadius(
          userCoords.lat,
          userCoords.lng,
          shopLatitude,
          shopLongitude,
          radius
        )
        
        if (!withinRadius) {
          setSubmitMsg(`📍 You must be within ${radius}m of the café to leave a Heart Note.`)
          return
        }
      }
    }
    
    setSubmitting(true); setSubmitMsg('')
    try {
      const res = await fetch('/api/public/heart-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId,
          phone: customerPhone,
          authorName: customerName || 'Anonymous',
          noteText: noteText.trim(),
          mood,
          color: noteColor,
          latitude: userCoords?.lat,
          longitude: userCoords?.lng,
        }),
      })
      const d = await res.json()
      if (d.success) {
        setSubmitMsg('✓ Your note is pending café approval. It will appear on the wall soon!')
        setTimeout(() => {
          setView('wall'); setSubmitMsg(''); setNoteText(''); setMood('happy'); setNoteColor('#fef9c3')
          loadNotes()
        }, 2800)
      } else {
        setSubmitMsg(d.error || 'Could not submit note.')
      }
    } catch { setSubmitMsg('Something went wrong.') }
    finally { setSubmitting(false) }
  }

  const inp: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.045)',
    border: '1px solid rgba(255,255,255,0.09)',
    borderRadius: 12,
    padding: '13px 16px',
    color: '#f0e6d2',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  }

  // ── Collapsed trigger ────────────────────────────────────────────────────
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          width: '100%',
          background: 'rgba(255,255,255,0.025)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 16,
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          cursor: 'pointer',
          fontFamily: 'inherit',
          textAlign: 'left',
        }}
      >
        <div style={{ fontSize: 22, flexShrink: 0 }}>💛</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#f0e6d2' }}>Heart Notes</div>
          <div style={{ fontSize: 11, color: 'rgba(240,230,210,0.35)', marginTop: 1 }}>
            Anonymous memories left by {shopName} visitors
          </div>
        </div>
        {notes.length === 0 && !open && (
          <div style={{ fontSize: 11, color: rc(theme, 0.6) }}>Open →</div>
        )}
      </button>
    )
  }

  // ── Expanded wall ────────────────────────────────────────────────────────
  return (
    <>
      {/* Load Caveat handwriting font for sticky notes */}
      <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;600&display=swap" rel="stylesheet" />

      <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.075)', borderRadius: 20, overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {view === 'write' && (
              <button onClick={() => { setView('wall'); setSubmitMsg('') }} style={{ background: 'none', border: 'none', color: 'rgba(240,230,210,0.4)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>← Back</button>
            )}
            <div style={{ fontSize: 14, fontWeight: 600, color: '#f0e6d2' }}>
              {view === 'write' ? '✍️ Leave a Heart Note' : '💛 Heart Notes Wall'}
            </div>
            {view === 'wall' && notes.length > 0 && (
              <div style={{ fontSize: 11, color: 'rgba(240,230,210,0.3)', background: 'rgba(255,255,255,0.04)', borderRadius: 20, padding: '2px 8px' }}>
                {notes.length} note{notes.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
          <button onClick={() => { setOpen(false); setView('wall') }} style={{ background: 'none', border: 'none', color: 'rgba(240,230,210,0.3)', fontSize: 20, cursor: 'pointer', fontFamily: 'inherit' }}>×</button>
        </div>

        <div style={{ padding: '16px 18px' }}>

          {/* WALL VIEW ───────────────────────────────────────────────────── */}
          {view === 'wall' && (
            <>
              {loading && (
                <div style={{ textAlign: 'center', padding: '24px', color: 'rgba(240,230,210,0.3)', fontSize: 13 }}>Loading notes…</div>
              )}

              {!loading && notes.length === 0 && (
                <div style={{ textAlign: 'center', padding: '28px 0' }}>
                  <div style={{ fontSize: 36, marginBottom: 10, opacity: 0.3 }}>📌</div>
                  <div style={{ fontSize: 13, color: 'rgba(240,230,210,0.3)' }}>No notes yet — be the first to leave one!</div>
                </div>
              )}

              {/* THE WALL — masonry-style sticky notes */}
              {notes.length > 0 && (
                <div style={{
                  columnCount: notes.length === 1 ? 1 : 2,
                  columnGap: 12,
                  marginBottom: 14,
                }}>
                  {notes.map((note, i) => (
                    <div key={note.id} style={{ marginBottom: 12, position: 'relative', zIndex: 1 }}>
                      <StickyNoteCard note={note} index={i} />
                    </div>
                  ))}
                </div>
              )}

              {/* Write note button */}
              <button
                onClick={() => setView('write')}
                style={{
                  width: '100%',
                  background: rc(theme, 0.08),
                  border: `1px solid ${rc(theme, 0.2)}`,
                  borderRadius: 12,
                  padding: '12px',
                  fontSize: 13,
                  color: rc(theme, 0.9),
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  marginTop: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <span>✍️</span> Leave your Heart Note
              </button>

              {/* Context about anonymity */}
              <div style={{ fontSize: 11, color: 'rgba(240,230,210,0.18)', textAlign: 'center', marginTop: 10, lineHeight: 1.6 }}>
                Notes are anonymous · reviewed by café owner · expire in 30 days
              </div>
            </>
          )}

          {/* WRITE VIEW ───────────────────────────────────────────────────── */}
          {view === 'write' && (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Live preview */}
              <div style={{ marginBottom: 4 }}>
                <div style={{ fontSize: 10, color: 'rgba(240,230,210,0.3)', fontWeight: 700, letterSpacing: 1.3, marginBottom: 10 }}>PREVIEW</div>
                <div style={{
                  background: noteColor,
                  borderRadius: 3,
                  padding: '16px 14px 20px',
                  minHeight: 100,
                  position: 'relative',
                  boxShadow: '2px 4px 12px rgba(0,0,0,0.2)',
                  fontFamily: "'Caveat', cursive",
                  transform: 'rotate(-1deg)',
                }}>
                  <div style={{ position: 'absolute', top: -5, left: '50%', transform: 'translateX(-50%)', width: 10, height: 10, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #ff6b6b, #c0392b)', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
                  <div style={{ fontSize: 18, marginBottom: 6 }}>{MOOD_EMOJI[mood]}</div>
                  <div style={{ fontSize: 16, color: '#1a1208', lineHeight: 1.5, minHeight: 40 }}>{noteText || 'Your note will appear here…'}</div>
                </div>
              </div>

              {/* Note text */}
              <div>
                <label style={{ display: 'block', fontSize: 10, color: 'rgba(240,230,210,0.35)', marginBottom: 8, fontWeight: 700, letterSpacing: 1.3 }}>YOUR NOTE</label>
                <textarea
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  placeholder="A memory, a thought, a thank you…"
                  required
                  maxLength={280}
                  style={{ ...inp, minHeight: 80, resize: 'none' } as React.CSSProperties}
                />
                <div style={{ fontSize: 11, color: 'rgba(240,230,210,0.2)', textAlign: 'right', marginTop: 4 }}>{noteText.length}/280</div>
              </div>

              {/* Mood picker */}
              <div>
                <label style={{ display: 'block', fontSize: 10, color: 'rgba(240,230,210,0.35)', marginBottom: 10, fontWeight: 700, letterSpacing: 1.3 }}>MOOD</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {Object.entries(MOOD_EMOJI).map(([m, emoji]) => (
                    <button key={m} type="button" onClick={() => setMood(m)} style={{ background: mood === m ? rc(theme, 0.15) : 'rgba(255,255,255,0.03)', border: `1px solid ${mood === m ? rc(theme, 0.4) : 'rgba(255,255,255,0.08)'}`, borderRadius: 20, padding: '6px 12px', fontSize: 12, color: mood === m ? rc(theme, 0.9) : 'rgba(240,230,210,0.4)', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.15s' }}>
                      <span style={{ fontSize: 15 }}>{emoji}</span>{MOOD_LABELS[m]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color picker */}
              <div>
                <label style={{ display: 'block', fontSize: 10, color: 'rgba(240,230,210,0.35)', marginBottom: 10, fontWeight: 700, letterSpacing: 1.3 }}>NOTE COLOUR</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {NOTE_COLORS.map(c => (
                    <button key={c.value} type="button" onClick={() => setNoteColor(c.value)} title={c.label} style={{ width: 32, height: 32, borderRadius: 6, background: c.value, border: `2.5px solid ${noteColor === c.value ? '#fff' : 'transparent'}`, cursor: 'pointer', boxShadow: noteColor === c.value ? '0 0 0 1px rgba(255,255,255,0.4)' : 'none', transition: 'all 0.15s' }} />
                  ))}
                </div>
              </div>

              {/* Location warning and share button */}
              {locationSet && !userCoords && (
                <div style={{ fontSize: 12, color: '#93c5fd', background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ marginBottom: 8, fontWeight: 500 }}>📍 Location required to post</div>
                  <div style={{ fontSize: 11, color: 'rgba(147,197,253,0.7)', marginBottom: 10 }}>
                    This café requires you to be physically present to leave a Heart Note.
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!onRequestLocation) return
                      setRequestingLoc(true)
                      setSubmitMsg('')
                      try {
                        await onRequestLocation()
                        setSubmitMsg('✅ Location shared successfully! You can now submit your note.')
                      } catch (err) {
                        setSubmitMsg('❌ Unable to get location. Please enable location services and try again.')
                      } finally {
                        setRequestingLoc(false)
                      }
                    }}
                    disabled={requestingLoc}
                    style={{
                      width: '100%',
                      background: 'rgba(59,130,246,0.15)',
                      border: '1px solid rgba(59,130,246,0.3)',
                      borderRadius: 8,
                      padding: '8px 12px',
                      fontSize: 12,
                      color: '#93c5fd',
                      cursor: requestingLoc ? 'not-allowed' : 'pointer',
                      fontFamily: 'inherit',
                      fontWeight: 600,
                      opacity: requestingLoc ? 0.6 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    {requestingLoc ? (
                      <>
                        <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>🔄</span>
                        Getting location…
                      </>
                    ) : (
                      <>
                        <span>📍</span> Share my location
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* No auth warning */}
              {!customerPhone && (
                <div style={{ fontSize: 12, color: '#fca5a5', background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 10, padding: '10px 14px' }}>
                  Sign in to your BrewPass wallet to leave a Heart Note.
                </div>
              )}

              {submitMsg && (
                <div style={{ background: submitMsg.startsWith('✓') ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${submitMsg.startsWith('✓') ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`, borderRadius: 10, padding: '10px 14px', fontSize: 13, color: submitMsg.startsWith('✓') ? '#4ade80' : '#fca5a5' }}>
                  {submitMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !noteText.trim() || !customerPhone || (locationSet && !userCoords)}
                style={{
                  background: `linear-gradient(145deg, ${theme}, ${rc(theme, 0.82)})`,
                  color: '#0a0700',
                  border: 'none',
                  borderRadius: 12,
                  padding: '14px',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: (submitting || !noteText.trim() || !customerPhone) ? 'not-allowed' : 'pointer',
                  opacity: (submitting || !noteText.trim() || !customerPhone || (locationSet && !userCoords)) ? 0.55 : 1,
                  fontFamily: 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                {submitting ? 'Submitting…' : '📌 Submit for café review'}
              </button>

              <div style={{ fontSize: 11, color: 'rgba(240,230,210,0.18)', textAlign: 'center', lineHeight: 1.7 }}>
                Your name is never shown · Only the café owner sees who posted · Notes expire in 30 days
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  )
}
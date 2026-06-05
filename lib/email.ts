// lib/email.ts
import { Resend } from 'resend'

const FROM = process.env.EMAIL_FROM || 'BrewPass <noreply@brewpass.com>'

// Lazy init — constructs Resend only when actually sending.
// A missing RESEND_API_KEY will NOT crash the server at startup.
function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY
  if (!key) return null
  return new Resend(key)
}

// ── Welcome email ────────────────────────────────────────────────────────────
export async function sendWelcomeEmail({
  name,
  email,
}: {
  name: string
  email: string
}) {
  const resend = getResend()
  if (!resend) {
    console.log(`[EMAIL] sendWelcomeEmail skipped (no RESEND_API_KEY) for: ${email}`)
    return
  }
  try {
    await resend.emails.send({
      from: FROM,
      to: email,
      subject: `Welcome to BrewPass, ${name}! ☕`,
      html: `
        <div style="font-family:Georgia,serif;max-width:520px;margin:0 auto;color:#1a1208">
          <div style="background:#0e0a06;padding:32px;text-align:center;border-radius:12px 12px 0 0">
            <h1 style="color:#e8a24b;margin:0;font-size:28px">Brew<span style="color:#f5ede0">Pass</span></h1>
          </div>
          <div style="background:#fff8f0;padding:32px;border-radius:0 0 12px 12px;border:1px solid #e0dbd2;border-top:none">
            <h2 style="margin-top:0">Welcome, ${name}! 🎉</h2>
            <p style="color:#555;line-height:1.7">Your BrewPass shop account is ready. Get started in 5 minutes:</p>
            <ol style="color:#555;line-height:2">
              <li>Go to <strong>Dashboard → Settings</strong></li>
              <li>Generate your <strong>QR code</strong></li>
              <li>Print it and place it on your counter</li>
              <li>Customers scan and start earning stamps!</li>
            </ol>
            <div style="text-align:center;margin-top:28px">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard"
                 style="background:#e8a24b;color:#0e0a06;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;font-size:15px">
                Go to Dashboard →
              </a>
            </div>
            <p style="color:#aaa;font-size:12px;margin-top:28px;text-align:center">
              BrewPass · Digital Loyalty for Nepal's Coffee Shops 🇳🇵
            </p>
          </div>
        </div>
      `,
    })
  } catch (e) {
    // Never throw — email failure must not break registration
    console.error('[EMAIL] sendWelcomeEmail failed:', e)
  }
}

// ── Password reset email ─────────────────────────────────────────────────────
export async function sendResetEmail(email: string, resetLink: string) {
  const resend = getResend()
  if (!resend) {
    // Dev convenience: log the link so you can still test password resets
    console.log(`[EMAIL] sendResetEmail skipped (no RESEND_API_KEY)\nReset link → ${resetLink}`)
    return
  }
  try {
    await resend.emails.send({
      from: FROM,
      to: email,
      subject: 'Reset your BrewPass password',
      html: `
        <div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;color:#1a1208">
          <div style="background:#0e0a06;padding:32px;text-align:center;border-radius:12px 12px 0 0">
            <h1 style="color:#e8a24b;margin:0;font-size:28px">Brew<span style="color:#f5ede0">Pass</span></h1>
          </div>
          <div style="background:#fff8f0;padding:32px;border-radius:0 0 12px 12px;border:1px solid #e0dbd2;border-top:none">
            <h2 style="margin-top:0">Password Reset</h2>
            <p style="color:#555;line-height:1.7">
              Click below to reset your password. This link expires in <strong>15 minutes</strong>.
            </p>
            <div style="text-align:center;margin:28px 0">
              <a href="${resetLink}"
                 style="background:#e8a24b;color:#0e0a06;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;font-size:15px">
                Reset Password
              </a>
            </div>
            <p style="color:#888;font-size:13px">
              Or copy this link:<br/>
              <span style="color:#555;word-break:break-all">${resetLink}</span>
            </p>
            <p style="color:#aaa;font-size:12px;margin-top:20px">
              If you didn't request this, you can safely ignore this email.
            </p>
            <p style="color:#aaa;font-size:12px;text-align:center;margin-top:24px">
              BrewPass · Digital Loyalty for Nepal's Coffee Shops 🇳🇵
            </p>
          </div>
        </div>
      `,
    })
  } catch (e) {
    console.error('[EMAIL] sendResetEmail failed:', e)
  }
}
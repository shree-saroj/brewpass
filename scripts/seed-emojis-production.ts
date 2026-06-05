/**
 * Production script: Seed all emojis into the Emoji table.
 *
 * Usage:
 *   DATABASE_URL="postgresql://user:pass@host:5432/dbname" npx tsx scripts/seed-emojis-production.ts
 *
 * Or if DATABASE_URL is already set in your environment:
 *   npx tsx scripts/seed-emojis-production.ts
 *
 * This script is idempotent — safe to run multiple times.
 * It uses upsert so existing emojis are left untouched.
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const ALL_EMOJIS = [
  // ── Beverages ──
  "☕", "🍵", "🧋", "🥤", "🍺", "🍻", "🧃", "🥛", "🍷", "🥂",
  "🍸", "🍹", "🧉", "🫖", "🍶", "🫗", "🧊", "🥃",
  // ── Bread & Breakfast ──
  "🥐", "🥖", "🥨", "🧀", "🥚", "🍳", "🧇", "🥞", "🧈", "🥓",
  // ── Meals & Mains ──
  "🥗", "🥙", "🌮", "🌯", "🥪", "🍔", "🍕", "🍜", "🍝", "🍲",
  "🥘", "🫕", "🍱", "🥣", "🍣", "🍤", "🍖", "🍗", "🥩", "🌭",
  "🥟", "🫔", "🧆", "🥫", "🍚", "🍛", "🥢", "🍟", "🍿", "🫓",
  // ── Desserts & Sweets ──
  "🍰", "🎂", "🧁", "🍮", "🍭", "🍬", "🍫", "🍩", "🍪", "🍦",
  "🍧", "🍨", "🍡",
  // ── Nature & Vibes ──
  "💨", "🌿", "🎋", "🫧", "🌸", "🍀", "🦋", "🌈",
  // ── Stars & Effects ──
  "💫", "⭐", "🔥", "🌶", "⚡", "✨", "🌟", "💥",
  // ── Celebrations & Objects ──
  "🎁", "🎉", "🎊", "🎯", "💎", "🏆", "🥇", "🎪", "🎨", "🎭", "🎵",
  // ── Hearts & Misc ──
  "❤️", "🫙", "🧂",
]

async function main() {
  console.log('🚀 Seeding emojis into production database...\n')

  const unique = [...new Set(ALL_EMOJIS)]
  let added = 0
  let skipped = 0

  for (const char of unique) {
    try {
      await prisma.emoji.upsert({
        where: { character: char },
        update: {},
        create: {
          character: char,
          name: char,
          category: 'General',
        },
      })
      added++
      process.stdout.write(`\r  Progress: ${added + skipped}/${unique.length}`)
    } catch (e: any) {
      skipped++
      console.error(`\n  ⚠ Skipped ${char}: ${e.message}`)
    }
  }

  console.log(`\n\n✅ Done! ${added} emojis added/verified, ${skipped} skipped.`)
}

main()
  .catch((e) => {
    console.error('❌ Failed:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())

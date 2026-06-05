'use client'

export interface WalletEntry {
  shopId: string
  shopName: string
  shopLogo: string | null
  stampLogo: string | null
  themeColor: string
  address: string | null
  activeStamps: number
  stampGoal: number
  reward: string
  lastVisit: string
  phone: string
}

export const WALLET_STORAGE_KEY = 'brewpass_wallet_v1'

export function loadWallet(): WalletEntry[] {
  if (typeof window === 'undefined') return []

  try {
    return JSON.parse(localStorage.getItem(WALLET_STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveWallet(entries: WalletEntry[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(entries))
}

export function updateWalletEntry(entry: Omit<WalletEntry, 'lastVisit'>) {
  const wallet = loadWallet()
  const idx = wallet.findIndex(e => e.shopId === entry.shopId && e.phone === entry.phone)
  const updated = { ...entry, lastVisit: new Date().toISOString() }

  if (idx >= 0) wallet[idx] = updated
  else wallet.unshift(updated)

  saveWallet(wallet.slice(0, 20))
}

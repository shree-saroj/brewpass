// lib/customer-auth.ts
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

const SECRET = process.env.JWT_SECRET || 'brewpass-dev-secret'

export interface CustomerSession {
  customerId: string
  phone: string
}

export function verifyCustomerToken(token: string): CustomerSession | null {
  try {
    return jwt.verify(token, SECRET) as CustomerSession
  } catch {
    return null
  }
}

export async function getCustomerSession(): Promise<CustomerSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('bp_customer_token')?.value
  if (!token) return null
  return verifyCustomerToken(token)
}
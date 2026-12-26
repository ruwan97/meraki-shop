import type { Product } from './productService'

export interface CartLine { product: Product; qty: number }
export interface Customer { name: string; phone: string; address: string }

export const rupees = (n: number) => `Rs. ${n.toLocaleString('en-LK')}`

export const cartTotal = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)

// wa.me needs the country code and digits only: 077 123 4567 -> 94771234567
export function toWhatsAppNumber(input: string): string {
  const digits = input.replace(/\D/g, '')
  return digits.startsWith('0') ? `94${digits.slice(1)}` : digits
}

export function buildOrderUrl(shopNumber: string, lines: CartLine[], customer: Customer): string {
  const text = [
    'New order',
    '',
    ...lines.map((l, i) => `${i + 1}. ${l.product.name} x ${l.qty} = ${rupees(l.product.price * l.qty)}`),
    '',
    `Total: ${rupees(cartTotal(lines))}`,
    '',
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Address: ${customer.address}`,
  ].join('\n')
  return `https://wa.me/${toWhatsAppNumber(shopNumber)}?text=${encodeURIComponent(text)}`
}

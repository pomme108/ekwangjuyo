// Frontend demo orders. Real payment and order authorization require a backend.
const guestKey = 'kwangjuyo-guest-orders-v1'
export const orderTotal = order => order.total ?? order.product.price
export const orderItems = order => order.items ?? [{ product: order.product, quantity: 1 }]
export function createOrder({ items, buyer, shipping, subtotal, deliveryFee, discount, couponId, points, total, method, cardCompany, installments, note, gift }) {
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())
  return {
    id: date.replaceAll('-', '') + '-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
    date: date.replaceAll('-', '.'), product: items[0].product, items,
    buyer, shipping, subtotal, deliveryFee, discount, ...(couponId ? { couponId } : {}), points, total, method, cardCompany, installments, note, gift,
    status: method === 'deposit' ? '입금 전' : '배송 중', demo: true,
  }
}
function readGuestOrders() {
  try { return JSON.parse(localStorage.getItem(guestKey)) || [] } catch { return [] }
}
async function passwordDigest(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256)
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('')
}
export async function saveGuestOrder(order, password) {
  const salt = crypto.randomUUID()
  const digest = await passwordDigest(password, salt)
  localStorage.setItem(guestKey, JSON.stringify([{ ...order, salt, digest }, ...readGuestOrders()]))
}
export async function findGuestOrder(name, number, password) {
  const order = readGuestOrders().find(o => o.id === number.trim() && o.buyer.recipient === name.trim())
  if (!order || await passwordDigest(password, order.salt) !== order.digest) return null
  const { salt, digest, ...result } = order
  return result
}
export function validGuestPassword(value) {
  return value.length >= 10 && value.length <= 16 && [/[a-zA-Z]/, /[0-9]/, /[^a-zA-Z0-9\s]/].filter(r => r.test(value)).length >= 2 && !/\s/.test(value)
}

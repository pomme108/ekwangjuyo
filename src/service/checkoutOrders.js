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
// 비회원 주문은 회원 UID 대신 주문번호를 키로 저장 (주문번호 = 비회원 주문의 고유 번호)
const guestOrderKey = id => 'kwangjuyo-guest-order-' + String(id).trim()
function readGuestRecord(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(guestOrderKey(id)))
    if (saved) return saved
  } catch { /* 저장소를 읽을 수 없음 */ }
  return readGuestOrders().find(o => o.id === String(id).trim()) || null
}
async function passwordDigest(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256)
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('')
}
export async function saveGuestOrder(order, password) {
  const salt = crypto.randomUUID()
  const digest = await passwordDigest(password, salt)
  localStorage.setItem(guestOrderKey(order.id), JSON.stringify({ ...order, salt, digest }))
}
export async function findGuestOrder(name, number, password) {
  const order = readGuestRecord(number)
  if (!order || order.buyer?.recipient !== name.trim() || await passwordDigest(password, order.salt) !== order.digest) return null
  const { salt, digest, ...result } = order
  return result
}
// 비회원 배송취소·교환·반품 신청: 주문번호로 저장된 주문에 신청 내용을 함께 저장 (비밀번호 정보는 그대로)
export function updateGuestOrder(id, change) {
  const saved = readGuestRecord(id)
  const base = saved || change.base
  if (!base) return null
  const { base: _ignored, ...patch } = change
  const next = { ...base, ...patch }
  localStorage.setItem(guestOrderKey(id), JSON.stringify(next))
  const { salt, digest, ...result } = next
  return result
}
// 비회원 배송조회 상태(이 탭에서 조회를 마친 주문번호)일 때 주문 내용 불러오기
export function getGuestOrder(id) {
  const order = id ? readGuestRecord(id) : null
  if (!order) return null
  const { salt, digest, ...result } = order
  return result
}
export function validGuestPassword(value) {
  return value.length >= 10 && value.length <= 16 && [/[a-zA-Z]/, /[0-9]/, /[^a-zA-Z0-9\s]/].filter(r => r.test(value)).length >= 2 && !/\s/.test(value)
}

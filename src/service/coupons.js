// 쿠폰번호로 등록하는 할인 쿠폰
// 등록한 쿠폰은 계정(UID)별로 브라우저 저장소에 보관하고,
// 사용 여부는 해당 쿠폰으로 결제한 주문(order.couponId)이 있는지로 판단합니다.

export const couponCatalog = {
  KWANGJUYO10OFF: {
    id: 'register-10',
    name: '10% 할인 쿠폰',
    rate: 0.1,
    minimum: 30000,
    expires: '2026.12.31',
  },
}

// 테스트 계정: 쿠폰은 등록 안 된 상태로 시작하고, 쿠폰등록 칸에 이 번호를 미리 넣어 둠
export const demoCouponCode = 'KWANGJUYO10OFF'

const couponById = Object.fromEntries(Object.values(couponCatalog).map(coupon => [coupon.id, coupon]))
const couponKey = uid => 'kwangjuyo-coupons-' + uid

export function clearRegisteredCoupons(uid) {
  try {
    localStorage.removeItem(couponKey(uid))
  } catch {
    /* 저장소를 사용할 수 없는 경우 */
  }
}

export function loadRegisteredCoupons(uid) {
  if (!uid) return []
  try {
    const saved = JSON.parse(localStorage.getItem(couponKey(uid)))
    return Array.isArray(saved) ? saved.filter(id => couponById[id]).map(id => couponById[id]) : []
  } catch {
    return []
  }
}

export function registerCoupon(uid, code) {
  const coupon = couponCatalog[String(code).trim().toUpperCase()]
  if (!uid) return { error: true, text: '로그인 후 쿠폰을 등록해 주세요.' }
  if (!coupon) return { error: true, text: '등록할 수 없는 쿠폰번호입니다. 쿠폰번호를 다시 확인해 주세요.' }
  const registered = loadRegisteredCoupons(uid).map(item => item.id)
  if (registered.includes(coupon.id)) return { error: true, text: '이미 등록된 쿠폰입니다.' }
  try {
    localStorage.setItem(couponKey(uid), JSON.stringify([...registered, coupon.id]))
  } catch {
    return { error: true, text: '쿠폰을 저장하지 못했습니다. 다시 시도해 주세요.' }
  }
  return { text: `${coupon.name}이 등록되었습니다.`, coupon }
}

// 취소된 주문에 쓴 쿠폰은 다시 사용 가능
export const couponUsed = (coupon, orders) => orders.some(order => order.couponId === coupon.id && !order.cancelled)

// 사용 가능한 등록 쿠폰 (주문에 아직 쓰지 않은 것)
export function availableRegisteredCoupons(uid, orders) {
  return loadRegisteredCoupons(uid).filter(coupon => !couponUsed(coupon, orders))
}

// 기본 지급 쿠폰(신규 회원 5% · 2장)의 남은 수
// 등록 쿠폰으로 할인받은 주문은 제외하고 셉니다.
export function welcomeCouponsLeft(orders) {
  return Math.max(0, 2 - orders.filter(order => order.demo && order.discount > 0 && !order.couponId && !order.cancelled).length)
}

// 적립금: 기본 지급분 + 주문별 구매 적립(결제 금액의 1%) − 주문에 사용한 적립금
// 주문 내역(계정별 localStorage 'kwangjuyo-orders-{uid}')에 적립·사용 금액이 함께 저장되므로
// 마이페이지 · 쿠폰·적립금 · 주문·결제가 모두 이 계산 하나를 씁니다.

export const pointRate = 0.01

// 가입 시 지급된 적립금 (기존 화면의 예시 내역) · 최신순
const basePoints = [
  { key: 'welcome-order', date: '2026.02.23', label: '구매 적립 · 월백 달항아리', amount: 540 },
  { key: 'signup', date: '2026.02.05', label: '회원가입 적립', amount: 2660 },
]

// 적립금은 항상 10원 단위: 구매 적립은 1의 자리 반올림 (56,999원 → 570원), 잔액·사용 한도는 10원 단위로 내림
export const floorTen = value => Math.floor(Math.max(0, value) / 10) * 10
export const roundTen = value => Math.round(Math.max(0, value) / 10) * 10
export const earnedPointsFor = total => roundTen(total * pointRate)

// 이 수정 전에 만든 주문은 적립 금액이 저장되어 있지 않아 결제 금액으로 다시 계산
const orderEarned = order => roundTen(order.earnedPoints ?? (order.demo ? earnedPointsFor(order.total ?? 0) : 0))

function orderTitle(order) {
  const items = order.items ?? [{ product: order.product }]
  const name = items[0]?.product?.name ?? '주문 상품'
  return items.length > 1 ? `${name} 외 ${items.length - 1}건` : name
}

// 주문취소 · 배송취소 완료 · 반품 완료 주문은 환불된 주문 → 적립·사용 모두 되돌림
export const refunded = order => Boolean(order.cancelled) || ['반품 완료', '취소 완료'].includes(order.status)

export function pointsSummary(orders = []) {
  const active = orders.filter(order => !refunded(order))
  const history = [
    ...active.flatMap(order => [
      ...(orderEarned(order) > 0 ? [{ key: order.id + '-earn', date: order.date, label: '구매 적립 · ' + orderTitle(order), amount: orderEarned(order) }] : []),
      ...(order.points > 0 ? [{ key: order.id + '-use', date: order.date, label: '주문 적립금 사용 · ' + orderTitle(order), amount: -order.points }] : []),
    ]),
    ...basePoints,
  ]
  const earned = history.filter(entry => entry.amount > 0).reduce((sum, entry) => sum + entry.amount, 0)
  const used = history.filter(entry => entry.amount < 0).reduce((sum, entry) => sum - entry.amount, 0)
  return { earned, used, balance: floorTen(earned - used), history }
}

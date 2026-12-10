// 테스트 계정 시연용 주문 내역 정리 (계정·브라우저마다 한 번만 실행)
// 목록 위 5건 → 2026년 3월, 아래 5건 → 2026년 7월
// 달마다: 반품 완료(3월) / 배송취소 완료(7월) 1건 · 교환 완료 1건 · 배송 완료 2건 · 1건 삭제

export const testOrdersVersion = 'kwangjuyo-test-orders-v1-'

const months = [
  { dates: ['2026.03.26', '2026.03.19', '2026.03.12', '2026.03.05', '2026.03.02'], refund: '반품' },
  { dates: ['2026.07.28', '2026.07.21', '2026.07.14', '2026.07.08', '2026.07.03'], refund: '취소' },
]

const requestText = {
  반품: { status: '반품 완료', reason: '단순 변심', previousStatus: '배송 완료' },
  취소: { status: '취소 완료', reason: '주문 실수로 배송취소', previousStatus: '배송 중' },
  교환: { status: '교환 완료', reason: '다른 색상으로 교환', previousStatus: '배송 완료' },
}

// 2026.03.26 → 3일 뒤 2026.03.29 (신청일)
function laterDate(date, days) {
  const [y, m, d] = date.split('.').map(Number)
  const next = new Date(Date.UTC(y, m - 1, d + days))
  return [next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate()].map((n, i) => (i ? String(n).padStart(2, '0') : n)).join('.')
}

function reshape(order, date, kind) {
  // 이전 상태(취소·신청 등) 정보는 지우고 새 상태로
  const { cancelled, cancelledAt, request, ...rest } = order
  const id = date.replaceAll('.', '') + order.id.slice(order.id.indexOf('-'))
  if (kind === '배송 완료') return { ...rest, id, date, status: '배송 완료' }
  const info = requestText[kind]
  return {
    ...rest, id, date, status: info.status,
    request: { type: kind, reason: info.reason, date: laterDate(date, 3), previousStatus: info.previousStatus, done: true },
  }
}

export function reshapeTestOrders(list) {
  const groups = [list.slice(0, 5), list.slice(5, 10)]
  const changed = groups.flatMap((group, g) => {
    const { dates, refund } = months[g]
    const plan = [refund, '교환', '배송 완료', '배송 완료', null] // 마지막 1건은 삭제
    return group.map((order, i) => (plan[i] ? reshape(order, dates[i], plan[i]) : null)).filter(Boolean)
  })
  return [...changed, ...list.slice(10)].sort((a, b) => b.date.localeCompare(a.date))
}

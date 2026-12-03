export function redirectTarget(value) {
  return typeof value === 'string' && (value === '/wishlist' || /^\/mypage(?:\/|$)/.test(value))
    ? value
    : '/mypage'
}

export function toggle(selection, id) {
  const next = new Set(selection)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

export const requestOptions = {
  '배송 완료': [['반품', '반품 신청']],
  '배송 중': [
    ['취소', '배송취소'],
    ['교환', '교환 신청'],
  ],
}

export const requestLabels = { 반품: '반품 신청', 취소: '배송취소 신청', 교환: '교환 신청' }

export const requestsPath = '/mypage/requests'

export const myCrumbs = [['/mypage', '마이페이지']]

export const orderCrumbs = [...myCrumbs, ['/mypage/orders', '주문·배송 조회']]

export const profileCrumbs = [...myCrumbs, ['/mypage/profile', '회원정보 수정']]

export const products = [
  { id: 'moon', name: '월백 달항아리', option: '백색 · 1개입', price: 54000, image: '/images/main/wolbaek.png' },
  { id: 'flower', name: '뉴 클래식 꽃무늬 접시', option: '꽃무늬 · 1개입', price: 86000, image: '/images/main/new-classic.png' },
  { id: 'red', name: '한결 접시', option: '적색 · 1개입', price: 38000, image: '/images/main/hangyeol-2016.png' },
]

export const orders = [
  { id: '20261120-0001', date: '2026.11.20', product: products[0], status: '배송 완료' },
  { id: '20261116-0002', date: '2026.11.16', product: products[1], status: '배송 중' },
]

// ── 테스트 계정(데모 로그인) 전용 예시 데이터 ──
// 일반 회원은 모두 빈 상태에서 시작합니다.
export const starterCart = { moon: 1, flower: 1 }
export const starterWishlist = products.map(({ id }) => id)
export const starterRecentProducts = ['red', 'moon']
export const starterPosts = [{
  id: 'sample-post', title: '포장이 꼼꼼했어요', body: '달항아리가 손상 없이 잘 도착했습니다.',
  productId: 'moon', rating: 5, tags: ['손상 없이 배송됐어요'], createdAt: '2026-11-23T10:00:00+09:00',
}]
export const starterRequests = [{ id: 'sample', order: orders[1], type: '교환', status: '교환 요청 접수 중' }]
export const starterAddresses = [{
  id: 'sample', label: '집', recipient: '박민수', phone: '010-••••-1234',
  postcode: '', address: '서울특별시 서초구', detail: '상세주소 예시', primary: true,
}]
export const starterMember = {
  profile: {
    name: 'test', phone: '01000001234', landline: '020001234',
    postcode: '06500', address: '서울특별시 서초구', detail: '상세주소 예시',
  },
  extra: {
    gender: '', birthday: '', birthdayCalendar: 'solar',
    anniversary: '', spouseBirthday: '', referrer: '',
  },
  email: 'checkout-test@example.com',
}

// 예전에 일반 회원 저장소에 섞여 들어간 예시 항목을 걸러낼 때 사용
export const sampleOrderIds = new Set(orders.map(order => order.id))
export const sampleAddressIds = new Set(starterAddresses.map(address => address.id))

// 휴대전화 숫자 → 010-1234-5678
export function formatPhone(value = '') {
  const digits = value.replace(/[^0-9]/g, '')
  if (!digits) return ''
  const head = digits.startsWith('02') ? 2 : 3
  return [digits.slice(0, head), digits.slice(head, -4), digits.slice(-4)].filter(Boolean).join('-')
}

// 회원가입 때 저장한 주소 → 집 / 기본 배송지
export function homeAddress(profile) {
  if (!profile?.address) return null
  return {
    id: 'home', label: '집', recipient: profile.name ?? '', phone: formatPhone(profile.phone),
    postcode: profile.postcode ?? '', address: profile.address, detail: profile.detail ?? '', primary: true,
  }
}
export const blankAddress = { label: '', recipient: '', phone: '', postcode: '', address: '', detail: '', primary: false }
export const money = value => new Intl.NumberFormat('ko-KR').format(value) + '원'
// 오늘 날짜(한국 시간) 2026.12.10 형식 — 주문일 · 신청일 · 취소일에 공통으로 사용
export const todayKST = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()).replaceAll('-', '.')

// 장바구니 담기: 이미 담긴 상품(같은 색상)이면 수량 +1 (최대 99)
export function addToCart(cart, ids) {
  const next = { ...cart }
  ids.forEach(id => { next[id] = Math.min(99, (next[id] || 0) + 1) })
  return next
}
// 바로 구매용: 장바구니에 없을 때만 1개로 담음 (이미 있으면 그 수량 유지)
export function ensureInCart(cart, ids) {
  return { ...Object.fromEntries(ids.map(id => [id, 1])), ...cart }
}

export function saveAddress(addresses, entry) {
  return [
    ...addresses.filter(address => address.id !== entry.id)
      .map(address => entry.primary ? { ...address, primary: false } : address),
    entry,
  ].sort((first, second) => Number(second.primary) - Number(first.primary))
}

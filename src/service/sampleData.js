export const products = [
  { id: 'moon', name: '월백 달항아리', option: '백색 · 1개입', price: 54000, image: '/images/main/wolbaek.png' },
  { id: 'flower', name: '뉴 클래식 꽃무늬 접시', option: '꽃무늬 · 1개입', price: 86000, image: '/images/main/new-classic.png' },
  { id: 'red', name: '한결 접시', option: '적색 · 1개입', price: 38000, image: '/images/main/hangyeol-2016.png' },
]

export const orders = [
  { id: '20261120-0001', date: '2026.11.20', product: products[0], status: '배송 완료' },
  { id: '20261116-0002', date: '2026.11.16', product: products[1], status: '배송 중' },
]

export const starterCart = { moon: 1, flower: 1 }
export const starterRequests = [{ id: 'sample', order: orders[1], type: '교환', status: '교환 요청 접수 중' }]
export const starterAddresses = [{
  id: 'sample', label: '집', recipient: '박민수', phone: '010-••••-1234',
  postcode: '', address: '서울특별시 서초구', detail: '상세주소 예시', primary: true,
}]
export const blankAddress = { label: '', recipient: '', phone: '', postcode: '', address: '', detail: '', primary: false }
export const money = value => new Intl.NumberFormat('ko-KR').format(value) + '원'

export function addToCart(cart, ids) {
  return { ...Object.fromEntries(ids.map(id => [id, 1])), ...cart }
}

export function saveAddress(addresses, entry) {
  return [
    ...addresses.filter(address => address.id !== entry.id)
      .map(address => entry.primary ? { ...address, primary: false } : address),
    entry,
  ].sort((first, second) => Number(second.primary) - Number(first.primary))
}

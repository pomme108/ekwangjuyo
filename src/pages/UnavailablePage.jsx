import { useLocation } from 'react-router-dom'
import { Action } from './mypages/ui'

const sections = {
  products: '제품',
  brand: '브랜드',
  community: '커뮤니티',
  partnership: '파트너십',
  privacy: '개인정보처리방침',
  terms: '이용약관',
}

export function UnavailablePage() {
  const { pathname } = useLocation()
  const section = pathname.split('/')[1]
  const label = Object.hasOwn(sections, section) ? sections[section] : undefined

  return <main className="account-page account-page--notice">
    <h1>{label ?? '페이지를 찾을 수 없습니다'}</h1>
    {label && <p>이 페이지는 준비 중입니다.</p>}
    <Action to="/">홈으로 돌아가기</Action>
  </main>
}

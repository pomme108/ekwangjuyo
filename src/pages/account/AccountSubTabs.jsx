import { MenuLink, requestsPath } from './ui'
import { useAccount } from './AccountContext'
import './scss/account-tabs.scss'

const orderTabs = [
  { to: '/mypage/orders', label: '주문내역조회' },
  { to: requestsPath, label: '취소·반품·교환 내역' },
]

const profileTabs = [
  { to: '/mypage/profile', label: '회원정보 수정' },
  { to: '/mypage/addresses', label: '배송지 관리' },
]

export function AccountSubTabs({ items, active, label, className = '' }) {
  const { onboarding } = useAccount()
  return (
    <nav className={['account-order-tabs', className].filter(Boolean).join(' ')} aria-label={label}>
      {items.map(({ to, label }) => (
        <MenuLink key={to} to={to} locked={Boolean(onboarding)} aria-current={to === active ? 'page' : undefined}>
          {label}
        </MenuLink>
      ))}
    </nav>
  )
}

export function OrderHistoryTabs({ requests = false }) {
  return <AccountSubTabs items={orderTabs} active={orderTabs[Number(requests)].to} label="주문 내역 보기" />
}

export function ProfileTabs({ addresses = false }) {
  return <AccountSubTabs items={profileTabs} active={profileTabs[Number(addresses)].to} label="회원정보 관리" className="account-profile-tabs" />
}

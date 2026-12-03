import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { authError } from '../../service/authActions'
import { orders } from '../../service/sampleData'
import { Action, FormMessage, Page } from './ui'
import { OrderProduct } from './OrderComponents'

export function DashboardPage() {
  const order = orders[0]
  const { state } = useLocation()
  const { logout, user, isDemoUser, wishlist } = useAccount()
  const [message, setMessage] = useState(null)

  async function handleLogout() {
    try {
      await logout()
    } catch (error) {
      setMessage({ error: true, text: authError(error) })
    }
  }

  return (
    <Page
      title="마이페이지"
      dashboard
      description={
        user.displayName
          ? `${user.displayName}님${isDemoUser ? ' · 데모 계정' : ''}`
          : '주문과 회원 혜택을 확인해 보세요.'
      }
      actions={<Action onClick={handleLogout}>로그아웃</Action>}
    >
      <FormMessage
        message={
          message ??
          (state?.profileIncomplete
            ? { text: '가입되었습니다. 회원정보 수정에서 이름을 저장해 주세요.' }
            : null)
        }
      />
      <div className="account-dashboard">
        <div className="account-dashboard__main">
          <div className="account-dashboard__benefits">
            <Link to="/mypage/benefits">
              쿠폰<strong>2장</strong>
            </Link>
            <Link to="/mypage/benefits">
              적립금<strong>3,200원</strong>
            </Link>
            <Link to="/mypage/orders" className="account-mobile-only">
              배송 중<strong>1건</strong>
            </Link>
            <Link to="/wishlist">
              찜한 상품<strong>{wishlist.length}개</strong>
            </Link>
          </div>
          <div className="account-dashboard__status">
            <h2>주문 현황</h2>
            <div>
              {['결제 완료 0', '상품 준비 0', '배송 중 1', '배송 완료 2'].map((status) => (
                <Link key={status} to="/mypage/orders">
                  {status}
                </Link>
              ))}
            </div>
          </div>
          <section className="account-recent">
            <div className="account-section-heading">
              <h2>최근 주문</h2>
              <Action to="/mypage/orders" className="account-mobile-only">
                전체 주문
              </Action>
            </div>
            <p className="account-description">
              {order.date} · 주문번호 {order.id}
            </p>
            <OrderProduct order={order} summary>
              <Action to={`/mypage/orders/${order.id}`}>주문 상세</Action>
            </OrderProduct>
          </section>
        </div>
      </div>
    </Page>
  )
}

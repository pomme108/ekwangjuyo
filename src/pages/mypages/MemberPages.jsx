import { useId, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { authError, saveProfile, usesGoogleReauth } from './authActions'
import { blankAddress, money, orders, products, saveAddress, starterAddresses, starterRequests } from './sampleData'
import { Action, Check, Field, FormMessage, myCrumbs, orderCrumbs, Page, ProductPhoto, profileCrumbs } from './ui'

function OrderProduct({ order, summary, children }) {
  return <div className="account-order-product">
    <ProductPhoto product={order.product} />
    <div><strong>{order.product.name}</strong><p>{summary ? order.status : '수량 1'} · {money(order.product.price)}</p></div>
    {children && <div className="account-order-product__actions">{children}</div>}
  </div>
}

export function DashboardPage() {
  const order = orders[0]
  const { state } = useLocation()
  const { logout, user, isDemoUser, wishlist } = useAccount()
  const [message, setMessage] = useState(null)

  async function handleLogout() {
    try { await logout() }
    catch (error) { setMessage({ error: true, text: authError(error) }) }
  }

  return <Page title="마이페이지" dashboard description={user.displayName
      ? `${user.displayName}님${isDemoUser ? ' · 데모 계정' : ''}`
      : '주문과 회원 혜택을 확인해 보세요.'} minHeight="1118px"
    actions={<Action onClick={handleLogout}>로그아웃</Action>}>
    <FormMessage message={message ?? (state?.profileIncomplete ? { text: '가입되었습니다. 회원정보 수정에서 이름을 저장해 주세요.' } : null)} />
    <div className="account-dashboard">
      <div className="account-dashboard__main">
        <div className="account-dashboard__benefits">
          <Link to="/mypage/benefits">쿠폰<strong>2장</strong></Link>
          <Link to="/mypage/benefits">적립금<strong>3,200원</strong></Link>
          <Link to="/mypage/orders" className="account-mobile-only">배송 중<strong>1건</strong></Link>
          <Link to="/wishlist">찜한 상품<strong>{wishlist.length}개</strong></Link>
        </div>
        <div className="account-dashboard__status">
          <h2>주문 현황</h2>
          <div>{['결제 완료 0', '상품 준비 0', '배송 중 1', '배송 완료 2'].map(status => <Link key={status} to="/mypage/orders">{status}</Link>)}</div>
        </div>
        <section className="account-recent">
          <div className="account-section-heading"><h2>최근 주문</h2><Action to="/mypage/orders" className="account-mobile-only">전체 주문</Action></div>
          <p className="account-description">{order.date} · 주문번호 {order.id}</p>
          <OrderProduct order={order} summary><Action to={`/mypage/orders/${order.id}`}>주문 상세</Action></OrderProduct>
        </section>
      </div>
    </div>
  </Page>
}

const requestOptions = {
  '배송 완료': [['반품', '반품 신청']],
  '배송 중': [['취소', '배송취소'], ['교환', '교환 신청']],
}

const requestLabels = { 반품: '반품 신청', 취소: '배송취소 신청', 교환: '교환 신청' }
const requestsPath = '/mypage/requests'

function RequestActions({ order }) {
  const [pending, setPending] = useState(null)
  const dialog = useRef(null)
  const title = useId()
  const navigate = useNavigate()
  return <>
    {(requestOptions[order.status] ?? []).map(([type, label]) => <Action key={type} aria-haspopup="dialog"
      onClick={() => { setPending(type); dialog.current.showModal() }}>{label}</Action>)}
    <dialog ref={dialog} className="account-delete-dialog" aria-labelledby={title}>
      <h2 id={title}>{pending && requestLabels[pending]} 화면으로 이동하시겠습니까?</h2>
      <p>{order.product.name}</p>
      <div className="account-actions">
        <Action autoFocus onClick={() => dialog.current.close()}>취소</Action>
        <Action kind="primary" onClick={() => {
          dialog.current.close()
          navigate(requestsPath + '?' + new URLSearchParams({ order: order.id, type: pending }))
        }}>확인</Action>
      </div>
    </dialog>
  </>
}

function OrderHistoryTabs({ requests = false }) {
  return <nav className="account-order-tabs" aria-label="주문 내역 보기">
    <Link to="/mypage/orders" aria-current={!requests ? 'page' : undefined}>주문내역조회</Link>
    <Link to={requestsPath} aria-current={requests ? 'page' : undefined}>취소·반품·교환 내역</Link>
  </nav>
}

function RequestForm({ order, type, onRequest }) {
  return <Page title={requestLabels[type]} description="대상 주문을 확인하고 신청 사유를 입력해 주세요."
    minHeight="996px" crumbs={[...orderCrumbs, [requestsPath, '반품·배송취소·교환 신청']]}>
    <OrderHistoryTabs requests />
    <form className="account-inset account-detail account-request-form" onSubmit={event => {
      event.preventDefault()
      const reason = new FormData(event.currentTarget).get('reason').trim()
      if (reason) onRequest(order, type, reason)
    }}>
      <section className="account-panel">
        <h2>신청 대상 주문</h2>
        <p className="account-description">주문번호 {order.id} · {order.date}</p>
        <OrderProduct order={order}><span className="account-tag">{order.status}</span></OrderProduct>
      </section>
      <label className="account-field">신청 사유<textarea name="reason" placeholder="신청 사유를 입력해 주세요." rows={4} maxLength={300} required
        onChange={event => event.target.setCustomValidity(event.target.value.trim() ? '' : '신청 사유를 입력해 주세요.')} /></label>
      <div className="account-actions">
        <Action to={requestsPath}>신청 목록</Action>
        <Action type="submit" kind="primary">{requestLabels[type]} 접수</Action>
      </div>
    </form>
  </Page>
}

export function OrdersPage() {
  const [months, setMonths] = useState(3)
  const exampleNow = new Date(2026, 10, 30)
  const cutoff = new Date(exampleNow.getFullYear(), exampleNow.getMonth() - months, exampleNow.getDate())
  const visible = orders.filter(order => new Date(order.date.replaceAll('.', '-') + 'T00:00:00') >= cutoff)
  return <Page title="주문·배송 조회" description="주문한 상품과 배송 상태를 확인하세요." minHeight="1098px" crumbs={myCrumbs}>
    <OrderHistoryTabs />
    <section className="account-inset">
      <div className="account-section-heading">
        <h2>최근 주문 {visible.length}건</h2>
      </div>
      <div className="account-actions account-period" aria-label="조회 기간">
        {[[3, '최근 3개월'], [6, '최근 6개월'], [12, '최근 1년']].map(([value, label]) => (
          <Action key={value} kind={months === value ? 'primary' : ''} aria-pressed={months === value} onClick={() => setMonths(value)}>{label}</Action>
        ))}
      </div>
      <ul className="account-orders">
        {visible.map(order => <li key={order.id}>
          <p>{order.date} · 주문번호 {order.id}</p>
          <OrderProduct order={order}>
            <span className="account-tag">{order.status}</span>
            <div className="account-actions">
              <RequestActions order={order} />
              <Action to={`/mypage/orders/${order.id}`}>주문 상세</Action>
            </div>
          </OrderProduct>
        </li>)}
      </ul>
    </section>
  </Page>
}

export function OrderDetailPage() {
  const { orderId } = useParams()
  const order = orders.find(entry => entry.id === orderId)
  return <Page title="주문 상세" description="주문 상품, 배송지와 결제 내역을 확인하세요." minHeight="996px" crumbs={orderCrumbs}>
    <section className="account-inset account-detail account-order-detail">
      <div className="account-section-heading account-section-heading--line">
        <div><h2>{order ? '주문 상품' : '주문을 찾을 수 없습니다.'}</h2>
          {order && <p className="account-description">주문번호 {order.id} · {order.date}</p>}</div>
        <Action to="/mypage/orders">주문 목록</Action>
      </div>
      {order && <>
        <section className="account-panel"><OrderProduct order={order}><span className="account-tag">{order.status}</span></OrderProduct></section>
        <div className="account-columns">
          <section className="account-panel"><h2>배송 정보</h2><dl>
            <div><dt>받는 분</dt><dd>박민수 · 010-••••-1234</dd></div>
            <div><dt>배송지</dt><dd>서울특별시 서초구 · 기본 배송지</dd></div>
            <div><dt>상태</dt><dd>{order.status}</dd></div>
          </dl></section>
          <section className="account-panel"><h2>결제 내역</h2><dl>
            <div><dt>상품 금액</dt><dd>{money(order.product.price)}</dd></div>
            <div><dt>배송비</dt><dd>무료</dd></div>
            <div><dt>결제 금액</dt><dd>{money(order.product.price)}</dd></div>
          </dl></section>
        </div>
        <div className="account-actions account-order-detail__actions"><RequestActions order={order} /><Action to={requestsPath}>신청 내역</Action></div>
      </>}
    </section>
  </Page>
}

export function RequestsPage({ requests, onRequest }) {
  const [query] = useSearchParams()
  const order = orders.find(x => x.id === query.get('order'))
  const type = query.get('type')
  if (order && requestOptions[order.status]?.some(([option]) => option === type)) {
    return <RequestForm key={order.id + type} order={order} type={type} onRequest={onRequest} />
  }
  return <Page title="반품·배송취소·교환 신청" description="신청할 상품을 선택하거나 접수 내역을 확인하세요." minHeight="996px" crumbs={orderCrumbs}>
    <OrderHistoryTabs requests />
    <section className="account-inset account-detail">
      <section className="account-request-entries" aria-label="신청 가능 주문">
        <h2>신청 가능 주문</h2>
        {orders.filter(order => requestOptions[order.status]).map(order => <OrderProduct key={order.id} order={order} summary>
          <div className="account-actions"><RequestActions order={order} /></div>
        </OrderProduct>)}
      </section>
      <div className="account-section-heading account-section-heading--line"><h2>요청 내역</h2><span className="account-description">전체 {requests.length}건</span></div>
      {requests.map(({ id, order, type, status, reason }) => <div key={id} className="account-panel account-request">
        <OrderProduct order={order}><span className="account-tag">{status}</span></OrderProduct>
        <div className="account-request__receipt"><strong>{requestLabels[type]} 접수</strong>{reason && <p>신청 사유 · {reason}</p>}<p>{type === '교환' ? '상품을 확인한 뒤 교환 방법을 안내해 드립니다.' : '요청 내용을 확인한 뒤 안내해 드립니다.'}</p></div>
      </div>)}
      <Action to="/mypage/orders">주문·배송 조회로 돌아가기</Action>
    </section>
  </Page>
}

export function BenefitsPage() {
  return <Page title="쿠폰·적립금" description="보유 쿠폰과 적립금 사용 내역을 확인하세요." minHeight="1098px" crumbs={myCrumbs}>
    <div className="account-inset account-benefits">
      <div className="account-columns">
        <div className="account-benefit">보유 쿠폰<strong>2장</strong></div>
        <div className="account-benefit">사용 가능 적립금<strong>3,200원</strong></div>
      </div>
      <section><h2>쿠폰</h2>
        <div className="account-coupon"><strong>신규 회원 5% 할인</strong><span>사용 가능</span><p>사용 기한 2026.12.31 · 3만원 이상 주문 시</p></div>
      </section>
      <section><h2>적립금 내역</h2>
        <ul className="account-points">
          <li><span>2026.11.23　구매 적립 · 월백 달항아리</span><strong>+ 540원</strong></li>
          <li><span>2026.11.05　회원가입 적립</span><strong>+ 2,660원</strong></li>
        </ul>
      </section>
    </div>
  </Page>
}

function ProfileTabs({ addresses = false }) {
  return <nav className="account-order-tabs" aria-label="회원정보 관리">
    <Link to="/mypage/profile" aria-current={!addresses ? 'page' : undefined}>회원정보 수정</Link>
    <Link to="/mypage/addresses" aria-current={addresses ? 'page' : undefined}>배송지 관리</Link>
  </nav>
}

function AccountActivity({ kind, entries, setEntries }) {
  const [open, setOpen] = useState(false)
  const posts = kind === 'posts'
  const title = posts ? '나의 게시글' : '최근 본 상품'
  const items = posts ? entries : entries.map(id => products.find(product => product.id === id)).filter(Boolean)
  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = form.get('title').trim(), body = form.get('body').trim()
    if (!title || !body) return
    setEntries(items => [{ id: crypto.randomUUID(), title, body }, ...items])
    setOpen(false)
  }
  return <Page title={title} crumbs={myCrumbs} actions={posts && <Action onClick={() => setOpen(!open)}>{open ? '작성 닫기' : '게시글 작성'}</Action>}>
    {open && <form className="account-panel account-post-form" onSubmit={submit}>
      <Field label="제목" name="title" required maxLength={100} pattern=".*\S.*" />
      <label className="account-field">내용<textarea name="body" rows={5} maxLength={1000} required
        onChange={event => event.target.setCustomValidity(event.target.value.trim() ? '' : '내용을 입력해 주세요.')} /></label>
      <Action type="submit" kind="primary">저장</Action>
    </form>}
    {items.length ? <ul className="account-activity-list">
      {items.map(item => <li key={item.id} className="account-panel">
        {posts ? <details><summary>{item.title}</summary><p>{item.body}</p></details>
          : <div className="account-product-info"><ProductPhoto product={item} /><div><strong>{item.name}</strong><p>{money(item.price)}</p></div></div>}
      </li>)}
    </ul> : <p className="account-empty">{posts ? '작성한 게시글이 없습니다.' : '최근 본 상품이 없습니다.'}</p>}
  </Page>
}

function ProfilePage({ profile, setProfile }) {
  const { user, refreshUser, isDemoUser } = useAccount()
  const googleReauth = usesGoogleReauth(user)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const name = values.get('name').trim()
    if (!name) return setMessage({ error: true, text: '이름을 입력해 주세요.' })
    setBusy(true)
    setMessage(null)
    try {
      let emailChanged = false
      if (!isDemoUser) {
        emailChanged = await saveProfile({ name, email: values.get('email').trim(), password: values.get('password') })
        refreshUser()
      }
      setProfile({ phone: values.get('phone'), emailOptIn: values.has('emailOptIn'), smsOptIn: values.has('smsOptIn') })
      if (form.elements.password) form.elements.password.value = ''
      setMessage({ text: emailChanged ? '새 이메일로 보낸 확인 링크를 열어 이메일 변경을 완료해 주세요.' : '변경사항을 저장했습니다.' })
    } catch (error) {
      setMessage({ error: true, text: authError(error) })
    } finally {
      setBusy(false)
    }
  }

  return <Page title="회원정보 수정" description="이메일과 연락처 등 기본 정보를 관리하세요." minHeight="1354px" crumbs={myCrumbs}>
    <ProfileTabs />
    <form className="account-profile" onSubmit={submit}>
      <h2>회원정보</h2>
      <Field label="이름" name="name" defaultValue={user.displayName ?? ''} autoComplete="name" required maxLength={80} readOnly={isDemoUser} />
      <Field label="이메일" name="email" type="email" defaultValue={user.email} autoComplete="email" required={!isDemoUser} readOnly={isDemoUser} />
      <Field label="연락처" name="phone" type="tel" defaultValue={profile.phone} autoComplete="tel" />
      {!isDemoUser && !googleReauth && <Field label="현재 비밀번호" name="password" type="password" autoComplete="current-password" placeholder="변경 사항 저장 시 입력" required />}
      {googleReauth && <p className="account-description">변경사항을 저장할 때 Google 계정을 다시 확인합니다.</p>}
      <fieldset><legend>수신 설정</legend>
        <Check name="emailOptIn" defaultChecked={profile.emailOptIn}>이메일 혜택 안내 받기</Check>
        <Check name="smsOptIn" defaultChecked={profile.smsOptIn}>문자 혜택 안내 받기</Check>
      </fieldset>
      <Action type="submit" kind="primary" disabled={busy}>변경사항 저장</Action>
      <FormMessage message={message} />
    </form>
  </Page>
}

function AddressDeleteAction({ label = '삭제', onDelete }) {
  const dialogRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()

  return <>
    <Action kind="danger" onClick={() => dialogRef.current.showModal()}>{label}</Action>
    <dialog ref={dialogRef} className="account-delete-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <h2 id={titleId}>배송지를 삭제하시겠습니까?</h2>
      <p id={descriptionId}>저장된 배송지가 목록에서 제거됩니다.</p>
      <div className="account-actions">
        <Action autoFocus onClick={() => dialogRef.current.close()}>취소</Action>
        <Action kind="danger-filled" onClick={() => {
          dialogRef.current.close()
          onDelete()
        }}>삭제</Action>
      </div>
    </dialog>
  </>
}

function AddressBook({ addresses, onDeleteAddress }) {
  return <Page title="배송지 관리" description="주문에 사용할 주소를 관리하세요." minHeight="996px" crumbs={profileCrumbs}>
    <ProfileTabs addresses />
    <section className="account-inset">
      <div className="account-section-heading"><h2>저장된 배송지</h2><Action to="/mypage/addresses/new">배송지 추가</Action></div>
      {addresses.length ? <ul className="account-addresses">
        {addresses.map(address => <li className="account-panel" key={address.id}>
          <div><h2>{address.label}{address.primary && ' · 기본 배송지'}</h2>
            <p>{address.recipient} · {address.phone}</p><p className="account-description">{address.address} · {address.detail}</p>
          </div>
          <div className="account-actions account-addresses__actions">
            <Action to={`/mypage/addresses/new?edit=${encodeURIComponent(address.id)}`}>수정</Action>
            <AddressDeleteAction onDelete={() => onDeleteAddress(address.id)} />
          </div>
        </li>)}
      </ul> : <p className="account-addresses__empty" role="status">저장된 배송지가 없습니다.</p>}
    </section>
  </Page>
}

function AddressForm({ addresses, setAddresses, onDeleteAddress }) {
  const navigate = useNavigate()
  const [query] = useSearchParams()
  const current = addresses.find(address => address.id === query.get('edit'))
  const values = current ?? blankAddress
  const [message, setMessage] = useState(null)
  const fields = [
    ['label', '배송지 이름', '예: 집'], ['recipient', '받는 분', '이름을 입력해 주세요.'],
    ['phone', '연락처', '010-0000-0000', 'tel'], ['postcode', '우편번호', '우편번호 입력'],
    ['address', '주소', '도로명 주소를 입력해 주세요.'], ['detail', '상세주소', '동·호수 등 상세주소'],
  ]

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const entry = { id: current?.id ?? crypto.randomUUID(), primary: form.has('primary') }
    for (const [name] of fields) entry[name] = form.get(name).trim()
    if (!entry.label || !entry.recipient || !entry.phone || !entry.postcode || !entry.address) {
      return setMessage({ error: true, text: '필수 배송지 정보를 입력해 주세요.' })
    }
    setAddresses(previous => saveAddress(previous, entry))
    navigate('/mypage/addresses')
  }

  return <Page title={current ? '배송지 수정' : '배송지 추가'} description="받는 분과 배송지 정보를 입력해 주세요." minHeight="996px" crumbs={profileCrumbs}>
    <ProfileTabs addresses />
    <form className="account-inset account-address-form" onSubmit={submit} key={current?.id ?? 'new'}>
      <div className="account-columns">
        {fields.map(([name, label, placeholder, type]) => <Field key={name} name={name} label={label} placeholder={placeholder}
          type={type} defaultValue={values[name]} required={name !== 'detail'} inputMode={name === 'postcode' ? 'numeric' : undefined}
          className={name === 'address' || name === 'detail' ? 'account-field--wide' : ''} />)}
      </div>
      <Check name="primary" defaultChecked={values.primary}>기본 배송지로 설정</Check>
      <div className="account-actions account-address-form__actions">
        <Action to="/mypage/addresses">취소</Action>
        <Action type="submit" kind="primary">배송지 저장</Action>
        {current && <AddressDeleteAction label="배송지 삭제" onDelete={() => {
          onDeleteAddress(current.id)
          navigate('/mypage/addresses', { replace: true })
        }} />}
      </div>
      <FormMessage message={message} />
    </form>
  </Page>
}

export function MemberLayout() {
  const { user } = useAccount()
  return <MemberSession key={user.uid} />
}

function MemberSession() {
  const [addresses, setAddresses] = useState(starterAddresses)
  const [profile, setProfile] = useState({ phone: '', smsOptIn: false, emailOptIn: false })
  const [requests, setRequests] = useState(starterRequests)
  const navigate = useNavigate()

  function onRequest(order, type, reason) {
    setRequests(list => {
      const id = `${order.id}-${type}`
      return list.some(entry => entry.order.id === order.id && entry.type === type)
        ? list
        : [{ id, order, type, reason, status: `${type} 요청 접수` }, ...list]
    })
    navigate('/mypage/requests')
  }

  return <Outlet context={{ addresses, setAddresses, profile, setProfile, requests, onRequest }} />
}

export function MemberPage({ page }) {
  const { addresses, setAddresses, profile, setProfile, requests, onRequest } = useOutletContext()
  const { recentProducts, posts, setPosts } = useAccount()
  function deleteAddress(id) {
    setAddresses(previous => previous.filter(address => address.id !== id))
  }

  switch (page) {
    case 'orders': return <OrdersPage />
    case 'order': return <OrderDetailPage />
    case 'requests': return <RequestsPage requests={requests} onRequest={onRequest} />
    case 'benefits': return <BenefitsPage />
    case 'recent': return <AccountActivity key="recent" kind="recent" entries={recentProducts} />
    case 'posts': return <AccountActivity key="posts" kind="posts" entries={posts} setEntries={setPosts} />
    case 'profile': return <ProfilePage profile={profile} setProfile={setProfile} />
    case 'addresses': return <AddressBook addresses={addresses} onDeleteAddress={deleteAddress} />
    case 'address': return <AddressForm addresses={addresses} setAddresses={setAddresses} onDeleteAddress={deleteAddress} />
    default: return <DashboardPage />
  }
}

import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../../pages/account/AccountContext'
import './scss/home-support.scss'
import chatLogo from './assets/chat-logo.svg'

const topics = [
  ['주문·배송 문의 🚛', '배송 상태가 궁금해요.'],
  ['교환·반품 문의 📦', '교환이나 반품을 신청하고 싶어요.'],
  ['결제문의 💳', '결제 방법이 궁금해요.'],
  ['매장 안내 🏠', '매장 위치가 궁금해요.'],
  ['제품 문의 🛍️', '제품에 대해 궁금해요.'],
]

function replyTo(message) {
  if (/교환|반품|취소/.test(message)) return {
    text: '마이페이지의 주문·배송 조회에서 대상 주문을 선택해 주세요.',
    links: [
      { to: '/mypage/orders', label: '교환·반품 신청하기' },
      { to: '/mypage/requests', label: '취소·교환·반품 내역 보기' },
    ],
  }
  if (/결제|입금|카드/.test(message)) return {
    text: '자주 찾는 질문의 결제 안내에서 이용 가능한 결제수단을 확인해 주세요.',
    links: [{ to: '/community/faq?category=' + encodeURIComponent('결제'), label: '결제 안내 바로가기' }],
  }
  if (/배송|주문|송장/.test(message)) return {
    text: '마이페이지의 주문·배송 조회에서 주문과 배송 상태를 확인할 수 있어요.',
    links: [{ to: '/mypage/orders', label: '주문·배송 조회 바로가기' }],
  }
  if (/매장/.test(message)) return {
    text: '브랜드 메뉴의 매장 안내에서 확인해 주세요.',
    links: [{ to: '/brand/store', label: '매장 안내 바로가기' }],
  }
  if (/제품|상품/.test(message)) return {
    text: '제품 목록에서 원하는 제품을 선택하면 상세 정보와 옵션을 확인할 수 있어요.',
    links: [{ to: '/products', label: '제품 바로가기' }],
  }
  return {
    text: '문의 내용을 확인했어요. 이 화면은 상담 연습용이며 실제 상담원에게 전달되지는 않아요.',
    links: [{ to: '/community/faq', label: '자주 찾는 질문 바로가기' }],
  }
}

export function HomeSupport() {
  const { user, ready } = useAccount()
  return <SupportChat key={user?.uid ?? "guest"} user={user} ready={ready} />
}

function SupportChat({ user, ready }) {
  const dialog = useRef(null)
  const input = useRef(null)
  const log = useRef(null)
  const backdropPress = useRef(false)
  const resizeDrag = useRef(null)
  const resizeMoved = useRef(false)
  const [chatHeight, setChatHeight] = useState(544)
  const titleId = useId()
  const [chatting, setChatting] = useState(true)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState([])

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages])

  useEffect(() => {
    if (chatting) input.current?.focus()
  }, [chatting])

  function maxChatHeight() {
    return window.matchMedia('(max-width: 600px)').matches ? 848 : 928
  }

  function startResize(event) {
    if (event.button !== 0 || event.target.closest('button:not(.home-support__resize)')) return
    resizeMoved.current = false
    resizeDrag.current = { y: event.clientY, height: dialog.current.getBoundingClientRect().height, id: event.pointerId };
    (event.target.closest('.home-support__resize') || event.currentTarget).setPointerCapture(event.pointerId)
  }

  function moveResize(event) {
    const start = resizeDrag.current
    if (!start || start.id !== event.pointerId) return
    if (Math.abs(start.y - event.clientY) > 3) resizeMoved.current = true
    setChatHeight(Math.min(maxChatHeight(), Math.max(544, start.height + start.y - event.clientY)))
  }

  function finishResize(event) {
    if (resizeDrag.current?.id === event.pointerId) resizeDrag.current = null
  }

  function sendMessage(message) {
    setMessages(items => [...items, { message, reply: replyTo(message) }])
  }

  function submit(event) {
    event.preventDefault()
    const message = draft.trim()
    if (!message) return
    sendMessage(message)
    setDraft('')
    input.current?.focus()
  }

  return <div className="home-support">
    <button className="home-support__launcher" type="button" aria-label="광주요 상담 열기" aria-haspopup="dialog"
      onClick={() => dialog.current.showModal()}>
      <span aria-hidden="true">?</span>
    </button>
    <button className="home-support__top" type="button" aria-label="맨 위로"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
      <span aria-hidden="true" />
    </button>
    <dialog ref={dialog} className="home-support__dialog" aria-labelledby={titleId} style={{ '--chat-height': chatHeight + 'px' }}
      onPointerDown={event => { backdropPress.current = event.target === event.currentTarget }}
      onClick={event => {
        if (backdropPress.current && event.target === event.currentTarget) {
          const rect = event.currentTarget.getBoundingClientRect()
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
            event.currentTarget.close()
          }
        }
        backdropPress.current = false
      }}>
      <header className="home-support__header"
        onPointerDown={startResize} onPointerMove={moveResize}
        onPointerUp={finishResize} onPointerCancel={finishResize} onLostPointerCapture={finishResize}>
        <button type="button" className="home-support__resize" aria-label="채팅 높이 조절"
          onClick={() => { if (!resizeMoved.current) setChatHeight(height => height > 544 ? 544 : maxChatHeight()); resizeMoved.current = false }}
          onKeyDown={event => {
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault()
              setChatHeight(height => Math.min(maxChatHeight(), Math.max(544, height + (event.key === 'ArrowUp' ? 20 : -20))))
            }
          }}><span aria-hidden="true" /></button>
        <h2 id={titleId}>광주요 채널톡</h2>
        <button type="button" autoFocus onClick={() => dialog.current.close()} aria-label="채팅 닫기">×</button>
      </header>
      {chatting ? <>
          <div className="home-support__topics">
            {topics.map(([label, message]) => <button type="button" key={label} onClick={() => {
              sendMessage(message)
              input.current?.focus()
            }}>{label}</button>)}
          </div>
        <div className="home-support__conversation" ref={log} role="log" aria-label="상담 대화">
          <article className="home-support__bubble"><strong className="home-support__brand"><img src={chatLogo} alt="광주요" /></strong><p>안녕하세요, 고객님! 광주요입니다.<br/>무엇을 도와드릴까요?</p></article>
          {messages.map(({ message, reply }, index) => <div className="home-support__exchange" key={index}>
            <article className="home-support__bubble home-support__bubble--mine" aria-label="내 메시지"><p>{message}</p></article>
            <article className="home-support__bubble"><strong className="home-support__brand"><img src={chatLogo} alt="광주요" /></strong><p>{reply.text}</p>
              <div className="home-support__reply-links">
                {reply.links.map(({ to, label }) => ready ? (
                  <Link key={to} to={user ? to : '/login'}
                    state={user ? undefined : { from: to }}
                    onClick={() => dialog.current?.close()}>
                    {label} <span aria-hidden="true">→</span>
                  </Link>
                ) : <span key={to} className="home-support__reply-loading">로그인 상태 확인 중…</span>)}
              </div>
              {ready && !user && <small className="home-support__login-hint">로그인 후 해당 페이지로 이동합니다.</small>}
            </article>
          </div>)}
        </div>
        <form className="home-support__compose" onSubmit={submit}>
          <input ref={input} aria-label="문의 메시지" placeholder="메시지를 입력하세요" maxLength={500}
            value={draft} onChange={event => setDraft(event.target.value)} />
          <button type="submit" disabled={!draft.trim()}>보내기</button>
        </form>
      </> : <div className="home-support__welcome">
        <h3>광주요</h3>
        <p>안녕하세요. 무엇을 도와드릴까요?</p>
        <p>문의 내용을 입력하면 간단한 안내를 볼 수 있어요.</p>
        <button type="button" onClick={() => setChatting(true)}>채팅으로 문의하기</button>
      </div>}
      <p className="home-support__caption">채널톡 · 상담 시안</p>
    </dialog>
  </div>
}

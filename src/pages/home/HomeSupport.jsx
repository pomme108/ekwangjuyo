import { useEffect, useId, useRef, useState } from 'react'
import './scss/home-support.scss'

const topics = [
  ['주문·배송 문의 🚛', '배송 상태가 궁금해요.'],
  ['교환·반품 문의 📦', '교환이나 반품을 신청하고 싶어요.'],
  ['결제문의 💳', '결제수단을 알고 싶어요.'],
  ['매장 안내 🏠', '매장 위치가 궁금해요.'],
  ['제품 문의 🛍️', '제품이 궁금해요.'],
]

function replyTo(message) {
  if (/교환|반품|취소/.test(message)) return '마이페이지의 주문·배송 조회에서 대상 주문을 선택해 주세요.'
  if (/배송|주문|송장/.test(message)) return '마이페이지의 주문·배송 조회에서 주문과 배송 상태를 확인할 수 있어요.'
  if (/결제/.test(message)) return '주문·결제 화면에서 결제수단을 선택할 수 있어요.'
  if (/매장/.test(message)) return '브랜드 메뉴의 매장 안내에서 확인해 주세요.'
  if (/제품/.test(message)) return '제품 메뉴에서 상품별 상세 정보를 확인해 주세요.'
  return '문의 내용을 확인했어요. 이 화면은 상담 연습용이며 실제 상담원에게 전달되지는 않아요.'
}

export function HomeSupport() {
  const dialog = useRef(null)
  const input = useRef(null)
  const log = useRef(null)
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
    <button className="home-support__top" type="button" aria-label="맨 위로"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
      <span aria-hidden="true" />
    </button>
    <button className="home-support__launcher" type="button" aria-label="광주요 상담 열기" aria-haspopup="dialog"
      onClick={() => dialog.current.showModal()}>
      <span aria-hidden="true">?</span>
    </button>
    <dialog ref={dialog} className="home-support__dialog" aria-labelledby={titleId}>
      <header className="home-support__header">
        <h2 id={titleId}>광주요 채널톡</h2>
        <button type="button" autoFocus onClick={() => dialog.current.close()} aria-label="닫기">×</button>
      </header>
      {chatting ? <>
        <div className="home-support__conversation" ref={log} role="log" aria-label="상담 대화">
          <article className="home-support__bubble"><strong>광주요</strong><p>안녕하세요, 고객님! 광주요입니다.<br/>무엇을 도와드릴까요?<br/><br/>궁금하신 내용에 맞춰<br/>아래 버튼을 클릭해주세요.</p></article>
          <div className="home-support__topics">
            {topics.map(([label, message]) => <button type="button" key={label} onClick={() => {
              sendMessage(message)
              input.current?.focus()
            }}>{label}</button>)}
          </div>
          {messages.map(({ message, reply }, index) => <div className="home-support__exchange" key={index}>
            <article className="home-support__bubble home-support__bubble--mine" aria-label="내 메시지"><p>{message}</p></article>
            <article className="home-support__bubble"><strong>광주요</strong><p>{reply}</p></article>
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

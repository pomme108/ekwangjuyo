import { CommunityBreadcrumb } from './CommunityBreadcrumb'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import './scss/notice.scss'
import './scss/faq.scss'

const categories = ['전체', '이용정책', '구매', '결제', '배송', '상품', '사용·관리']

const questions = [
  {
    category: '구매',
    title: '상품을 구매하려면 어떻게 해야 하나요?',
    answer: '상품 상세에서 옵션과 수량을 선택한 뒤 구매하기를 누르거나, 장바구니에서 주문을 진행해 주세요.\n배송지와 최종 결제 금액을 확인한 뒤 결제하면 주문이 완료됩니다.',
  },
  {
    category: '이용정책',
    title: '쿠폰과 적립금은 어디에서 확인하나요?',
    answer: '광주요 공식몰에 로그인한 뒤 마이 쇼핑으로 이동해 주세요. ‘쿠폰’에서 보유 쿠폰을, ‘적립금’에서 사용 가능한 적립금과 적립 내역을 확인할 수 있습니다.',
  },
  {
    category: '구매',
    id: 'gift-wrapping',
    title: '선물 포장을 신청할 수 있나요?',
    answer: '공식몰의 ‘선물 포장’ 메뉴에서 상품에 맞는 포장을 함께 주문할 수 있습니다. 배송 메시지 작성을 요구하는 포장 상품은 주문서에 포장할 품목명을 적어 주세요. 일부 포장은 소리잔·구슬잔 등 지정 상품에만 적용되므로 포장 상품의 상세 안내를 확인해 주세요.',
  },
  {
    category: '결제',
    title: '어떤 결제수단을 사용할 수 있나요?',
    answer: '광주요 공식몰 이용안내에서 신용카드와 무통장입금을 확인할 수 있습니다. 그 밖에 사용 가능한 결제수단은 주문서의 결제수단 목록에서 확인해 주세요.',
  },
  {
    category: '결제',
    title: '무통장입금 기한이 지나면 어떻게 하나요?',
    answer: '무통장입금은 주문 후 7일 이내에 완료해야 하며, 기한 내 입금이 확인되지 않으면 주문이 자동 취소됩니다. 취소된 주문은 다시 주문해 주세요. 입금할 때는 주문서에 입력한 입금자명과 실제 입금자명을 일치시켜 주세요.',
  },
  {
    category: '구매',
    title: '여러 상품 중 일부만 선물 포장하려면 어떻게 하나요?',
    answer: '포장할 상품의 이름을 주문서 배송 메시지에 적어 주세요. 공식몰 선물 포장 상품은 품목을 적지 않으면 주문 상품 중 임의로 골라 포장한다고 안내합니다.',
  },
  {
    category: '배송',
    title: '배송비는 어디에서 확인하나요?',
    answer: '상품 상세의 배송 안내에서 기본 배송비를 확인할 수 있습니다. 공식몰은 기본 배송비를 3,000원으로 안내합니다. 무료배송 적용 여부와 제주·도서산간 추가 요금을 포함한 최종 배송비는 주문서에서 확인해 주세요.',
  },
  {
    category: '배송',
    id: 'delivery-time',
    title: '배송은 보통 얼마나 걸리나요?',
    answer: '공식몰의 안내 배송 기간은 1~4일입니다. 입금 확인 후 택배로 발송되며, 상품에 따라 배송이 다소 늦어질 수 있습니다.',
  },
  {
    category: '배송',
    title: '제주나 도서산간 지역도 배송되나요?',
    answer: '전국에 택배로 배송합니다. 제주나 도서산간 지역의 경우 추가 배송비가 발생할 수 있으니 주문 전에 최종 배송비를 확인해 주세요.',
  },

  {
    category: '결제',
    title: '현금영수증은 어떻게 신청하나요?',
    answer: '현금성 결제 주문은 결제 화면이나 주문내역의 주문 상세에서 ‘현금영수증 신청’ 항목이 표시되는지 확인해 주세요. 신청 항목이 보이지 않으면 주문번호를 준비해 광주요 고객센터(02-400-9939)에 발급 방법을 문의해 주세요.',
  },
  {
    category: '상품',
    title: '그릇의 크기와 구성은 어디에서 확인하나요?',
    answer: '구매하려는 상품의 상세 페이지에서 ‘사이즈 가이드’ 또는 상품 설명을 확인해 주세요. 그릇세트는 상세 설명의 구성 이미지에서 포함된 품목, 수량과 크기를 확인할 수 있습니다. 색상이나 구성 선택이 있는 상품은 주문 전 선택한 옵션도 확인해 주세요.',
  },
  {
    category: '사용·관리',
    title: '식기세척기나 전자레인지에 사용해도 되나요?',
    answer: '광주요 글로벌 공식몰의 도자기 관리 안내에는 전자레인지와 식기세척기 사용이 가능하다고 나와 있습니다. 제품별 상세 안내에 별도 제한이 있으면 그 안내를 우선해 주세요. 직화·쿡탑·오븐 사용과 급격한 온도 변화는 피해주세요.',
  },
  {
    category: '사용·관리',
    title: '도자기 그릇은 어떻게 세척하고 보관하나요?',
    answer: '부드러운 스펀지에 중성세제를 묻혀 세척하고, 거친 수세미나 금속 수세미는 피해주세요. 세척 후에는 물기를 충분히 말린 뒤 보관해 주세요. 뜨거운 그릇을 찬물에 바로 담그는 등 급격한 온도 변화는 피해주세요.',
  },
]

export function Faq() {
  const [params] = useSearchParams()
  const questionId = params.get('question')
  const requestedQuestion = questionId ? questions.find(question => question.id === questionId) : undefined
  const categoryParam = params.get('category')
  const requestedCategory = requestedQuestion?.category ?? (categories.includes(categoryParam) ? categoryParam : categories[0])
  const requestedTitle = requestedQuestion?.title ??
    questions.find(question => requestedCategory === categories[0] || question.category === requestedCategory)?.title ?? null
  const [category, setCategory] = useState(requestedCategory)
  const [search, setSearch] = useState('')
  const [keyword, setKeyword] = useState('')
  const [expanded, setExpanded] = useState(requestedTitle)
  const input = useRef(null)

  useEffect(() => {
    setCategory(requestedCategory)
    setSearch('')
    setKeyword('')
    setExpanded(requestedTitle)
  }, [requestedCategory, requestedTitle])

  const matches = questions.filter((question) => {
    const matchesCategory = category === categories[0] || category === question.category
    return matchesCategory && question.title.toLowerCase().includes(keyword.toLowerCase())
  })

  function clearSearch() {
    setSearch('')
    setKeyword('')
    setExpanded(category === categories[0] ? questions[0].title : null)
    input.current?.focus()
  }

  function submitSearch(event) {
    event.preventDefault()
    setKeyword(search.trim())
    setExpanded(null)
  }

  return (
    <main className="notice-page faq-page">
      <CommunityBreadcrumb current="FAQ" />

      <h1 className="notice-title">자주 찾는 질문</h1>

      <div className="notice-tabs" aria-label="FAQ 분류">
        {categories.map((option) => (
          <button
            key={option}
            type="button"
            className={category === option ? 'active' : ''}
            aria-pressed={category === option}
            onClick={() => {
              setCategory(option)
              setExpanded(option === categories[0] && !keyword ? questions[0].title : null)
            }}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="notice-search notice-search-panel">
        <form className="notice-search-form" onSubmit={submitSearch}>
          <input
            ref={input}
            type="search"
            placeholder="텍스트를 입력해주세요"
            aria-label="FAQ 검색"
            value={search}
            onChange={(event) => {
              if (event.target.value) setSearch(event.target.value)
              else clearSearch()
            }}
          />
          
            <button
              type="button"
              className="faq-search-clear-button"
              aria-label="검색어 지우기"
              onClick={clearSearch}
            >
              <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAOdEVYdFNvZnR3YXJlAEZpZ21hnrGWYwAAAdRJREFUeAHtVjtuwkAQHRsXlI4oQKJxhARtKkqCb5DcgJyA3CDiBuEE4QbJDUzgArTQhAYJChToaMB5Y9mK8Wd3vSnjJ1leecczb+fN7C5RiRL/HQZpwvM8u1qt2jw+nU4H13UPpIFCBDioZVlD3/f7/CSmF4ZhjM/n8xRk1oou1QnMZrMHBH3D0JaYrkFk1Ov1JqQAU8VoPp+/IPi7QnCGw0T5HwVbeQaw8kG48sK4XC6PkOODdAlAc8c0TQ9Dh/RwAIlbUYEKJahUKv1k8G63S61WK2Xb6XSCuQRsLOCZBBASQOqHyW/H45GazSa12+2r4PV6nfb7fcoHCvKeBMiVgFsO7L+z5qKA2+2WAwTj3W5Hy+Uy0xdkuMmTwaJ85FZ8FKjRaARvUfCYr0wCSm0oA6QiXYgykFu5kQS8ckaUidVqVdhXbgZYM+g7TX7nDohrzg+PmUS8MGNYaLchUvuZ/Far1VKa83iz2ZBtp8sGBTgmAWQbEXfCF6ltwVlYg4ArOpyEGeDUwcETaQL/jmQno7QLeC9nR1QQYfCJzE75OIYcA8jBJ5wjMQ2yJjuEChMISTh49UGEt+i7K0foGFxGuGhfi9yO/nQlo9/i1L6SlShR4gfg/M1pnj81lgAAAABJRU5ErkJggg==" alt="" width="32" height="32" />
            </button>

          <button type="submit" aria-label="검색">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="7" />
              <path d="M16 16L22 22" />
            </svg>
          </button>
        </form>
      </div>

      <section className="faq-list" aria-label="질문 목록">
        <div className="faq-columns" aria-hidden="true">
          <span>구분</span>
          <span>제목</span>
        </div>
        {matches.length === 0 && <p className="faq-empty" role="status">검색결과가 없습니다.</p>}
        {matches.map((question) => {
          const isOpen = expanded === question.title
          const answerId = 'faq-answer-' + questions.indexOf(question)
          return (
            <div className="faq-entry" key={question.title}>
              <button
                type="button"
                className="faq-question"
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => setExpanded(isOpen ? null : question.title)}
              >
                <span>{question.category}</span>
                <span>{question.title}</span>
                <img src="/images/header-footer/chevron-down.svg" alt="" width="24" height="24" />
              </button>
              <p id={answerId} className="faq-answer" hidden={!isOpen}>
                {question.answer ?? '등록된 답변이 없습니다.'}
              </p>
            </div>
          )
        })}
      </section>

      {matches.length > 0 && (
        <nav className="notice-pagination" aria-label="FAQ 페이지">
          <button type="button" aria-label="이전 페이지" disabled>‹</button>
          <button type="button" className="active" aria-current="page">1</button>
          <button type="button" aria-label="다음 페이지" disabled>›</button>
        </nav>
      )}
    </main>
  )
}

import { useState, useRef, useEffect } from 'react'
import { BrandHeading, BrandPhoto, BrandListing } from './BrandCommon'
import { Link } from 'react-router-dom'

const journal = '/images/brand/journal/'
const stories = [
  ['DESIGN', '소리잔, 한 잔에 담긴 울림', '마상배에서 시작된 소리와 쓰임의 이야기', 'journal-01.png'],
  ['DESIGN', '한결, 삼베의 결을 담다', '전통 직물의 섬세한 결을 담은 도자', 'journal-02.png'],
  ['DESIGN', '구슬잔, 작은 구슬의 즐거움', '그릇을 사용하는 순간에 발견하는 색과 형태의 즐거움', 'journal-03.png'],
  ['DESIGN', '미각, 선과 면의 아름다움', '절제된 형태와 빛에 따라 달라지는 도자의 표정', 'journal-04.png'],
  ['DESIGN', '백합, 자연에서 얻은 곡선', '부드러운 곡선과 일상의 쓰임을 살펴보세요', 'journal-05.png'],
  ['CRAFT', '흙과 손, 불이 만드는 깊이', '성형과 유약, 소성으로 이어지는 도자 제작의 과정', 'journal-06.png'],
  ['CRAFT', '오름가마에 남은 시간', '오래된 가마와 광주요가 이어온 도자문화의 기억', 'journal-07.png'],
  ['LIVING', '그릇으로 완성하는 우리 식탁', '음식과 그릇이 어우러지는 일상의 풍경', 'journal-08.png'],
  ['DESIGN', '산수화, 식탁 위에 펼쳐진 풍경', '이천의 산과 능선을 닮은 유려한 곡선의 아름다움', 'journal-09.png'],
].map(([category, title, description, image], i) => ({
  id: i + 1,
  category,
  title,
  description,
  image: journal + image,
  views: [1250, 980, 1820, 760, 1420, 620, 840, 1120, 540][i],
  likes: [85, 120, 76, 42, 150, 38, 64, 92, 28][i],
}))

const featured = [
  {
    id: 'surface',
    category: 'CRAFT',
    title: '흙에서 피어난 우리의 빛깔',
    description: '흙과 유약, 불의 온도가 만나 완성되는 저마다의 빛깔. 한국 도자에 깃든 깊고 은은한 색의 이야기를 만나보세요.',
    image: journal + 'banner-01.png',
  },
  {
    id: 'wolbaek',
    category: 'DESIGN',
    title: '월백, 달빛을 닮은 흰 그릇',
    description: '가마에서 발견한 미완의 표면을 새로운 미감으로 풀어낸 월백. 은은한 반무광과 순백의 감각을 만나보세요.',
    image: journal + 'banner-02.png',
  },
  {
    id: 'living',
    category: 'LIVING',
    title: '한 잔에 깃든 우리의 풍류',
    description: '술을 담는 그릇에서 함께하는 순간의 멋까지. 한국의 음주 문화와 그 안에 담긴 도자의 가치를 들여다봅니다.',
    image: journal + 'banner-03.png',
  },
]
const categories = ['ALL STORIES', 'DESIGN', 'CRAFT', 'LIVING']

export const Journal = () => {
  const [slide, setSlide] = useState(1)
  const [direction, setDirection] = useState(0)
  const moving = useRef(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const finishMove = () => {
    if (!moving.current) return
    clearTimeout(timer.current)
    moving.current = false
    setSlide(i => (i + movingDelta.current + featured.length) % featured.length)
    setDirection(0)
  }
  const movingDelta = useRef(0)
  const [category, setCategory] = useState(categories[0])
  const [sort, setSort] = useState('latest')
  const [page, setPage] = useState(1)
  const swipeStart = useRef(null)
  const mouseDrag = useRef(null)
  const [dragOffset, setDragOffset] = useState(null)
  const suppressClick = useRef(false)
  const onTouchStart = e => {
    if (e.touches.length !== 1) { swipeStart.current = null; return }
    suppressClick.current = false
    const { clientX, clientY } = e.touches[0]
    swipeStart.current = { x: clientX, y: clientY }
  }
  const onTouchEnd = e => {
    const start = swipeStart.current
    swipeStart.current = null
    if (!start || !e.changedTouches.length) return
    const { clientX, clientY } = e.changedTouches[0]
    const dx = clientX - start.x
    const dy = clientY - start.y
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      suppressClick.current = true
      move(dx < 0 ? 1 : -1)
    }
  }
  const move = delta => {
    if (moving.current || !delta) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSlide(i => (i + delta + featured.length) % featured.length)
      return
    }
    moving.current = true
    movingDelta.current = delta
    setDirection(delta)
    timer.current = setTimeout(finishMove, 950)
  }
  const [heroFocused, setHeroFocused] = useState(false)
  const [heroHovered, setHeroHovered] = useState(false)
  const autoMove = useRef(move)
  useEffect(() => { autoMove.current = move })
  useEffect(() => {
    if (direction || heroFocused || heroHovered || dragOffset !== null) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let autoplay
    const schedule = () => {
      clearInterval(autoplay)
      if (document.hidden || motion.matches) return
      autoplay = setInterval(() => {
        if (!moving.current && !mouseDrag.current && !swipeStart.current) {
          autoMove.current(1)
        }
      }, 5000)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    motion.addEventListener('change', schedule)
    return () => {
      clearInterval(autoplay)
      document.removeEventListener('visibilitychange', schedule)
      motion.removeEventListener('change', schedule)
    }
  }, [slide, direction, heroFocused, heroHovered, dragOffset])
  const onMouseDragStart = e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    suppressClick.current = false
    if (moving.current) return
    mouseDrag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false }
  }
  const onMouseDrag = e => {
    const drag = mouseDrag.current
    if (!drag || drag.id !== e.pointerId || !(e.buttons & 1)) return
    const dx = e.clientX - drag.x
    if (!drag.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(e.clientY - drag.y)) return
      drag.active = true
      suppressClick.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    setDragOffset(dx)
  }
  const finishMouseDrag = (e, advance = false) => {
    const drag = mouseDrag.current
    if (!drag || drag.id !== e.pointerId) return
    mouseDrag.current = null
    setDragOffset(null)
    const dx = e.clientX - drag.x
    if (advance && drag.active && Math.abs(dx) >= 45) move(dx < 0 ? 1 : -1)
  }
  const goTo = i => {
    if (i === slide) return
    move((i - slide + featured.length) % featured.length === 1 ? 1 : -1)
  }
  const filtered = stories.filter(item =>
    category === 'ALL STORIES' || item.category === category)

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case 'popular':
        return b.likes - a.likes

      case 'views':
        return b.views - a.views

      case 'latest':
      default:
        return a.id - b.id
    }
  })


  return <main className="brand-page brand-journal">
    <BrandHeading title="매거진" />
    <section className="brand-featured" aria-label="추천 매거진"
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHeroHovered(true) }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') setHeroHovered(false) }}
      onFocus={e => { if (e.target.matches(':focus-visible')) setHeroFocused(true) }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHeroFocused(false) }}>
      <div className="brand-featured__track" data-dragging={dragOffset !== null ? true : undefined}
        style={{
          transform: `translateX(calc(-50% - ${direction} * (var(--slide-width) + var(--slide-gap)) + ${dragOffset ?? 0}px))`,
          transition: direction ? 'transform 850ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
        onTransitionEnd={e => {
          if (e.target === e.currentTarget && e.propertyName === 'transform') finishMove()
        }}
        onPointerDown={onMouseDragStart} onPointerMove={onMouseDrag}
        onPointerUp={e => finishMouseDrag(e, true)}
        onPointerCancel={finishMouseDrag} onLostPointerCapture={finishMouseDrag}
        onPointerLeave={e => { if (!mouseDrag.current?.active) finishMouseDrag(e) }}
        onDragStart={e => e.preventDefault()}
        onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
        onTouchCancel={() => { swipeStart.current = null }}
        onClickCapture={e => {
          if (suppressClick.current && e.detail !== 0) {
            suppressClick.current = false
            e.preventDefault()
            e.stopPropagation()
          }
        }}>{[-2, -1, 0, 1, 2].map(offset => {
        const item = featured[(slide + offset + featured.length) % featured.length]
        return <article key={offset} className="brand-featured__slide" style={{ flexShrink: 0, pointerEvents: offset === 0 && !direction ? undefined : 'none' }} aria-hidden={offset !== 0}>
          <div className="brand-featured__image">
            <BrandPhoto key={item.image} src={item.image} fallback={item.fallback} />
          </div>
          <div className="brand-featured__copy">
            <span>FEATURED STORY / {item.category}</span>
            <h2>{item.title}</h2><p>{item.description}</p>
            <Link
              to={`/brand/journal/${item.id}`}
              className="brand-featured__more"
              tabIndex={offset === 0 ? 0 : -1}
            >
              이야기 읽기
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </article>
      })}
      </div>
      <button className="brand-featured__prev"
        type="button"
        disabled={!!direction} onClick={() => move(-1)} aria-label="이전 추천 이야기">
        <img src="/images/icon/promotion-arrow.svg" alt="" />
      </button>
      <button className="brand-featured__next"
        type="button"
        disabled={!!direction} onClick={() => move(1)} aria-label="다음 추천 이야기">
        <img src="/images/icon/promotion-arrow.svg" alt="" />
      </button>
      <nav className="brand-featured__pagination" aria-label="추천 이야기 선택">
        {featured.map((item, i) => (
          <button key={item.id} type="button"
            aria-label={`${i + 1}번째 추천 이야기`}
            disabled={!!direction}
            aria-current={slide === i ? 'true' : undefined}
            onClick={() => goTo(i)} />
        ))}
      </nav>
    </section>
    <BrandListing items={sorted} page={page} setPage={setPage}
      sort={sort} setSort={setSort} options={[['latest', '최신순'], ['popular', '인기순'], ['views', '조회순']]} unit="stories">
      <nav className="brand-tabs" aria-label="매거진 분류">{categories.map(c =>
        <button
          type="button" key={c} aria-pressed={c === category}
          onClick={() => { setCategory(c); setPage(1) }}>{c}</button>)}
      </nav>
    </BrandListing>
  </main>
}

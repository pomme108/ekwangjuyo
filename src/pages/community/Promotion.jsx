import { CommunityBreadcrumb } from './CommunityBreadcrumb'
import { useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import './scss/promotion.scss'

export const promotions = [
    { id: 'holiday', title: '2026 홀리데이', date: '2026-11-25', image: 'holiday.png' },
    { id: 'jeobi', title: '접이 시리즈 런칭, 한복 저고리 깃의 선을 담다.', date: '2026-11-05', image: 'event-27127.jpg' },
    { id: 'chusseok-leaflet', title: '2026년 추석 리플렛', date: '2026-08-21', image: 'event-26940.jpg' },
    { id: 'chuseok-gift', title: '2026년 광주요 추석 기프트전', date: '2026-08-20', image: 'event-26939.jpg' },
    { id: '26912', title: '목부용 담화 淡花 런칭', date: '2026-08-13', image: 'event-26912.jpg' },
    { id: '26502', title: '2026 온라인 도자축제 사전공지', date: '2026-07-10', image: 'event-26502.jpg' },
    { id: '26495', title: '2026 온라인 도자축제★', date: '2026-07-03', image: 'event-26495.jpg' },
    { id: '26485', title: '2026 온라인 도자축제', date: '2026-06-26', image: 'event-26485.jpg' },
    { id: '26473', title: '선 시리즈 런칭 프로모션', date: '2026-06-10', image: 'event-26473.jpg' },
    { id: '26380', title: '2026년 가정의 달', date: '2026-04-16', image: 'event-26380.jpg' },
    { id: '26334', title: '여울잔 출시', date: '2026-03-30', image: 'event-26334.jpg' },
    { id: '26322', title: '광주요 도자축제 프로모션페이지_♥', date: '2026-03-25', image: 'event-26322.jpg' },
    { id: '26321', title: '광주요 도자축제 프로모션페이지_★', date: '2026-03-25', image: 'event-26321.jpg' },
    { id: '26278', title: '\'미각 색 시리즈\' 신규 컬러 출시', date: '2026-02-27', image: 'event-26278.jpg' },
    { id: '26106', title: '2026 붉은 말과 함께 여는 새해의 선물', date: '2025-12-29', image: 'event-26106.jpg' },
    { id: '26105', title: '2026 붉은 말과 함께 여는 새해의 선물(공통)', date: '2025-12-29', image: 'event-26105.jpg' },
    { id: '26059', title: 'Happy Holidays! 광주요 연말 기획전', date: '2025-11-28', image: 'event-26059.jpg' },
    { id: '26048', title: '신세계 X 광주요 담 시리즈 특별 LIVE 프로모션', date: '2025-11-14', image: 'event-26048.jpg' },
]
const tabletViewport = '(744px <= width <= 1024px)'
const isTabletViewport = () => window.matchMedia(tabletViewport).matches

function subscribeToViewport(onChange) {
    const query = window.matchMedia(tabletViewport)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
}

export const Promotion = () => {
    const isTablet = useSyncExternalStore(subscribeToViewport, isTabletViewport, () => false)
    const [firstItem, setFirstItem] = useState(0)
    const pageSize = isTablet ? 8 : 9
    const pageCount = Math.ceil(promotions.length / pageSize)
    const page = Math.floor(firstItem / pageSize) + 1
    const start = (page - 1) * pageSize
    const setPage = number => setFirstItem((number - 1) * pageSize)
    const visiblePromotions = promotions.slice(start, start + pageSize)
    return (
        <main className="promotion-page">
            <CommunityBreadcrumb current="프로모션" />

            <h1 className="promotion-page__title">프로모션</h1>

            <div className="promotion-page__grid">
                {visiblePromotions.map(({ id, title, date, image }) => (
                    <article className="promotion-card" key={id}>
                        <Link className="promotion-card__link" to={`/community/promotion/${id}`}>
                            <div className="promotion-card__image">
                                <img src={`/images/community/promotion/${image}`} alt="" />
                            </div>

                            <div className="promotion-card__meta">
                                <span>EVENT</span>
                                <time dateTime={date}>{date.replaceAll('-', '.')}</time>
                            </div>
                            <div className="promotion-card__heading">
                                <h2 className="promotion-card__title">{title}</h2>
                                <span aria-hidden="true">↗</span>
                            </div>
                        </Link>
                    </article>
                ))}
            </div>
            {pageCount > 1 && (
                <nav className="promotion-page__pagination" aria-label="프로모션 페이지">
                    <button className="promotion-page__pagination-arrow" type="button" aria-label="이전 페이지" disabled={page === 1} onClick={() => setPage(page - 1)}>‹</button>
                    {Array.from({ length: pageCount }, (_, index) => {
                        const number = index + 1

                        return (
                            <button
                                key={number}
                                type="button"
                                aria-current={page === number ? 'page' : undefined}
                                onClick={() => setPage(number)}
                            >
                                {number}
                            </button>
                        )
                    })}
                    <button className="promotion-page__pagination-arrow" type="button" aria-label="다음 페이지" disabled={page === pageCount} onClick={() => setPage(page + 1)}>›</button>
                </nav>
            )}
        </main>
    )
}

import { Link } from 'react-router-dom'
import { CommunityBreadcrumb } from './CommunityBreadcrumb'
import './scss/promotion-holiday.scss'

export const PromotionArticleLayout = ({ item, previous, next, children }) => (
  <main className={`promotion-holiday${item.id === 'holiday' ? ' promotion-holiday--holiday' : ''}`}>
    <CommunityBreadcrumb current="프로모션" />
    <article>
      <header className="promotion-holiday__heading">
        {item.id === 'holiday' && <p className="promotion-holiday__category">EVENT</p>}
        <h1>{item.title}</h1>
        <time dateTime={item.date}>{item.date.replaceAll('-', '.')}</time>
      </header>
      {children}
    </article>

    <nav className="promotion-holiday__nav" aria-label="프로모션 게시글">
      {previous ? <Link to={`/community/promotion/${previous.id}`}>← 이전 소식</Link> : <span aria-disabled="true">← 이전 소식</span>}
      <Link to="/community/promotion">목록으로</Link>
      {next ? <Link to={`/community/promotion/${next.id}`}>다음 소식 →</Link> : <span aria-disabled="true">다음 소식 →</span>}
    </nav>
  </main>
)

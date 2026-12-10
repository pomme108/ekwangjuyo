import { Link } from 'react-router-dom'
import './scss/community-breadcrumb.scss'

export const CommunityBreadcrumb = ({ current }) => (
  <nav className="community-breadcrumb" aria-label="현재 위치">
    <Link to="/">홈</Link>
    <span aria-hidden="true">/</span>
    <span>커뮤니티</span>
    <span aria-hidden="true">/</span>
    <strong aria-current="page">{current}</strong>
  </nav>
)

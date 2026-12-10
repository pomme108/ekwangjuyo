import { CommunityBreadcrumb } from './CommunityBreadcrumb'

import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { noticeCategories, noticeData } from './notice-data'
import './scss/notice.scss'

export const Notice = () => {
  const { noticeId } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const article = noticeData.find((item) => String(item.id) === noticeId)
  const [selectedCategory, setCategory] = useState(
    noticeCategories.includes(state?.category) ? state.category : '배송안내'
  )
  const [search, setSearch] = useState(state?.keyword ?? '')
  const [keyword, setKeyword] = useState(state?.keyword ?? '')
  const category = article?.category ?? selectedCategory
  const [currentPage, setCurrentPage] = useState(1)

  const searchInput = useRef(null)
  const itemsPerPage = 10

  const tabDrag = useRef(null)

  function startTabDrag(event) {
    const tabs = event.currentTarget
    if (event.pointerType !== 'mouse' || event.button !== 0 ||
      !window.matchMedia('(width < 744px)').matches ||
      tabs.scrollWidth <= tabs.clientWidth) return

    tabDrag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: tabs.scrollLeft,
    }
  }

  function moveTabDrag(event) {
    const drag = tabDrag.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const tabs = event.currentTarget
    const distance = event.clientX - drag.startX
    if (!tabs.hasPointerCapture(event.pointerId)) {
      if (Math.abs(distance) < 5) return
      tabs.setPointerCapture(event.pointerId)
    }
    tabs.scrollLeft = drag.scrollLeft - distance
  }

  function stopTabDrag() {
    tabDrag.current = null
  }

  // 카테고리 및 검색 필터
  const filteredData = noticeData.filter((item) => {
    return (
      item.category === category &&
      item.title.toLowerCase().includes(keyword.toLowerCase())
    )
  })

  // 페이지네이션
  const totalPages = Math.max(
    1,
    Math.ceil(filteredData.length / itemsPerPage)
  )

  const startIndex = (currentPage - 1) * itemsPerPage

  const currentData = filteredData.slice(startIndex, startIndex + itemsPerPage)

  const hasNoSearchResults = Boolean(keyword) && filteredData.length === 0

  // 카테고리 변경
  const handleCategory = (value) => {
    if (article) {
      navigate('/community', { state: { category: value } })
      return
    }

    setCategory(value)
    setCurrentPage(1)
    setSearch('')
    setKeyword('')
  }

  const clearSearch = () => {
    setSearch('')
    setKeyword('')
    setCurrentPage(1)
    searchInput.current?.focus()
  }

  // 검색
  const handleSearch = (e) => {
    e.preventDefault()
    const query = search.trim()
    if (article) {
      navigate('/community', { state: { category, keyword: query } })
      return
    }

    setKeyword(query)
    setCurrentPage(1)
  }

  if (noticeId && !article) return <Navigate to="/community" replace />

  const pageClass = article ? ' notice-page--detail' : hasNoSearchResults ? ' notice-page--no-results' : ''

  return (
    <section className={`notice-page${pageClass}`}>

      {/* 현재 페이지 위치 */}
      <CommunityBreadcrumb current="공지사항" />

      {/* 페이지 제목 */}
      <h1 className="notice-title">공지사항</h1>

      {/* 카테고리 */}
      <div
        className="notice-tabs"
        onPointerDown={startTabDrag}
        onPointerMove={moveTabDrag}
        onPointerUp={stopTabDrag}
        onPointerCancel={stopTabDrag}
        onLostPointerCapture={stopTabDrag}
        onPointerLeave={event => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) stopTabDrag()
        }}
      >
        {noticeCategories.map((item) => (
          <button
            type="button"
            key={item}
            className={category === item ? 'active' : ''}
            onClick={() => handleCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* 검색 영역 */}
      <div className="notice-search">
        <div className="notice-search-panel">
          <form
            className="notice-search-form"
            onSubmit={handleSearch}
          >
            <input
              ref={searchInput}
              type="search"
              placeholder="텍스트를 입력해주세요"
              aria-label="공지사항 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {(search || keyword) && (
              <button
                type="button"
                className="notice-search-clear"
                aria-label="검색어 지우기"
                onClick={clearSearch}
              >
                <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                  <circle cx="11" cy="11" r="9.17" fill="#c1c1c1" />
                  <path d="m8 8 6 6m0-6-6 6" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
            )}

            <button type="submit" aria-label="검색">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="10.5" cy="10.5" r="7" />
                <path d="M16 16L22 22" />
              </svg>
            </button>
          </form>
        </div>
      </div>

      {article ? (
        <article className="notice-detail">
          <header className="notice-detail-heading">
            <time dateTime={article.date}>{article.date}</time>
            <h2>{article.title}</h2>
          </header>
          <div className="notice-detail-body">
            {(article.images ?? (article.image ? [article.image] : [])).map((image, index) => (
              <img key={image} src={image} alt={`${article.title} 안내 이미지 ${index + 1}`} style={{ maxWidth: '100%', height: 'auto' }} />
            ))}
            {article.body ? (
              article.body.map((paragraph, index) => (
                <p key={paragraph}>{index === 1 ? <strong>{paragraph}</strong> : paragraph}</p>
              ))
            ) : !article.image && !article.images?.length && <p>등록된 본문이 없습니다.</p>}
          </div>
          <div className="notice-detail-actions">
            <Link to="/community" state={{ category }}>목록으로</Link>
          </div>
        </article>
      ) : (
        <>
          {/* 게시글 목록 */}
          <div className="notice-list">
            <table className="notice-table">
              <colgroup>
                <col className="notice-col-number" />
                <col />
                <col className="notice-col-date" />
              </colgroup>

              <thead>
                <tr>
                  <th>구분</th>
                  <th>제목</th>
                  <th>작성일</th>
                </tr>
              </thead>

              <tbody>
                {currentData.length > 0 ? (
                  currentData.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.category}
                      </td>

                      <td className="notice-item-title">
                        <Link to={`/community/notice/${item.id}`}>{item.title}</Link>
                      </td>

                      <td>{item.date}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="notice-empty">
                      {hasNoSearchResults ? '검색결과가 없습니다.' : '등록된 게시글이 없습니다.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* 페이지네이션 */}
          {!hasNoSearchResults && (
            <div className="notice-pagination">
              <button
                type="button"
                aria-label="이전 페이지"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                ‹
              </button>

              {Array.from({ length: totalPages }, (_, index) => (
                <button
                  type="button"
                  key={index + 1}
                  className={currentPage === index + 1 ? 'active' : ''}
                  onClick={() => setCurrentPage(index + 1)}
                >
                  {index + 1}
                </button>
              ))}

              <button
                type="button"
                aria-label="다음 페이지"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                ›
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'

export function BrandHeading({ title }) {
  return <div className="brand-inner brand-heading">
    <nav className="brand-breadcrumb" aria-label="현재 위치">
      <Link to="/">홈</Link>
      <span>/</span>
      <Link to="/brand/about">브랜드</Link>
      <span>/</span>
      <span aria-current="page">{title}</span>
    </nav>
    <h1>{title}</h1>
  </div>
}

export function BrandPhoto({ src, fallback, alt = '' }) {
  const [failed, setFailed] = useState(false)
  if (failed && !fallback)
    return <div className="brand-image-placeholder" aria-label="이미지 준비 중">IMAGE</div>
  return <img key={src} src={failed && fallback ? fallback : src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
}

export function BrandSort({ options, value, onChange, count, unit }) {
  return <div className="brand-sort"><div>{options.map(([id, label]) =>
    <button
      key={id}
      type="button"
      aria-pressed={value === id}
      onClick={() => onChange(id)}>{label}</button>)}
  </div>
    <p aria-live="polite">
      <strong>{count}</strong> {unit}
    </p>
  </div>
}

export function BrandPagination({ page, total, onChange }) {
  if (!total) return null
  return <nav className="brand-pagination" aria-label="페이지 이동">
    <button
      type="button"
      disabled={page === 1}
      onClick={() => onChange(page - 1)}
      aria-label="이전 페이지">‹</button>
    {Array.from({ length: total }, (_, i) =>
      <button
        type="button"
        key={i}
        aria-current={page === i + 1 ? 'page' : undefined}
        onClick={() => onChange(i + 1)}>{i + 1}</button>
    )}
    <button
      type="button"
      disabled={page === total}
      onClick={() => onChange(page + 1)}
      aria-label="다음 페이지">›</button>
  </nav>
}

export function BrandCard({ item, news = false }) {
  const detailId = item.slug ?? item.id

  const detailPath = news
    ? `/brand/news/${detailId}`
    : `/brand/journal/${detailId}`

  return (
    <article className={`brand-card${news ? ' brand-card--news' : ''}`}>
      <Link to={detailPath} className="brand-card__link">

        <div className="brand-card__image">
          <BrandPhoto
            src={item.image}
            fallback={item.fallback}
            alt={item.title}
          />
        </div>

        <div className="brand-card__meta">
          <span>{item.category}</span>
          {news && <time>{item.date}</time>}
        </div>

        <div className="brand-card__title">
          <h2>{item.title}</h2>
          <span aria-hidden="true">↗</span>
        </div>

        {!news && <p>{item.description}</p>}

      </Link>
    </article>
  )
}

export function BrandPreview({ item, onClose }) {
  if (!item) return null
  return <div className="brand-preview" role="presentation" onClick={onClose}><section role="dialog" aria-modal="true" aria-label={item.title} onClick={e => e.stopPropagation()} onKeyDown={e => { if (e.key === 'Escape') onClose() }}>
    <button
      type="button"
      autoFocus
      className="brand-preview__close"
      onClick={onClose} aria-label="닫기">×</button>
    <div className="brand-preview__image">
      <BrandPhoto src={item.image} fallback={item.fallback} />
    </div>
    <span>{item.category}</span>
    <h2>{item.title}</h2>
    {item.date && <p>{item.date}</p>}
    <p>{item.description || '상세 콘텐츠 준비 중입니다.'}

    </p>
  </section>
  </div>
}

// Mobile pagination follows the same breakpoint as brand.scss.
export function useBrandPageSize() {
  const getPageSize = () => {
    if (window.innerWidth <= 767) return 3
    if (window.innerWidth <= 1024) return 4
    return 9
  }

  const [pageSize, setPageSize] = useState(getPageSize)

  useEffect(() => {
    const handleResize = () => {
      setPageSize(getPageSize())
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return pageSize
}

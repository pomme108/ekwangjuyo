import { useEffect, useState } from 'react'
export function useProductWidth() {
  const [width, setWidth] = useState(() => typeof window === 'undefined' ? 1920 : window.innerWidth)
  useEffect(() => {
    const update = () => setWidth(window.innerWidth)
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return width
}
export function ProductPagination({page, count, onPage}) {
  if (count <= 1) return null
  return <nav className="dinnerware-sets__pagination product-pagination" aria-label="상품 목록 페이지">
    <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="이전 페이지">‹</button>
    {Array.from({length: count}, (_, i) => i + 1).map(n => <button key={n} type="button" aria-current={page === n ? 'page' : undefined} onClick={() => onPage(n)}>{n}</button>)}
    <button type="button" disabled={page >= count} onClick={() => onPage(page + 1)} aria-label="다음 페이지">›</button>
  </nav>
}

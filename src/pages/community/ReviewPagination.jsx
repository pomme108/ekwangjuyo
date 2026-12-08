export const ReviewPagination = ({ page, pageCount, onPageChange, label }) => {
  if (pageCount <= 1) return null

  const groupSize = 5
  const first = Math.floor((page - 1) / groupSize) * groupSize + 1
  const last = Math.min(first + groupSize - 1, pageCount)

  return (
    <nav className="review-pagination" aria-label={label}>
      <button type="button" aria-label="이전 페이지 묶음" disabled={first === 1}
        onClick={() => onPageChange(first - groupSize)}>‹</button>
      {Array.from({ length: last - first + 1 }, (_, index) => {
        const number = first + index
        return (
          <button key={number} type="button" aria-current={page === number ? 'page' : undefined}
            onClick={() => onPageChange(number)}>{number}</button>
        )
      })}
      <button type="button" aria-label="다음 페이지 묶음" disabled={last === pageCount}
        onClick={() => onPageChange(last + 1)}>›</button>
    </nav>
  )
}

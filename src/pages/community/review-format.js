const seoulDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
})
const dayMs = 86_400_000

export function maskAuthor(author) {
  if (!author || author === '비회원' || author.startsWith('네이버 페이 ')) return author
  const chars = Array.from(author)
  const firstMask = chars.indexOf('*')
  const visibleLength = Math.min(4, firstMask < 0 ? chars.length : firstMask)
  return chars.slice(0, visibleLength).join('') + '*'.repeat(Math.max(1, chars.length - visibleLength))
}

export function reviewAge(review, today) {
  const sourceDate = review.observedAge?.date ?? review.date
  if (!sourceDate) return ''
  const elapsed = (today - Date.parse(sourceDate)) / dayMs
  if (!Number.isFinite(elapsed)) return ''
  const days = Math.max(0, elapsed + (review.observedAge?.weeks ?? 0) * 7)
  if (days === 0) return '오늘 작성'
  if (days < 7) return days + '일 전 작성'
  return Math.floor(days / 7) + '주 전 작성'
}

export const reviewToday = () => Date.parse(seoulDate.format(new Date()))

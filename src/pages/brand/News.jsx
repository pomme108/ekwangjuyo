import { useState, useEffect } from 'react'
import { BrandHeading, BrandSort, BrandCard, BrandPagination, useBrandPageSize } from './BrandCommon'
import './scss/brand.scss'

// 시안에 표시된 9개 기사. 전용 이미지가 없으면 중립적인 이미지 자리만 표시합니다.
const news = [
  ['POP-UP / COLLABORATION', '2026.10.30', '결, 그리고 쓰임', 'popup'],
  ['STORE', '2026.10.02', '광주요 크래프트 판교점 오픈', 'pangyo'],
  ['FESTIVAL', '2026.03.30', '2026 광주요 도자 축제', 'festival'],
  ['POP-UP / COLLABORATION', '2026.04.20', '데우스와 광주요, 시작을 알리는 소리', 'deus'],
  ['STORE', '2025.05.22', "북촌 한옥마을 '아라리' 신규 오픈", 'arari'],
  ['COLLABORATION', '2024.11.01', '한결, 자연의 결을 담은 식탁', 'hangyeol'],
  ['MEDIA', '2024.10.26', '흑백요리사 속 광주요 담 시리즈', 'blackwhite'],
  ['FESTIVAL', '2022.04.30', '수광리 등요제', 'festival-2022'],
  ['COLLABORATION', '2022.02.03', 'BTS 홍매화 시리즈', 'bts'],
].map(([category, date, title, slug], i) => ({
  id: i + 1,
  slug,
  category,
  date,
  title,
  image: `/images/brand/news/news-${String(i + 1).padStart(2, '0')}.png`,
  views: [1250, 980, 1820, 760, 1420, 620, 840, 1120, 540][i],
}))
export const News = () => {
  const [sort, setSort] = useState('latest')

  const [page, setPage] = useState(1)
  const pageSize = useBrandPageSize()
  useEffect(() => { setPage(1) }, [pageSize])
  const items = [...news].sort((a, b) => {
    switch (sort) {
      case 'views':
        return b.views - a.views

      case 'latest':
      default:
        return b.date.localeCompare(a.date)
    }
  })

  const pageCount = Math.ceil(items.length / pageSize)
  const currentPage = Math.min(page, Math.max(1, pageCount))
  const visible = items.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  return <main className="brand-page brand-news">
    <BrandHeading title="뉴스" />
    <section className="brand-inner brand-list">
      <BrandSort
        options={[['latest', '최신순'],
        ['views', '조회순']
        ]}
        value={sort}
        onChange={v => {
          setSort(v)
          setPage(1)
        }}
        count={items.length}
        unit="news"
      />
      <div className="brand-grid">
        {visible.map(item => (
          <BrandCard
            key={item.id}
            item={item}
            news
          />
        ))}
      </div>
      <BrandPagination
        page={currentPage}
        total={pageCount}
        onChange={setPage} />
    </section>
  </main>
}

import './scss/product-intro.scss'

export const ProductIntro = ({ children, breadcrumb = '전체보기' }) => {
  return (
    <section className="product-intro">
      {/* 상단 배너 */}
      {children ?? (
        <div className="product-intro-banner">
          <h1>전체제품</h1>
        </div>
      )}

      {/* 현재 페이지 경로 */}
      <div className="product-breadcrumb">
        <span>홈</span>
        <span>/</span>
        <span>제품</span>
        <span>/</span>
        <span aria-current="page">{breadcrumb}</span>
      </div>
    </section>
  )
}
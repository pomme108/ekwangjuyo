import { Link } from 'react-router-dom'
import { classicItems, modernItems, collectionBanner } from './product-collections'
import { ProductIntro } from './ProductIntro'
import { ProductNav } from './ProductNav'
import './scss/product-collection.scss'

// 컬렉션 공통 카드
const CollectionCard = ({ item }) => {
  return (
    <Link className="collection-card" to={`/products/collection/${item.id}`}>
      <div className="collection-card-image">
        <img
          src={item.image}
          alt={item.name}
        />
      </div>

      <h4>{item.name}</h4>
    </Link>
  )
}

export const ProductCollection = () => {
  return (
    <main className="product-collection">

      {/* 상단 배너 */}
      <ProductIntro breadcrumb="컬렉션">
        <div
          className="product-intro-banner collection-banner"
          style={{
            backgroundImage: `url(${collectionBanner})`
          }}
        />
      </ProductIntro>

      {/* 카테고리 메뉴 */}
      <ProductNav />

      <div className="product-collection-inner">

        {/* 컬렉션 메인 제목 */}
        <div className="collection-title">
          <h2>컬렉션</h2>

          <p>
            전통의 깊이부터 현대의 감각까지,
            광주요가 담아낸 아름다움.
          </p>
        </div>

        {/* 클래식 시리즈 */}
        <section className="collection-section">

          <div className="collection-section-title">
            <h3>클래식 시리즈</h3>

            <p>
              광주요의 역사와 장인정신을 대표하는 라인.
              전통기법을 현대적으로 재해석하여 한국의
              전통과 역사를 계승하는 제품들을 선보입니다.
            </p>
          </div>

          <div className="collection-list">
            {classicItems.map((item) => (
              <CollectionCard
                key={item.id}
                item={item}
              />
            ))}
          </div>

        </section>

        {/* 모던 시리즈 */}
        <section className="collection-section">

          <div className="collection-section-title">
            <h3>모던 시리즈</h3>

            <p>
              광주요의 정체성을 바탕으로 현대적인
              감각과 일상의 쓰임을 담아낸 제품들을
              선보입니다.
            </p>
          </div>

          <div className="collection-list">
            {modernItems.map((item) => (
              <CollectionCard
                key={item.id}
                item={item}
              />
            ))}
          </div>

        </section>

      </div>
    </main>
  )
}
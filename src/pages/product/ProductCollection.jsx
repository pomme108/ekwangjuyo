import { ProductIntro } from './ProductIntro'
import { ProductNav } from './ProductNav'

import './scss/product-collection.scss'

// 클래식 시리즈
const classicItems = [
  {
    id: 'heritage',
    name: '헤리티지',
    image: '/images/product/collection/heritage.png'
  },
  {
    id: 'mokbuyong',
    name: '목부용문',
    image: '/images/product/collection/mokbuyong.png'
  },
  {
    id: 'mokdan',
    name: '목단문',
    image: '/images/product/collection/mokdan.png'
  },
  {
    id: 'zodiac',
    name: '십이지신',
    image: '/images/product/collection/zodiac.png'
  },
  {
    id: 'wonho',
    name: '원호',
    image: '/images/product/wonho.png'
  },
  {
    id: 'jinsa',
    name: '진사 [안녕인사동점 단독]',
    image: '/images/product/collection/jinsa.png'
  },
  {
    id: 'sipjangsaeng',
    name: '십장생문 3단 합',
    image: '/images/product/collection/sipjangsaeng.png'
  }
]

// 모던 시리즈
const modernItems = [
  {
    id: 'wolbaek',
    name: '월백',
    image: '/images/product/collection/wolbaek.png'
  },
  {
    id: 'hangyeol',
    name: '한결',
    image: '/images/product/collection/hangyeol.png'
  },
  {
    id: 'baekhap',
    name: '백합',
    image: '/images/product/collection/baekhap.png'
  },
  {
    id: 'migak',
    name: '미각',
    image: '/images/product/collection/migak.png'
  },
  {
    id: 'migak-color',
    name: '미각 색',
    image: '/images/product/collection/migak-color.png'
  },
  {
    id: 'dam',
    name: '담 시리즈',
    image: '/images/product/collection/dam.png'
  },
  {
    id: 'seon',
    name: '선 시리즈',
    image: '/images/product/collection/seon.png'
  },
  {
    id: 'su',
    name: '수 시리즈',
    image: '/images/product/collection/su.png'
  },
  {
    id: 'yeonhwa',
    name: '연화',
    image: '/images/product/collection/yeonhwa.png'
  },
  {
    id: 'hwajomun',
    name: '화조문',
    image: '/images/product/collection/hwajomun.png'
  },
  {
    id: 'jeobi',
    name: '접이',
    image: '/images/product/collection/jeobi.png'
  },
  {
    id: 'hwadam',
    name: '화담',
    image: '/images/product/collection/hwadam.png'
  },
  {
    id: 'gwiyal',
    name: '귀얄',
    image: '/images/product/collection/gwiyal.png'
  },
  {
    id: 'collaboration',
    name: '컬래버레이션',
    image: '/images/product/collection/collaboration.png'
  }
]

// 컬렉션 공통 카드
const CollectionCard = ({ item }) => {
  return (
    <article className="collection-card">
      <div className="collection-card-image">
        <img
          src={item.image}
          alt={item.name}
        />
      </div>

      <h4>{item.name}</h4>
    </article>
  )
}

export const ProductCollection = () => {
  return (
    <main className="product-collection">

      {/* 상단 배너 */}
      <ProductIntro />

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
import { useProductWidth, ProductPagination } from './ProductPagination'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { catalog } from './product-catalog-data'
import { collectionItems, classicItems } from './product-collections'
import { ProductCatalogCard } from './ProductCatalogCard'
import './scss/product-list.scss'
import './scss/product-collection.scss'

const has = (product, ids) =>
  ids.some(id => product.category_ids?.includes(id))

const filters = [
  ['all', '전체', () => true],
  ['set', '그릇세트', p => has(p, [767])],
  ['plate', '접시', p => has(p, [770])],
  ['cup', '잔/컵', p => has(p, [1110, 772, 497]) && !/다기|다관|주기/.test(p.name)],
  ['tea', '다기/주기', p => has(p, [1133, 495, 496]) || /다기|다관|주기/.test(p.name)],
  ['box', '합/절판', p => /합\s|절판|단 합/.test(p.name)],
  ['bowl', '볼', p => has(p, [768])],
  ['rice', '공기대접', p => has(p, [1108])],
  ['small', '종지', p => has(p, [1109])],
  ['side', '찬기', p => has(p, [769])],
  ['rest', '수저받침', p => has(p, [1134])],
  ['vase', '원호', p => has(p, [1177])],
  ['other', '기타/오브제', p => has(p, [776]) && !/합\s|절판|단 합/.test(p.name)],
]

const sorts = [
  ['new', '신상품순'],
  ['name', '상품명순'],
  ['low', '낮은 가격순'],
  ['high', '높은 가격순'],
  ['review', '리뷰순'],
]

const price = product => product.price > 0 ? product.price : Infinity

export const ProductCollectionList = () => {
  const width = useProductWidth()
  const { collection } = useParams()
  const [params, setParams] = useSearchParams()
  const item = collectionItems.find(candidate => candidate.id === collection)

  if (!item) {
    return (
      <main className="product-list">
        <p>존재하지 않는 컬렉션입니다.</p>
        <Link to="/products/collection">컬렉션 보기</Link>
      </main>
    )
  }

  const isHeritage = collection === 'heritage'
  const bannerImage = item.bannerImage || item.image

  const base = catalog.products.filter(product => {
    if (item.productIds?.length) {
      return item.productIds.includes(Number(product.id))
    }

    if (item.jsonId) {
      return product.category_ids?.includes(item.jsonId)
    }

    return false
  })

  const tabs = filters.filter(([, , test]) => base.some(test))
  const active = tabs.find(([id]) => id === params.get('filter')) || filters[0]
  const sort = params.get('sort') || 'new'

  const products = base.filter(active[2]).sort((a, b) => {
    switch (sort) {
      case 'name':
        return a.name.localeCompare(b.name, 'ko')
      case 'low':
        return price(a) - price(b)
      case 'high':
        return (b.price || 0) - (a.price || 0)
      case 'review':
        return Number(b.review_count ?? -1) - Number(a.review_count ?? -1) || b.id - a.id
      default:
        return b.id - a.id
    }
  })

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    next.set(key, value)
    if (key !== "page") next.delete("page")
    setParams(next)
  }

  const pageSize = width <= 1024 ? 12 : Math.max(1, products.length)
  const pageCount = Math.max(1, Math.ceil(products.length / pageSize))
  const page = Math.min(pageCount, Math.max(1, Number(params.get("page")) || 1))
  return (
    <main className="collection-detail">
      <div
        className={isHeritage
          ? 'collection-detail-banner collection-detail-banner--heritage'
          : 'collection-detail-banner'
        }
        style={isHeritage ? undefined : { backgroundImage: `url("${bannerImage}")` }}
        role="img"
        aria-label={`${item.name} 컬렉션`}
      />

      <div className="product-list collection-detail-inner">
        <nav className="product-list-breadcrumb" aria-label="현재 위치">
          <Link to="/">홈</Link>
          <span>/</span>
          <Link to="/products">제품</Link>
          <span>/</span>
          <Link to="/products/collection">
            {classicItems.includes(item) ? '클래식' : '모던'}
          </Link>
          <span>/</span>
          <span aria-current="page">{item.name}</span>
        </nav>

        <div className="product-list-title">
          <h1>{item.name}</h1>
        </div>

        <nav className="product-list-tabs" aria-label="상품 유형">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={active[0] === id}
              onClick={() => update('filter', id)}
            >
              {label}
            </button>
          ))}
        </nav>

        {active[0] === 'all' && (
          <div className="product-list-toolbar">
            <div className="product-list-sort">
              {sorts.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={sort === id}
                  onClick={() => update('sort', id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <p>
              <strong>{products.length}</strong> items
            </p>
          </div>
        )}

        <ul className="product-catalog-grid">
          {products.slice((page - 1) * pageSize, page * pageSize).map(product => (
            <ProductCatalogCard key={product.id} product={product} />
          ))}
        </ul>

        <ProductPagination page={page} count={pageCount} onPage={n => update("page", String(n))} />
        {!products.length && (
          <p className="product-list-empty">등록된 상품이 없습니다.</p>
        )}
      </div>
    </main>
  )
}
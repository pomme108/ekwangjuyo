
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { categoryItems } from './product-categories'
import { catalog } from './product-catalog-data'
import { ProductCatalogCard } from './ProductCatalogCard'
import './scss/product-list.scss'

const sorts = [
  ['new', '신상품순'],
  ['name', '상품명순'],
  ['low', '낮은 가격순'],
  ['high', '높은 가격순'],
  ['review', '리뷰순']
]

const price = p => p.price > 0 ? p.price : Infinity

export const ProductList = () => {
  const { category } = useParams()
  const [params, setParams] = useSearchParams()

  const item = categoryItems.find(c => c.id === category)
  const tabs = catalog.categories.filter(
    c => c.parent_id === item?.jsonId
  )

  const active = tabs.find(
    c => String(c.id) === params.get('filter')
  )

  const sort = params.get('sort') || 'new'

  const products = catalog.products.filter(p =>
    p.category_ids.includes(item?.jsonId) &&
    (
      !active ||
      p.category_ids.includes(active.id) ||
      (active.id === 780 && /4인/.test(p.name))
    )
  )

  products.sort((a, b) =>
    sort === 'name'
      ? a.name.localeCompare(b.name, 'ko')
      : sort === 'low'
        ? price(a) - price(b)
        : sort === 'high'
          ? (b.price || 0) - (a.price || 0)
          : sort === 'review'
            ? (
                Number(b.review_count ?? -1) -
                Number(a.review_count ?? -1) ||
                b.id - a.id
              )
            : b.id - a.id
  )

  const update = (key, value) => {
    const next = new URLSearchParams(params)

    value
      ? next.set(key, value)
      : next.delete(key)

    setParams(next)
  }

  if (!item) return (
    <main className="product-list">
      <p>존재하지 않는 카테고리입니다.</p>
      <Link to="/products">전체 제품 보기</Link>
    </main>
  )

  return (
    <main className="product-list">
      <nav
        className="product-list-breadcrumb"
        aria-label="현재 위치"
      >
        <Link to="/">홈</Link>
        <span>/</span>
        <Link to="/products">제품</Link>
        <span>/</span>
        <span aria-current="page">{item.name}</span>
      </nav>

      <div className="product-list-title">
        <h1>{item.name}</h1>
      </div>

      {tabs.length > 0 && (
        <nav
          className="product-list-tabs"
          aria-label="하위 카테고리"
        >
          {tabs.map(tab => (
            <button
              key={tab.id}
              aria-pressed={active?.id === tab.id}
              onClick={() =>
                update(
                  'filter',
                  active?.id === tab.id ? '' : String(tab.id)
                )
              }
            >
              {tab.name}
            </button>
          ))}
        </nav>
      )}

      <div className="product-list-toolbar">
        <div className="product-list-sort">
          {sorts.map(([id, label]) => (
            <button
              key={id}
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

      <ul className="product-catalog-grid">
        {products.map(product => (
          <ProductCatalogCard
            key={product.id}
            product={product}
          />
        ))}
      </ul>

      {!products.length && (
        <p className="product-list-empty">
          등록된 상품이 없습니다.
        </p>
      )}
    </main>
  )
}

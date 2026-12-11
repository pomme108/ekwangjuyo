import { teaSets, spoonRests, wonhoProducts, objets } from './product-category-data'
import { cupSeries, riceBowlSets, bowls, sauceDishes, sideDishes, cupsAndMugs, plates, giftProducts } from './product-catalog-data'
import { useProductWidth } from './ProductPagination'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import reviewData from '../community/review-data.json'
import { ProductGiftCard, ProductGiftSort } from './ProductGiftCard'
import './scss/dinnerware-sets.scss'

const reviewsByProductId = new Map(reviewData.products.map(product => [product.productId, product]))
// Order of the official dinnerware category with 신상품 selected.
const officialNewest = [8691, 8659, 8658, 8635, 8634, 8518, 8516, 8407, 8396, 8142, 8141, 8138, 8137, 8131, 8130, 8127, 8123, 8119, 8118]
const newestRank = new Map(officialNewest.map((id, index) => [id, index]))

function compareByReviews(a, b) {
  const first = reviewsByProductId.get(a.id)
  const second = reviewsByProductId.get(b.id)

  return (second?.reviewCount ?? 0) - (first?.reviewCount ?? 0) ||
    (second?.averageRating ?? -1) - (first?.averageRating ?? -1) ||
    newestRank.get(a.id) - newestRank.get(b.id)
}

const compare = {
  reviews: compareByReviews,
  name: (a, b) => a.name.localeCompare(b.name, 'ko'),
  lowest: (a, b) => a.price - b.price,
  highest: (a, b) => b.price - a.price,
}

const designPrices = {
  "8130": {
    "price": 504000,
    "originalPrice": null,
    "discount": null
  },
  "8131": {
    "price": 288000,
    "originalPrice": null,
    "discount": null
  },
  "8142": {
    "price": 179200,
    "originalPrice": 224000,
    "discount": 20
  },
  "8658": {
    "price": 364500,
    "originalPrice": 486000,
    "discount": 25
  },
  "8659": {
    "price": 210000,
    "originalPrice": 280000,
    "discount": 25
  }
}

const products = [
{"id":8691,"name":"[공식몰 단독] 미각 4인 그릇세트 18P","price":247000,"originalPrice":417000,"discount":41,"image":"/images/product/migak-4in-18p-products.jpg"},
  8142,
  8141,
{"id":8119,"name":"월백 2인 그릇세트 12P","price":294100,"originalPrice":346000,"discount":15,"image":"/images/product/wolbaek-2in-12p-products.jpg"},
  8118,
  8659,
  8658,
  8131,
  8130,
  {"id":8635,"name":"미각 색 2인 그릇세트 12P","price":288000,"colors":2,"colorVariants":[{"name":"백색","swatch":"#f0f0ee","image":"/images/product/migak-color-2in-12p-white.jpg"},{"name":"연모래색","swatch":"#d9cbb5","image":"/images/product/migak-color-2in-12p-light-sand.jpg"}]},
  {"id":8634,"name":"미각 색 4인 그릇세트 20P","price":471000,"colors":3,"colorVariants":[{"name":"믹스","swatch":"linear-gradient(180deg, #d9cbb5 50%, #f0f0ee 50%)","image":"/images/product/migak-color-4in-20p-mix.jpg"},{"name":"백색","swatch":"#f0f0ee","image":"/images/product/migak-color-4in-20p-white.jpg"},{"name":"연모래색","swatch":"#d9cbb5","image":"/images/product/migak-color-4in-20p-light-sand.jpg"}]},
  8396,
  8407,
  {"id":8127,"name":"백합 2인 그릇세트 12P","price":291000,"colors":2,"colorVariants":[{"name":"백색","swatch":"#ebeae5","image":"/images/product/baekhap-2in-12p-white.jpg"},{"name":"유백색","swatch":"#eae5d2","image":"/images/product/baekhap-2in-12p-ivory.jpg"}]},
  {"id":8516,"name":"백합 4인 그릇세트 20P","price":499000,"colors":3,"colorVariants":[{"name":"믹스","swatch":"linear-gradient(180deg, #eae5d2 50%, #ebeae5 50%)","image":"/images/community/review/baekhap-dinner-set-20p/mixed.png"},{"name":"백색","swatch":"#ebeae5","image":"/images/community/review/baekhap-dinner-set-20p/white.png"},{"name":"유백색","swatch":"#eae5d2","image":"/images/community/review/baekhap-dinner-set-20p/ivory.png"}]},
{"id":8123,"name":"수 시리즈 2인 그릇세트 12P","price":184000,"image":"/images/product/soo-2in-12p-products.jpg"},
{"id":8518,"name":"수 시리즈 4인 그릇세트 19P","price":316000,"image":"/images/product/soo-4in-19p-products.jpg"},
{"id":8138,"name":"목단문 2인 그릇세트 14P","price":1598000,"soldOut":true,"image":"/images/product/mokdanmun-2in-14p-products.jpg"},
{"id":8137,"name":"목단문 4인 그릇세트 24P","price":2715000,"soldOut":true,"image":"/images/product/mokdanmun-4in-24p-products.jpg"},
].map(item => {
  if (typeof item !== 'number') return item
  const product = giftProducts.find(product => product.id === item)
  return { ...product, ...designPrices[item], colors: product.colorVariants?.length ?? (item === 8118 ? 4 : undefined) }
})

const cupNewestRank = new Map(cupSeries.newest.map((id, index) => [id, index]))
const compareCupNewest = (a, b) => cupNewestRank.get(a.id) - cupNewestRank.get(b.id)
const compareCupReviews = (a, b) =>
  b.reviewCount - a.reviewCount || b.averageRating - a.averageRating || compareCupNewest(a, b)
const compareCatalogReviews = (a, b) => b.reviewCount - a.reviewCount || b.averageRating - a.averageRating
const dinnerwareTabs = ['2인', '4인'].map(label => ({
  label,
  ids: products.filter(item => item.name.includes(label)).map(item => item.id),
}))
const cupPageSize = 12

export const DinnerwareSets = ({ isCupSeries = false, isRiceBowlSet = false, isBowl = false, isSauceDish = false, isSideDish = false, isCupMug = false, isPlate = false, isTeaSet = false, isSpoonRest = false, isWonho = false, isObjet = false }) => {
  const [size, setSize] = useState(null)
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const isSingleList = isRiceBowlSet || isBowl || isSauceDish || isSideDish || isCupMug || isPlate || isTeaSet || isSpoonRest || isWonho || isObjet
  const title = isCupSeries ? '잔 시리즈' : isRiceBowlSet ? '공기대접 세트' : isBowl ? '볼' : isSauceDish ? '종지' : isSideDish ? '찬기' : isCupMug ? '물잔/머그/커피잔' : isPlate ? '접시' : isTeaSet ? '다기/주기' : isSpoonRest ? '수저받침' : isWonho ? '원호' : isObjet ? '기타/오브제' : '그릇세트'
  const tabs = isCupSeries ? cupSeries.tabs : isSingleList ? [] : dinnerwareTabs
  const catalog = isCupSeries ? cupSeries.products : isRiceBowlSet ? riceBowlSets : isBowl ? bowls : isSauceDish ? sauceDishes : isSideDish ? sideDishes : isCupMug ? cupsAndMugs : isPlate ? plates : isTeaSet ? teaSets : isSpoonRest ? spoonRests : isWonho ? wonhoProducts : isObjet ? objets : products
  const tab = tabs.find(option => size === option.label)
  const byId = new Map(catalog.map(item => [item.id, item]))
  const visibleProducts = tab ? tab.ids.map(id => byId.get(id)) : [...catalog]
  const comparator = isCupSeries && sort === 'reviews' ? compareCupReviews
    : isCupSeries && sort === 'newest' ? compareCupNewest
    : isSingleList && sort === 'reviews' ? compareCatalogReviews
    : compare[sort]
  if (comparator) visibleProducts.sort(comparator)

  const width = useProductWidth()
  const pageSize = width <= 1024 || isCupSeries ? cupPageSize : Math.max(1, visibleProducts.length)
  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageProducts = visibleProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <main className={isCupSeries ? 'dinnerware-sets dinnerware-sets--cups'
      : isSingleList ? 'dinnerware-sets' : 'dinnerware-sets dinnerware-sets--sets'}>
      <nav className="dinnerware-sets__breadcrumb" aria-label="현재 위치">
        <Link to="/">홈</Link> / <Link to="/products">제품</Link> / <span aria-current="page">{title}</span>
      </nav>
      <h1>{title}</h1>
      {tabs.length > 0 && <div className="dinnerware-sets__sizes" role="group" aria-label={isCupSeries ? "잔 시리즈 분류" : "그릇세트 인원"}>
        {tabs.map(({ label: option }) => (
          <button key={option} type="button" aria-pressed={size === option} onClick={() => { setSize(size === option ? null : option); setPage(1) }}>
            {option}
          </button>
        ))}
      </div>}
      <ProductGiftSort sort={sort} count={visibleProducts.length} onSort={option => { setSort(option); setPage(1) }} supportsReviewSort />
      <div className="product-gift__grid">
        {pageProducts.map(item => <ProductGiftCard key={item.id} item={item} showColorCount detailPath={`/products/detail/${item.id}`} />)}
      </div>
      {pageCount > 1 && (
        <nav className="dinnerware-sets__pagination" aria-label="상품 목록 페이지">
          <button type="button" aria-label="이전 페이지" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>‹</button>
          {Array.from({ length: pageCount }, (_, index) => (
            <button key={index + 1} type="button" aria-current={currentPage === index + 1 ? 'page' : undefined} onClick={() => setPage(index + 1)}>
              {index + 1}
            </button>
          ))}
          <button type="button" aria-label="다음 페이지" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>›</button>
        </nav>
      )}
    </main>
  )
}

import './scss/product-list.scss'

export const ProductList = () => {
  const { category } = useParams()
  if (category === 'rice-bowl-set' || category === 'rice-soup-bowl-set') return <DinnerwareSets key={category} isRiceBowlSet />
  if (category === 'small-dish' || category === 'sauce-dish') return <DinnerwareSets key={category} isSauceDish />
  if (category === 'cup-mug' || category === 'cup') return <DinnerwareSets key={category} isCupMug />
  if (category === 'plate') return <DinnerwareSets key={category} isPlate />
  if (category === 'side-dish') return <DinnerwareSets key={category} isSideDish />
  if (category === 'bowl') return <DinnerwareSets key={category} isBowl />
  if (category === 'tea-set') return <DinnerwareSets key={category} isTeaSet />
  if (category === 'spoon-rest') return <DinnerwareSets key={category} isSpoonRest />
  if (category === 'wonho') return <DinnerwareSets key={category} isWonho />
  if (category === 'objet') return <DinnerwareSets key={category} isObjet />
  if (category === 'cup-series') return <DinnerwareSets key={category} isCupSeries />
  if (category === 'dinnerware-set' || category === 'bowl-set') return <DinnerwareSets key={category} />

  return (
    <main className="product-list">
      <div className="product-list-title">
        <h1>존재하지 않는 카테고리</h1>
      </div>
    </main>
  )
}

export { products as dinnerwareSetProducts }

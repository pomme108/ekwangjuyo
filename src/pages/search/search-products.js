// 상품검색 대상 = 우리 제품페이지에 있는 제품 목록 (카테고리별 목록 + 선물세트)
// 이름·사진·가격·색상이 제품페이지와 똑같이 나오도록 제품페이지 목록을 그대로 사용합니다.
// 검색 규칙(띄어쓰기 무시, 이름 우선, 옵션·카테고리·품번으로도 검색)은 service/productSearch.js 와 같습니다.
import { dinnerwareSetProducts } from '../product/DinnerwareSets'
import cupSeries from '../product/cup-series-data.json'
import riceBowlSets from '../product/rice-bowl-set-data.json'
import bowls from '../product/bowl-data.json'
import sauceDishes from '../product/sauce-dish-data.json'
import sideDishes from '../product/side-dish-data.json'
import cupsAndMugs from '../product/cup-mug-data.json'
import plates from '../product/plate-data.json'
import { teaSets } from '../product/tea-set-data'
import { spoonRests } from '../product/spoon-rest-data'
import { wonhoProducts } from '../product/wonho-data'
import { objets } from '../product/objet-data'
import { giftProducts } from '../product/product-gift-data'
import { catalog } from '../product/product-catalog-data'

// 제품페이지 목록 (같은 상품이 여러 목록에 있으면 앞의 목록 정보를 사용)
const productPageLists = [
  dinnerwareSetProducts, cupSeries.products, riceBowlSets, bowls, sauceDishes, sideDishes,
  cupsAndMugs, plates, teaSets, spoonRests, wonhoProducts, objets, giftProducts,
]

const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
const catalogById = new Map(catalog.products.map(product => [String(product.id), product]))
const categoryNames = new Map(catalog.categories.map(({ id, name }) => [id, name]))

const seen = new Set()
const index = productPageLists.flat().flatMap(item => {
  const id = String(item?.id ?? '')
  const product = catalogById.get(id)
  // 상세페이지가 있는 상품만, 중복 없이
  if (!item?.name || !product || seen.has(id)) return []
  seen.add(id)

  const categories = [...(product.category_ids ?? []), ...(product.breadcrumb_category_ids ?? [])]
    .map(categoryId => categoryNames.get(categoryId)).filter(Boolean)
  const optionNames = (product.options ?? []).flatMap(option => (option.values ?? []).map(value => value.label))
  const colorNames = (item.colorVariants ?? []).map(color => color.name)
  const skuTerms = [product.sku, ...(product.variants ?? []).map(variant => variant.sku)].filter(Boolean)
  const fields = [product.name, ...optionNames, ...colorNames, ...categories, ...skuTerms].map(normalize)
  if (item.name.includes('세트') && categories.some(category => category.includes('선물'))) fields.push('선물세트')

  return [{ item, title: normalize(item.name), fields }]
})

// 검색어 → 제품페이지 상품 목록 (이름이 잘 맞는 상품이 먼저)
export function findProductPageItems(query) {
  const phrase = normalize(query)
  if (!phrase) return []
  const terms = String(query).split(/\s+/).map(normalize).filter(Boolean)

  return index.flatMap(({ item, title, fields }) => {
    if (title === phrase) return [{ item, rank: 0 }]
    if (title.startsWith(phrase)) return [{ item, rank: 1 }]
    if (title.includes(phrase)) return [{ item, rank: 2 }]
    if (terms.every(term => title.includes(term))) return [{ item, rank: 3 }]
    if (fields.some(field => field.includes(phrase))
      || terms.every(term => title.includes(term) || fields.some(field => field.includes(term)))) {
      return [{ item, rank: 4 }]
    }
    return []
  }).sort((a, b) => a.rank - b.rank).map(({ item }) => item)
}

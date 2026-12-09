// 장바구니 · 위시리스트 · 최근 본 상품 · 주문에서 쓰는 상품 정보
// 실제 상품 목록(json/gwangjuyo-products.json)의 상품을 계정 화면에서 쓰는 모양으로 바꿔 줍니다.
// 담는 값(키): 색상 없는 상품은 상품번호('502'), 색상을 고른 상품은 '상품번호::색상값'
import { catalog, optionImage } from '../pages/product/product-catalog-data'
import { products as sampleProducts } from './sampleData'

const separator = '::'

export const itemKey = (productId, color = '') => (color ? `${productId}${separator}${color}` : String(productId))
export const productIdOf = key => String(key).split(separator)[0]

const colorsOf = product => product.options?.find(option => option.name === '색상')?.values || []

// 상품번호 → 고를 수 있는 색상 목록 (색상이 없는 상품은 빈 배열)
export const productColors = productId => {
  const product = findCatalogProduct(productIdOf(productId))
  return product ? colorsOf(product) : []
}

export function productPrice(product, color = '') {
  const variant = color ? product.variants?.find(item => item.color === color) : null
  return Number(variant?.price ?? product.selling_price ?? product.price ?? 0)
}

export function findCatalogProduct(productId) {
  return catalog.products.find(product => String(product.id) === String(productId)) || null
}

// 키 → { id, productId, name, option, price, image, link } (찾을 수 없으면 null)
export function findProduct(key) {
  if (key == null) return null
  const [productId, color = ''] = String(key).split(separator)
  // 예전 예시 주문(월백 달항아리 등)에 들어 있는 상품
  const sample = !color && sampleProducts.find(product => product.id === productId)
  if (sample) return sample
  const product = findCatalogProduct(productId)
  if (!product) return null
  const colorOption = color ? colorsOf(product).find(option => option.value === color) : null
  if (color && !colorOption) return null
  const price = productPrice(product, color)
  return {
    id: itemKey(product.id, color),
    productId: String(product.id),
    name: product.name,
    option: colorOption?.label || '',
    price,
    image: optionImage(product, colorOption) || product.main_image,
    link: `/products/detail/${product.id}`,
  }
}

// 저장된 키 목록에서 지금 찾을 수 있는 상품만 남김
export const knownKeys = keys => keys.filter(key => findProduct(key))

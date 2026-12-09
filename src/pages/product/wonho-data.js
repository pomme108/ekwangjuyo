import reviewData from '../community/review-data.json'
import { catalog } from './product-catalog-data'

const productIds = [8477, 8478, 8013, 8011, 8012]
const lacquerFinishes = [
  { id: 8013, name: '파도', swatch: '#555f65' },
  { id: 8011, name: '빛', swatch: '#b89654' },
  { id: 8012, name: '나무', swatch: '#786254' },
]
const localImages = {
  8477: '/images/main/wonho-products/8477.webp',
  8478: '/images/main/wonho-products/8478.webp',
  8013: '/images/main/collaboration-products/8013.jpg',
  8012: '/images/main/wonho-products/8012.webp',
}
const products = productIds.map(id => catalog.products.find(product => product.id === id))
const imageFor = product => localImages[product.id] ?? product.main_image

export const wonhoProducts = products.map(product => {
  const { id, name, price } = product
  const review = reviewData.products.find(item => item.productId === id)
  const defaultFinish = lacquerFinishes.find(finish => finish.id === id)
  const colorVariants = defaultFinish && [defaultFinish, ...lacquerFinishes.filter(finish => finish.id !== id)]
    .map(finish => ({
      name: finish.name,
      swatch: finish.swatch,
      image: imageFor(products.find(item => item.id === finish.id)),
      detailPath: `/products/detail/${finish.id}`,
    }))

  return {
    id,
    name,
    image: imageFor(product),
    price,
    priceLabel: price === 0 ? product.product_fields?.['판매가'] : undefined,
    soldOut: product.availability === 'OutOfStock',
    reviewCount: review?.reviewCount ?? product.review_count ?? 0,
    averageRating: review?.averageRating ?? product.rating ?? -1,
    colorVariants,
  }
})

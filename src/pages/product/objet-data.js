import reviewData from '../community/review-data.json'
import { catalog } from './product-catalog-data'
import { colorOptions } from './product-catalog-data'

const productIds = [
  8154, 8155, 7827, 8001, 8000, 7996, 8005, 8004, 8010,
  8008, 8009, 8007, 8006, 6710, 7433, 7416, 6787,
]
const localImages = {
  8154: '/images/main/hwadam-products/8154.jpg',
  8155: '/images/main/hwadam-products/8155.jpg',
  7996: '/images/product/gift/catalog-7996.jpg',
  8004: '/images/product/gift/catalog-8004.jpg',
  8005: '/images/product/gift/catalog-8005.jpg',
  8009: '/images/product/gift/catalog-8009.jpg',
  8010: '/images/product/gift/catalog-8010.jpg',
}

const largeVaseImages = {
  흰빛: 'https://cafe24img.poxo.com/kwangjuyo2012/web/product/extra/small/20261105/c5e626ac8df67634868eb29c9ca7af0c.jpg',
  홍시: 'https://cafe24img.poxo.com/kwangjuyo2012/web/product/extra/small/20261105/fe8c14aa47bff2deba71e5df50d2f2f4.jpg',
}

export const objets = productIds.map(id => {
  const product = catalog.products.find(item => item.id === id)
  const review = reviewData.products.find(item => item.productId === id)
  const { name, selling_price: price, retail_price: retailPrice } = product
  const image = localImages[id] ?? product.main_image
  const originalPrice = retailPrice > price ? retailPrice : undefined
  const colorVariants = colorOptions(product).flatMap(option =>
    option.values.map(color => ({
      name: color.label,
      swatch: color.swatch_color || ({ 설빛: '#e8e3d2', 흰빛: '#f0efeb', 홍시: '#81351f' }[color.label]),
      image: color.image === product.main_image ? image
        : (id === 8155 ? largeVaseImages[color.value] : undefined) ?? color.image,
    })).filter(color => color.image)
  )

  return {
    id,
    name,
    image,
    price,
    originalPrice,
    discount: originalPrice && Math.round((1 - price / originalPrice) * 100),
    soldOut: product.availability === 'OutOfStock',
    reviewCount: review?.reviewCount ?? product.review_count ?? 0,
    averageRating: review?.averageRating ?? product.rating ?? -1,
    colorVariants,
    colors: colorVariants.length || undefined,
  }
})

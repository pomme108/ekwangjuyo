import reviewData from '../community/review-data.json'
import { catalog } from './product-catalog-data'
import { colorOptions } from './product-catalog-data'

const productIds = [8091, 8255, 8295, 8402, 8666, 8698, 6797]
const officialIvoryImage = 'https://cafe24img.poxo.com/kwangjuyo2012/web/product/extra/small/20261109/9810ff33ee5b6ff4b3ac86693d7975c1.jpg'

export const spoonRests = productIds.map(id => {
  const product = catalog.products.find(item => item.id === id)
  const review = reviewData.products.find(item => item.productId === id)
  const { name, selling_price: price, retail_price: retailPrice } = product
  const originalPrice = retailPrice > price ? retailPrice : undefined
  const colorVariants = review?.colorVariants ?? colorOptions(product).flatMap(option =>
    option.values.map(color => ({
      name: color.label,
      swatch: color.swatch_color,
      image: color.image ?? (id === 8255 && color.value === '유백색' ? officialIvoryImage : product.main_image),
    }))
  )

  return {
    id,
    name,
    price,
    originalPrice,
    discount: originalPrice && Math.round((1 - price / originalPrice) * 100),
    image: product.main_image,
    soldOut: product.availability === 'OutOfStock',
    reviewCount: review?.reviewCount ?? product.review_count ?? 0,
    averageRating: review?.averageRating ?? product.rating ?? -1,
    colorVariants,
    colors: colorVariants.length || undefined,
  }
})

import { catalog } from './product-catalog-data'
import { giftProducts } from './product-gift-data'

const heritagePairs = [[6786, 6781], [7987, 7986], [6784, 6608]]
const productsById = new Map(catalog.products.map(product => [product.id, product]))

const imageFor = product =>
  giftProducts.find(item => item.id === product.id)?.image || product.main_image

export const teaSets = catalog.products
  .filter(product => product.category_ids.includes(1133))
  .sort((a, b) => b.id - a.id)
  .map(product => {
    const { id, name, selling_price: price, retail_price: retailPrice } = product
    const originalPrice = retailPrice > price ? retailPrice : undefined
    const pair = heritagePairs.find(ids => ids.includes(id))
    const colorVariants = pair && [id, pair.find(other => other !== id)].map(colorId => {
      const color = productsById.get(colorId)
      const isBlack = colorId === pair[0]
      return {
        name: isBlack ? '현玄' : '백白',
        swatch: isBlack ? '#333333' : '#f0ede5',
        image: imageFor(color),
        detailPath: `/products/detail/${colorId}`,
      }
    })

    return {
      id,
      name,
      image: imageFor(product),
      price,
      originalPrice,
      discount: originalPrice && Math.round((1 - price / originalPrice) * 100),
      soldOut: product.availability === 'OutOfStock',
      reviewCount: product.review_count ?? 0,
      averageRating: product.rating ?? -1,
      colorVariants,
      colors: colorVariants?.length,
    }
  })

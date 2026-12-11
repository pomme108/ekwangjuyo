import reviewData from '../community/review-data.json'

import { catalog, colorOptions, giftProducts } from './product-catalog-data'

export const objets = (() => {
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

const objets = productIds.map(id => {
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
return objets
})()


export const spoonRests = (() => {
const productIds = [8091, 8255, 8295, 8402, 8666, 8698, 6797]
const officialIvoryImage = 'https://cafe24img.poxo.com/kwangjuyo2012/web/product/extra/small/20261109/9810ff33ee5b6ff4b3ac86693d7975c1.jpg'

const spoonRests = productIds.map(id => {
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
return spoonRests
})()


export const teaSets = (() => {
const heritagePairs = [[6786, 6781], [7987, 7986], [6784, 6608]]
const productsById = new Map(catalog.products.map(product => [product.id, product]))

const imageFor = product =>
  giftProducts.find(item => item.id === product.id)?.image || product.main_image

const teaSets = catalog.products
  .filter(product => product.category_ids.includes(1133))
  .sort((a, b) => b.id - a.id)
  .map(product => {
    const { id, name, selling_price: price, retail_price: retailPrice } = product
    const originalPrice = retailPrice > price ? retailPrice : undefined
    const pair = heritagePairs.find(ids => ids.includes(id))
    const colorVariants = pair && pair.map(colorId => {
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
return teaSets
})()


export const wonhoProducts = (() => {
const productIds = [8477, 8478, 8013, 8011, 8012]
const lacquerFinishes = [
  { id: 8013, name: '파도', swatch: '#68776F' },
  { id: 8011, name: '빛', swatch: '#9B9589' },
  { id: 8012, name: '나무', swatch: '#394B52' },
]
const localImages = {
  8477: '/images/main/wonho-products/8477.webp',
  8478: '/images/main/wonho-products/8478.webp',
  8013: '/images/main/collaboration-products/8013.jpg',
  8012: '/images/main/wonho-products/8012.webp',
}
const products = productIds.map(id => catalog.products.find(product => product.id === id))
const imageFor = product => localImages[product.id] ?? product.main_image

const wonhoProducts = products.map(product => {
  const { id, name, price } = product
  const review = reviewData.products.find(item => item.productId === id)
  const defaultFinish = lacquerFinishes.find(finish => finish.id === id)
  const colorVariants = defaultFinish && lacquerFinishes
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
return wonhoProducts
})()

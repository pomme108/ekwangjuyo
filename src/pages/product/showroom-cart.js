import { findCatalogProduct, itemKey, productColors, productPrice } from '../../service/accountProducts'

// Keep cart SKUs separate from showroom routing. Models without an exact match stay off the order.
const catalogIds = {
  'item-01': 8296,
  'item-02': 8299,
  'item-03': 8290,
  'item-04': 8289,
  'item-05': 8288,
  'item-06': 8291,
  'item-07': 8609, // 담 시리즈 낮은 머그 300ML
  'item-08': 8256,
  'item-09': 8261,
  'item-10': 8250,
  'item-11': 8248,
  'item-12': 8246,
  'item-13': 8252,
  'item-14': 8251,
  'item-15': 8254,
  'item-16': 8260,
  'item-17': 7821,
  'item-18': 7820,
  'item-19': 7815,
  'item-20': 7359,
  'item-21': 7813, // 미각 설빛 찬기 13cm
  'item-22': 7825,
  'item-23': 7817,
  'item-24': 7816,
  'item-25': 8167,
  'item-26': 8636,
  'yeoul-cup': 8654,
  'knot-cup': 8621,
}

const twoPieceProducts = new Set([8169, 8621, 8654])
const mixedYeoulOption = '미설 1P + 미솜 1P'

function catalogId(item) {
  return item.productId ?? catalogIds[item.id]
}

export function isShowroomSet(item) {
  return twoPieceProducts.has(catalogId(item))
}

export function planShowroomCart(entries) {
  const groups = new Map()
  const lines = {}
  const unavailable = new Set()

  for (const { item, variant } of entries) {
    const id = catalogId(item)
    const product = id ? findCatalogProduct(id) : null
    const colors = product ? productColors(id) : []
    const requested = id === 8654 ? `${variant.name} 2P` : variant.name
    const color = colors.find(option => !option.disabled && (option.label === requested || option.value === requested))
    const variantRow = color && product?.variants?.find(option => option.color === color.value)
    // The color options describe what can be selected. Variant rows can be incomplete.
    const available = product && (!colors.length || color)
      && (variantRow?.availability ?? product.availability) !== 'OutOfStock'
      && productPrice(product, color?.value) > 0

    if (!available) {
      const label = [item.group !== '잔' && item.group !== '인기상품' ? item.group : '', item.name].filter(Boolean).join(' ')
      unavailable.add(colors.length ? `${label} (${variant.name})` : label)
      continue
    }

    const key = itemKey(id, color?.value)
    const group = groups.get(key)
    if (group) group.pieces += 1
    else groups.set(key, { id, pieces: 1 })
  }

  const yeoulSnow = groups.get(itemKey(8654, '미설 2P'))
  const yeoulCotton = groups.get(itemKey(8654, '미솜 2P'))
  const mixed = productColors(8654).find(option => option.value === mixedYeoulOption && !option.disabled)
  const mixedProduct = mixed && findCatalogProduct(8654)
  const mixedVariant = mixedProduct?.variants?.find(option => option.color === mixedYeoulOption)
  if (yeoulSnow && yeoulCotton && yeoulSnow.pieces % 2 && yeoulCotton.pieces % 2 &&
    mixedVariant?.availability === 'InStock' && productPrice(mixedProduct, mixedYeoulOption) > 0) {
    yeoulSnow.pieces -= 1
    yeoulCotton.pieces -= 1
    lines[itemKey(8654, mixedYeoulOption)] = 1
  }

  for (const [key, { id, pieces }] of groups) {
    const quantity = Math.ceil(pieces / (twoPieceProducts.has(id) ? 2 : 1))
    if (quantity) lines[key] = quantity
  }

  return { lines, unavailable: [...unavailable] }
}

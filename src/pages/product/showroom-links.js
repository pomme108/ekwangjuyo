import models from '../../json/showroom-models.json'

export const showroomHash = '#showroom'

export function getShowroomProduct(productId) {
  return models.items.find(item => item.productId != null && String(item.productId) === String(productId))
}

export function showroomDetailPath(productId) {
  const path = `/products/detail/${productId}`
  return getShowroomProduct(productId) ? path + showroomHash : path
}

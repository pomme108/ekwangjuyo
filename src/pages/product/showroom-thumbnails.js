const frameWidth = 320
const frameHeight = 240
const dishHeight = 120
const maxDishWidth = 248

// Fit the visible silhouette instead of the source file's empty margins.
export function findDishBounds(data, width, height, fineDetails = false) {
  const corners = [0, (width - 1) * 4, (height - 1) * width * 4, (width * height - 1) * 4]
  const transparent = corners.filter(offset => data[offset + 3] < 32).length >= 3
  const paleBackground = corners.every(offset =>
    Math.min(data[offset], data[offset + 1], data[offset + 2]) >= 235)
  if (!transparent && !paleBackground) return null

  const white = transparent ? 255 : Math.min(...corners.map(offset =>
    Math.min(data[offset], data[offset + 1], data[offset + 2])))
  const minAlpha = fineDetails ? 12 : 24
  const backgroundTolerance = fineDetails ? 2 : 5
  let left = width
  let right = -1
  let top = height
  let bottom = -1

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4
      if (data[offset + 3] < minAlpha) continue
      if (!transparent && Math.min(data[offset], data[offset + 1], data[offset + 2]) >= white - backgroundTolerance) continue
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
  }

  return right - left >= 4 && bottom - top >= 4 ? { left, right, top, bottom } : null
}

export function normalizeDishThumbnail(image, { fineDetails = false, displayScale = 1 } = {}) {
  const { naturalWidth, naturalHeight } = image
  if (!naturalWidth || !naturalHeight) return null

  try {
    const sample = document.createElement('canvas')
    const sampleLimit = fineDetails ? 768 : 384
    const ratio = Math.min(1, sampleLimit / Math.max(naturalWidth, naturalHeight))
    sample.width = Math.max(1, Math.round(naturalWidth * ratio))
    sample.height = Math.max(1, Math.round(naturalHeight * ratio))
    const sampleContext = sample.getContext('2d', { willReadFrequently: true })
    sampleContext.drawImage(image, 0, 0, sample.width, sample.height)
    const { data } = sampleContext.getImageData(0, 0, sample.width, sample.height)
    const bounds = findDishBounds(data, sample.width, sample.height, fineDetails)
    if (!bounds) return null

    const scaleX = naturalWidth / sample.width
    const scaleY = naturalHeight / sample.height
    const { left, right, top, bottom } = bounds
    const visibleWidth = (right - left + 1) * scaleX
    const visibleHeight = (bottom - top + 1) * scaleY
    const scale = displayScale * Math.min(dishHeight / visibleHeight, maxDishWidth / visibleWidth)
    // Keep a little extra source content around the silhouette for pale rims and antialiased edges.
    const margin = 8
    const x = Math.max(0, left - margin) * scaleX
    const y = Math.max(0, top - margin) * scaleY
    const width = Math.min(sample.width, right + margin + 1) * scaleX - x
    const height = Math.min(sample.height, bottom + margin + 1) * scaleY - y

    const output = document.createElement('canvas')
    output.width = frameWidth
    output.height = frameHeight
    output.getContext('2d').drawImage(image, x, y, width, height,
      (frameWidth - visibleWidth * scale) / 2 - (left * scaleX - x) * scale,
      (frameHeight - visibleHeight * scale) / 2 - (top * scaleY - y) * scale,
      width * scale, height * scale)
    return output.toDataURL('image/png')
  } catch {
    return null
  }
}

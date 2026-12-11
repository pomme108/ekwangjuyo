import { Box3, Float32BufferAttribute, Raycaster, SRGBColorSpace, Vector3 } from 'three'

const down = new Vector3(0, -1, 0)
const clothName = /cloth|linen|drape|fabric|식탁보|테이블보|천/i

function findClothMeshes(scene, surface) {
  const candidates = []
  scene.traverse(mesh => {
    if (!mesh.isMesh || !mesh.geometry.attributes.position) return
    const bounds = new Box3().setFromObject(mesh)
    if (bounds.max.y > surface + 0.06 || bounds.min.y < 0.06) return
    if (bounds.min.x < -0.92 || bounds.max.x > 0.92 || bounds.min.z < -0.54 || bounds.max.z > 0.54) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    const named = clothName.test([mesh.name, ...materials.map(material => material.name)].join(' '))
    candidates.push({ mesh, bounds, named })
  })

  const drapes = candidates.filter(({ bounds }) =>
    bounds.max.y >= surface - 0.07 && bounds.min.y <= surface - 0.12 &&
    bounds.max.x - bounds.min.x >= 1.3 && bounds.max.z - bounds.min.z >= 0.63)
  const ray = new Raycaster(new Vector3(0, surface + 0.06, 0), down, 0, 0.14)
  const hits = new Set(ray.intersectObjects(candidates.map(({ mesh }) => mesh), false).map(hit => hit.object))

  // A single cloth mesh may carry both the top and the hem. Some exports split them.
  const body = drapes.find(({ mesh, named }) => named && hits.has(mesh))
    ?? drapes.find(({ mesh }) => hits.has(mesh))
  if (body) return candidates.filter(candidate => candidate === body || candidate.named)

  const namedParts = candidates.filter(candidate => candidate.named)
  const hasTop = namedParts.some(({ mesh }) => hits.has(mesh))
  const hasHem = namedParts.some(({ bounds }) => bounds.min.y <= surface - 0.12)
  return hasTop && hasHem ? namedParts : []
}

export function projectTableclothUv(x, y, z, bounds, surface) {
  const centerX = (bounds.min.x + bounds.max.x) / 2
  const centerZ = (bounds.min.z + bounds.max.z) / 2
  const halfWidth = (bounds.max.x - bounds.min.x) / 2
  const halfDepth = (bounds.max.z - bounds.min.z) / 2
  const drop = Math.max(0, surface - y)
  const maxDrop = Math.max(0, surface - bounds.min.y)
  const across = x - centerX
  const depth = z - centerZ
  const edge = Math.max(Math.abs(across) / halfWidth, Math.abs(depth) / halfDepth, 0.0001)

  // Unfold the hanging faces outward from the tabletop so the image crosses the folds.
  const unfoldedX = across + drop * (across / halfWidth) / edge
  const unfoldedZ = depth + drop * (depth / halfDepth) / edge
  return [
    0.5 + unfoldedX / (2 * (halfWidth + maxDrop)),
    0.5 - unfoldedZ / (2 * (halfDepth + maxDrop)),
  ]
}

export function applyTableclothPhoto(originalScene, sourceTexture, surface) {
  const scene = originalScene.clone(true)
  scene.updateMatrixWorld(true)
  const parts = findClothMeshes(scene, surface)
  if (!parts.length) return null

  const bounds = new Box3()
  for (const part of parts) bounds.union(part.bounds)
  const drop = Math.max(0, surface - bounds.min.y)
  const clothRatio = (bounds.max.x - bounds.min.x + 2 * drop) / (bounds.max.z - bounds.min.z + 2 * drop)
  const photoRatio = sourceTexture.image.width / sourceTexture.image.height
  const texture = sourceTexture.clone()
  texture.colorSpace = SRGBColorSpace
  texture.flipY = true
  texture.repeat.set(Math.min(1, clothRatio / photoRatio), Math.min(1, photoRatio / clothRatio))
  texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2)
  texture.needsUpdate = true

  const uvChannel = [1, 2, 3].find(channel =>
    parts.every(({ mesh }) => !mesh.geometry.hasAttribute(`uv${channel}`)))
  if (!uvChannel) {
    texture.dispose()
    return null
  }
  texture.channel = uvChannel
  const geometries = []
  const materials = []
  const position = new Vector3()

  function withPhoto(original) {
    const material = original.clone()
    material.map = texture
    material.color?.set('#ffffff')
    material.metalness = 0
    material.roughness = 0.92
    materials.push(material)
    return material
  }

  for (const { mesh } of parts) {
    const geometry = mesh.geometry.clone()
    const points = geometry.attributes.position
    const coordinates = new Float32Array(points.count * 2)
    for (let index = 0; index < points.count; index++) {
      position.fromBufferAttribute(points, index).applyMatrix4(mesh.matrixWorld)
      const [u, v] = projectTableclothUv(position.x, position.y, position.z, bounds, surface)
      coordinates[index * 2] = u
      coordinates[index * 2 + 1] = v
    }
    // Use a separate channel so the original cloth's normal and roughness maps keep their UVs.
    geometry.setAttribute(`uv${uvChannel}`, new Float32BufferAttribute(coordinates, 2))
    mesh.geometry = geometry
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(withPhoto) : withPhoto(mesh.material)
    geometries.push(geometry)
  }
  return {
    scene,
    dispose() {
      for (const geometry of geometries) geometry.dispose()
      for (const material of materials) material.dispose()
      texture.dispose()
    },
  }
}

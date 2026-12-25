import * as THREE from 'three'

/**
 * A tube whose radius can taper along its length. Unlike TubeGeometry this
 * keeps the ends slender, which is useful for branches, hooks and cords.
 * The caps are included so a branch starts inside a vase instead of showing
 * an open, hollow end.
 */
export function taperedTubeGeometry(
  points: THREE.Vector3[],
  radiusStart: number,
  radiusEnd: number,
  tubularSegments = 24,
  radialSegments = 8,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
  const frames = curve.computeFrenetFrames(tubularSegments, false)
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const point = new THREE.Vector3()
  const normal = new THREE.Vector3()

  for (let i = 0; i <= tubularSegments; i += 1) {
    const t = i / tubularSegments
    curve.getPointAt(t, point)
    const radius = THREE.MathUtils.lerp(radiusStart, radiusEnd, t)
    for (let j = 0; j <= radialSegments; j += 1) {
      const v = (j / radialSegments) * Math.PI * 2
      const sin = Math.sin(v)
      const cos = Math.cos(v)
      normal.copy(frames.normals[i]).multiplyScalar(cos)
      normal.addScaledVector(frames.binormals[i], sin).normalize()
      positions.push(point.x + radius * normal.x, point.y + radius * normal.y, point.z + radius * normal.z)
      normals.push(normal.x, normal.y, normal.z)
      uvs.push(t, j / radialSegments)
    }
  }

  for (let i = 1; i <= tubularSegments; i += 1) {
    for (let j = 1; j <= radialSegments; j += 1) {
      const a = (radialSegments + 1) * (i - 1) + (j - 1)
      const b = (radialSegments + 1) * i + (j - 1)
      const c = (radialSegments + 1) * i + j
      const d = (radialSegments + 1) * (i - 1) + j
      indices.push(a, b, d, b, c, d)
    }
  }

  // Close both ends. The small caps are important where a branch enters the
  // vase or a hook meets the central pole.
  const startCenter = positions.length / 3
  const start = curve.getPointAt(0)
  const startTangent = curve.getTangentAt(0).normalize()
  positions.push(start.x, start.y, start.z)
  normals.push(-startTangent.x, -startTangent.y, -startTangent.z)
  uvs.push(0.5, 0.5)
  const endCenter = positions.length / 3
  const end = curve.getPointAt(1)
  const endTangent = curve.getTangentAt(1).normalize()
  positions.push(end.x, end.y, end.z)
  normals.push(endTangent.x, endTangent.y, endTangent.z)
  uvs.push(0.5, 0.5)
  const endRing = tubularSegments * (radialSegments + 1)
  for (let j = 0; j < radialSegments; j += 1) {
    indices.push(startCenter, j + 1, j)
    indices.push(endCenter, endRing + j, endRing + j + 1)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeBoundingSphere()
  return geometry
}

export interface GooseneckOptions {
  /** Mounting point and spout tip in the X/Z plane. */
  start: readonly [number, number]
  end: readonly [number, number]
  /** Supporting surface height. */
  baseY: number
  /** Straight riser height above the supporting surface. */
  riserHeight: number
  /** Height of the clean downward-facing cut at the tip. */
  spoutBottomY: number
  /** Vertical radius of the rounded arch. */
  archHeight?: number
  tubeRadius?: number
}

/**
 * A reference-style mixer gooseneck: a straight riser, a smooth elliptical
 * inverted-U arch and a short vertical downspout. The path is sampled before
 * being passed to the tapered tube builder, so all three plumbing models can
 * share exactly the same silhouette without a separate nozzle or washer.
 */
export function gooseneckGeometry({
  start,
  end,
  baseY,
  riserHeight,
  spoutBottomY,
  archHeight = 0.075,
  tubeRadius = 0.014,
}: GooseneckOptions): THREE.BufferGeometry {
  const dx = end[0] - start[0]
  const dz = end[1] - start[1]
  const reach = Math.hypot(dx, dz)
  if (reach < 0.001) throw new Error('Gooseneck start and end must be different')

  const ux = dx / reach
  const uz = dz / reach
  const midX = (start[0] + end[0]) / 2
  const midZ = (start[1] + end[1]) / 2
  const horizontalRadius = reach / 2
  const centerY = baseY + riserHeight
  const points: THREE.Vector3[] = [
    // Overlap the straight riser instead of leaving a visible seam.
    new THREE.Vector3(start[0], centerY - 0.012, start[1]),
  ]

  // Upper half of an ellipse. At both ends its tangent is vertical, which
  // gives the familiar tall, rounded faucet silhouette from the reference.
  const segments = 24
  for (let i = 0; i <= segments; i += 1) {
    const theta = Math.PI - (i / segments) * Math.PI
    points.push(
      new THREE.Vector3(
        midX + ux * horizontalRadius * Math.cos(theta),
        centerY + archHeight * Math.sin(theta),
        midZ + uz * horizontalRadius * Math.cos(theta),
      ),
    )
  }

  // The final two points share X/Z, making a clean vertical cut at the tip.
  points.push(new THREE.Vector3(end[0], THREE.MathUtils.lerp(centerY, spoutBottomY, 0.55), end[1]))
  points.push(new THREE.Vector3(end[0], spoutBottomY, end[1]))
  return taperedTubeGeometry(points, tubeRadius, tubeRadius, 48, 12)
}

/** Points around a rounded rectangle in the X/Z plane, counter-clockwise. */
export function roundedRectanglePoints(
  width: number,
  depth: number,
  radius: number,
  cornerSegments = 8,
): THREE.Vector2[] {
  const w = Math.max(width, 0.001)
  const d = Math.max(depth, 0.001)
  const r = Math.max(0, Math.min(radius, w / 2, d / 2))
  if (r < 0.0001) {
    return [
      new THREE.Vector2(w / 2, -d / 2),
      new THREE.Vector2(w / 2, d / 2),
      new THREE.Vector2(-w / 2, d / 2),
      new THREE.Vector2(-w / 2, -d / 2),
    ]
  }
  const corners: [number, number, number][] = [
    [w / 2 - r, d / 2 - r, 0],
    [-w / 2 + r, d / 2 - r, Math.PI / 2],
    [-w / 2 + r, -d / 2 + r, Math.PI],
    [w / 2 - r, -d / 2 + r, Math.PI * 1.5],
  ]
  const points: THREE.Vector2[] = []
  corners.forEach(([cx, cz, start]) => {
    for (let i = 0; i <= cornerSegments; i += 1) {
      const angle = start + (i / cornerSegments) * (Math.PI / 2)
      points.push(new THREE.Vector2(cx + Math.cos(angle) * r, cz + Math.sin(angle) * r))
    }
  })
  return points
}

export interface RoundedBasinOptions {
  width: number
  depth: number
  height: number
  /** Wall thickness at the rim. */
  wall: number
  /** Thickness of the bottom, measured from the outside underside. */
  bottom: number
  cornerRadius: number
  cornerSegments?: number
}

/**
 * Open, rounded-rectangular basin with an outer wall, an inner wall, a rim,
 * and a real bottom. It is deliberately not a scaled closed box: the inner
 * surface remains visible from above and the drain can sit on the inner floor.
 */
export function roundedBasinGeometry(options: RoundedBasinOptions): THREE.BufferGeometry {
  const { width, depth, height, wall, bottom, cornerRadius } = options
  const cornerSegments = options.cornerSegments ?? 8
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const rings: number[][] = []

  const addRing = (w: number, d: number, y: number, radius: number) => {
    const points = roundedRectanglePoints(w, d, radius, cornerSegments)
    const ring: number[] = []
    points.forEach((point, index) => {
      ring.push(positions.length / 3)
      positions.push(point.x, y, point.y)
      uvs.push(index / Math.max(1, points.length - 1), rings.length / 8)
    })
    rings.push(ring)
  }

  // Outer underside -> outer wall -> rim -> inner wall -> inner floor.
  addRing(width * 0.78, depth * 0.78, 0, cornerRadius * 0.65)
  addRing(width * 0.86, depth * 0.86, height * 0.18, cornerRadius * 0.75)
  addRing(width * 0.95, depth * 0.95, height * 0.58, cornerRadius * 0.9)
  addRing(width, depth, height, cornerRadius)
  addRing(width - wall * 2, depth - wall * 2, height, Math.max(0.005, cornerRadius - wall))
  addRing(width * 0.90, depth * 0.90, height * 0.60, cornerRadius * 0.8)
  addRing(width * 0.78, depth * 0.78, bottom, cornerRadius * 0.55)
  addRing(width * 0.70, depth * 0.70, bottom, cornerRadius * 0.45)

  const connect = (a: number[], b: number[]) => {
    for (let j = 0; j < a.length; j += 1) {
      const next = (j + 1) % a.length
      indices.push(a[j], a[next], b[j], a[next], b[next], b[j])
    }
  }
  for (let i = 0; i < rings.length - 1; i += 1) connect(rings[i], rings[i + 1])

  const addCenter = (y: number) => {
    const center = positions.length / 3
    positions.push(0, y, 0)
    uvs.push(0.5, 0.5)
    return center
  }
  const outerBottom = addCenter(0)
  const innerBottom = addCenter(bottom)
  const cap = (center: number, ring: number[], reverse: boolean) => {
    for (let j = 0; j < ring.length; j += 1) {
      const next = (j + 1) % ring.length
      if (reverse) indices.push(center, ring[j], ring[next])
      else indices.push(center, ring[next], ring[j])
    }
  }
  cap(outerBottom, rings[0], false)
  cap(innerBottom, rings[rings.length - 1], true)

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

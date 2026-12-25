/**
 * Second catalog wave — procedural models for kitchen & appliances, bathroom,
 * office/vintage and household clutter. Everything is built from primitives and
 * grouped; repeated details (jars, slats, towels) use PInstancedMesh.
 */
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { PInstancedMesh, PMesh, PRounded, type InstancedItem } from '../parts'
import { roundedBasinGeometry, taperedTubeGeometry } from './geometry'

const HALF_PI = Math.PI / 2

// ————————————————————————— Мебель —————————————————————————

export function RockingChair() {
  return (
    <group>
      <PMesh part="wood" position={[0, 0.06, 0]} rotation={[0, 0, 0.12]}>
        <torusGeometry args={[0.34, 0.022, 8, 24, Math.PI]} />
      </PMesh>
      <PMesh part="wood" position={[0, 0.06, 0.26]} rotation={[0, 0, 0.12]}>
        <torusGeometry args={[0.34, 0.022, 8, 24, Math.PI]} />
      </PMesh>
      {[-0.24, 0.24].map((x) => (
        <PMesh key={x} part="wood" position={[x, 0.16, 0]}>
          <cylinderGeometry args={[0.018, 0.022, 0.24, 8]} />
        </PMesh>
      ))}
      <PRounded part="seat" args={[0.5, 0.07, 0.46]} radius={0.03} position={[0, 0.3, 0]} />
      <PRounded part="back" args={[0.5, 0.5, 0.07]} radius={0.03} position={[0, 0.6, -0.22]} rotation={[-0.16, 0, 0]} />
    </group>
  )
}

export function Pouf() {
  // Rounded "baton" pouf: a lathe profile gives a soft cylinder (r ≈ 0.26,
  // h = 0.32) that sits on the floor at y = 0 — no separate base disc, and the
  // 24 lathe segments read as light vertical segmentation.
  const profile = useMemo(() => {
    const points: THREE.Vector2[] = []
    const radius = 0.26
    const height = 0.32
    const edge = 0.05
    points.push(new THREE.Vector2(0, 0))
    points.push(new THREE.Vector2(radius - edge, 0))
    for (let i = 1; i <= 6; i += 1) {
      const a = (i / 6) * (Math.PI / 2)
      points.push(new THREE.Vector2(radius - edge + Math.sin(a) * edge, edge - Math.cos(a) * edge))
    }
    points.push(new THREE.Vector2(radius, height - edge))
    for (let i = 1; i <= 6; i += 1) {
      const a = (i / 6) * (Math.PI / 2)
      points.push(new THREE.Vector2(radius - edge + Math.cos(a) * edge, height - edge + Math.sin(a) * edge))
    }
    points.push(new THREE.Vector2(0, height))
    return points
  }, [])
  const geometry = useMemo(() => new THREE.LatheGeometry(profile, 28), [profile])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <group>
      <PMesh part="fabric" geometry={geometry} />
    </group>
  )
}

export function BarStool() {
  // Round seat at bar height (top = 0.75 m). Four legs run from just under the
  // seat out to the floor; each leg is placed by its two end points and
  // oriented with a quaternion, so the tops stay inside the seat radius and
  // the whole model is watertight with its origin on the floor at (0, 0, 0).
  const seatTop = 0.75
  const seatThickness = 0.04
  const seatBottom = seatTop - seatThickness
  const legTopR = 0.13
  const legBottomR = 0.2
  const legRadius = 0.017
  const restY = 0.265
  // the legs are tilted, so their end caps dip slightly below the axis — lift
  // the axis by that amount and the caps land exactly on the floor
  const legBaseY = 0.002

  const legs = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0)
    return [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ].map(([sx, sz]) => {
      const ux = sx / Math.SQRT2
      const uz = sz / Math.SQRT2
      const top = new THREE.Vector3(legTopR * ux, seatBottom, legTopR * uz)
      const bottom = new THREE.Vector3(legBottomR * ux, legBaseY, legBottomR * uz)
      const axis = top.clone().sub(bottom)
      const length = axis.length()
      const center = top.clone().add(bottom).multiplyScalar(0.5)
      const quaternion = new THREE.Quaternion().setFromUnitVectors(up, axis.clone().normalize())
      return { key: `${sx}:${sz}`, center, quaternion, length }
    })
  }, [seatBottom, legTopR, legBottomR, legBaseY])

  // footrest ring radius = leg radius at ring height, so the ring passes
  // through all four legs instead of floating outside them
  const restR = legBottomR + (legTopR - legBottomR) * ((restY - legBaseY) / (seatBottom - legBaseY))

  return (
    <group>
      <PMesh part="seat" position={[0, seatBottom + seatThickness / 2, 0]}>
        <cylinderGeometry args={[0.17, 0.16, seatThickness, 28]} />
      </PMesh>
      {/* rounded rim so the seat edge is not a hard cylinder edge */}
      <PMesh part="seat" position={[0, seatBottom + 0.012, 0]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.162, 0.014, 10, 30]} />
      </PMesh>
      {legs.map((leg) => (
        <PMesh key={leg.key} part="legs" position={leg.center} quaternion={leg.quaternion}>
          <cylinderGeometry args={[legRadius, legRadius, leg.length, 12]} />
        </PMesh>
      ))}
      {/* circular footrest — passes through all four legs at rest height */}
      <PMesh part="legs" position={[0, restY, 0]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[restR, 0.012, 8, 30]} />
      </PMesh>
    </group>
  )
}

export function Desk() {
  return (
    <group>
      <PRounded part="top" args={[1.2, 0.06, 0.6]} radius={0.02} position={[0, 0.74, 0]} />
      {[-0.54, 0.54].map((x) => (
        <PRounded key={x} part="body" args={[0.06, 0.72, 0.56]} radius={0.015} position={[x, 0.37, 0]} />
      ))}
      <PRounded part="body" args={[1.0, 0.34, 0.52]} radius={0.015} position={[0, 0.5, 0]} />
      {[-0.26, 0, 0.26].map((x) => (
        <PMesh key={x} part="handles" position={[x, 0.56, 0.27]} rotation={[HALF_PI, 0, 0]}>
          <torusGeometry args={[0.03, 0.008, 6, 14]} />
        </PMesh>
      ))}
    </group>
  )
}

export function LowTable() {
  return (
    <group>
      <PRounded part="top" args={[1.05, 0.06, 0.66]} radius={0.02} position={[0, 0.33, 0]} />
      <PRounded part="top" args={[0.9, 0.035, 0.54]} radius={0.012} position={[0, 0.12, 0]} />
      {[
        [-0.45, -0.25],
        [0.45, -0.25],
        [-0.45, 0.25],
        [0.45, 0.25],
      ].map(([x, z]) => (
        <PRounded key={`${x}:${z}`} part="legs" args={[0.055, 0.33, 0.055]} radius={0.012} position={[x, 0.165, z]} />
      ))}
    </group>
  )
}

export function KitchenIsland() {
  return (
    <group>
      <PRounded part="top" args={[1.4, 0.06, 0.7]} radius={0.02} position={[0, 0.9, 0]} />
      <PRounded part="body" args={[1.26, 0.82, 0.56]} radius={0.02} position={[0, 0.45, 0]} />
      {[0.18, 0, -0.18].map((z) => (
        <PRounded key={z} part="shelf" args={[1.14, 0.03, 0.14]} radius={0.01} position={[0, 0.24, z]} />
      ))}
    </group>
  )
}

export function TallCabinet() {
  return (
    <group>
      <PRounded part="body" args={[0.46, 1.72, 0.42]} radius={0.02} position={[0, 0.88, 0]} />
      <PMesh part="body" position={[0, 0.03, 0]}>
        <boxGeometry args={[0.42, 0.06, 0.38]} />
      </PMesh>
      {[0.36, 0.72, 1.08, 1.44].map((y) => (
        <PRounded key={y} part="door" args={[0.4, 0.3, 0.025]} radius={0.008} position={[0, y, 0.21]} />
      ))}
      {[0.36, 0.72, 1.08, 1.44].map((y) => (
        <PMesh key={y} part="handle" position={[0.15, y, 0.23]}>
          <capsuleGeometry args={[0.011, 0.08, 4, 8]} />
        </PMesh>
      ))}
    </group>
  )
}

export function Nightstand() {
  return (
    <group>
      <PRounded part="body" args={[0.46, 0.5, 0.4]} radius={0.02} position={[0, 0.25, 0]} />
      <PRounded part="drawer" args={[0.4, 0.16, 0.03]} radius={0.01} position={[0, 0.34, 0.2]} />
      <PMesh part="knob" position={[0, 0.34, 0.22]}>
        <sphereGeometry args={[0.02, 10, 8]} />
      </PMesh>
    </group>
  )
}

export function Bed() {
  return (
    <group>
      <PRounded part="frame" args={[1.5, 0.26, 2.0]} radius={0.03} position={[0, 0.18, 0]} />
      <PRounded part="frame" args={[1.5, 0.7, 0.08]} radius={0.03} position={[0, 0.55, -1.0]} />
      <PRounded part="mattress" args={[1.4, 0.18, 1.9]} radius={0.05} position={[0, 0.38, 0]} />
      <PRounded part="pillow" args={[0.6, 0.14, 0.36]} radius={0.06} position={[-0.34, 0.52, -0.72]} />
      <PRounded part="pillow" args={[0.6, 0.14, 0.36]} radius={0.06} position={[0.34, 0.52, -0.72]} />
      <PRounded part="blanket" args={[1.42, 0.1, 1.2]} radius={0.04} position={[0, 0.48, 0.32]} />
    </group>
  )
}

export function CardCatalog() {
  return (
    <group>
      <PRounded part="body" args={[0.5, 0.8, 0.6]} radius={0.02} position={[0, 0.4, 0]} />
      {[0.18, 0.4, 0.62].map((y) => (
        <PRounded key={y} part="cards" args={[0.44, 0.16, 0.54]} radius={0.01} position={[0, y, 0]} />
      ))}
      {[0.18, 0.4, 0.62].map((y) => (
        <PMesh key={y} part="labels" position={[0, y, 0.28]}>
          <boxGeometry args={[0.12, 0.04, 0.01]} />
        </PMesh>
      ))}
    </group>
  )
}

// ————————————————————————— Техника —————————————————————————

interface MixerProps {
  /** Height of the countertop or rear sink rim on which the flange rests. */
  baseY: number
  /** Z of the rear mounting point; the bowl is towards +Z. */
  backZ: number
  /** Z of the point over the centre of the bowl. */
  bowlZ: number
  /** Height of the clean, downward-facing cut at the spout tip. */
  spoutBottomY: number
  riserHeight?: number
}

/**
 * A compact, connected mixer: flange, riser, one smooth gooseneck and a side
 * lever. The tube itself ends in a clean cut — there is deliberately no separate
 * nozzle, aerator or washer hanging below it.
 */
function Mixer({ baseY, backZ, bowlZ, spoutBottomY, riserHeight = 0.14 }: MixerProps) {
  const spout = useMemo(() => {
    const flangeHeight = 0.014
    const riserBottom = baseY + 0.006
    const riserTop = baseY + riserHeight
    const spoutEndY = spoutBottomY
    const midZ = (backZ + bowlZ) / 2
    const arch = Math.min(0.035, Math.max(0.018, (riserTop - spoutEndY) * 0.22))
    const archY = riserTop + arch
    const points = [
      // Start inside the riser so the two pieces never show a seam.
      new THREE.Vector3(0, riserTop - 0.008, backZ),
      new THREE.Vector3(0, riserTop + arch * 0.45, backZ + 0.012),
      new THREE.Vector3(0, archY, midZ),
      new THREE.Vector3(0, THREE.MathUtils.lerp(archY, spoutEndY, 0.58), bowlZ - 0.025),
      new THREE.Vector3(0, THREE.MathUtils.lerp(archY, spoutEndY, 0.88), bowlZ),
      // The last segment is vertical, giving a simple downward-facing cut.
      new THREE.Vector3(0, spoutEndY, bowlZ),
    ]
    return {
      geometry: taperedTubeGeometry(points, 0.012, 0.012, 24, 10),
      flangeHeight,
      riserBottom,
      riserTop,
    }
  }, [baseY, backZ, bowlZ, spoutBottomY, riserHeight])
  useEffect(() => () => spout.geometry.dispose(), [spout.geometry])

  return (
    <group>
      {/* The flange bottom is exactly on the supporting surface. */}
      <PMesh part="tap" position={[0, baseY + spout.flangeHeight / 2, backZ]}>
        <cylinderGeometry args={[0.03, 0.034, spout.flangeHeight, 20]} />
      </PMesh>
      <PMesh part="tap" position={[0, (spout.riserBottom + spout.riserTop) / 2, backZ]}>
        <cylinderGeometry args={[0.013, 0.015, spout.riserTop - spout.riserBottom, 14]} />
      </PMesh>
      <PMesh part="tap" geometry={spout.geometry} />
      {/* A short side lever overlaps the riser slightly, so there is no floating handle. */}
      <PMesh part="tap" position={[0.036, baseY + 0.065, backZ]} rotation={[0, 0, HALF_PI]}>
        <capsuleGeometry args={[0.007, 0.05, 4, 8]} />
      </PMesh>
    </group>
  )
}

export function Fridge() {
  // The carcass is centred at z = -0.01, keeping the complete model inside
  // the original 0.34 m half-depth footprint. Doors start 3 mm in front of it.
  const bodyCenterZ = -0.01
  const bodyFront = 0.31
  const doorGap = 0.003
  const doorThickness = 0.02
  const doorZ = bodyFront + doorGap + doorThickness / 2
  const doorFront = doorZ + doorThickness / 2
  // Embed the mounting plate by 1 mm to avoid a coplanar handle/door surface.
  const handleZ = doorFront + 0.002
  const bottomDoorBottom = 0.104
  const bottomDoorHeight = 0.58
  const middleGap = 0.004
  const topDoorBottom = bottomDoorBottom + bottomDoorHeight + middleGap
  const topDoorHeight = 1.876 - topDoorBottom

  return (
    <group>
      {/* Carcass and plinth meet at y = 0.10 without overlapping. */}
      <PRounded part="body" args={[0.72, 1.78, 0.64]} radius={0.025} position={[0, 0.99, bodyCenterZ]} />
      <PRounded part="body" args={[0.66, 0.1, 0.58]} radius={0.012} position={[0, 0.05, bodyCenterZ]} />
      {/* Two doors: 3 mm side clearance, 4 mm at the top/bottom and between doors. */}
      <PRounded
        part="doors"
        args={[0.714, topDoorHeight, doorThickness]}
        radius={0.008}
        position={[0, topDoorBottom + topDoorHeight / 2, doorZ]}
      />
      <PRounded
        part="doors"
        args={[0.714, bottomDoorHeight, doorThickness]}
        radius={0.008}
        position={[0, bottomDoorBottom + bottomDoorHeight / 2, doorZ]}
      />
      {/* Vertical front plates stay inside the door width and height. */}
      <PRounded part="handles" args={[0.016, 0.28, 0.006]} radius={0.003} position={[-0.27, 1.45, handleZ]} />
      <PRounded part="handles" args={[0.016, 0.2, 0.006]} radius={0.003} position={[-0.27, 0.42, handleZ]} />
    </group>
  )
}

export function Stove() {
  return (
    <group>
      <PRounded part="body" args={[0.66, 0.86, 0.6]} radius={0.02} position={[0, 0.43, 0]} />
      <PRounded part="body" args={[0.66, 0.5, 0.06]} radius={0.01} position={[0, 1.05, -0.26]} />
      <PRounded part="top" args={[0.64, 0.04, 0.58]} radius={0.01} position={[0, 0.88, 0]} />
      {[
        [-0.16, -0.14],
        [0.16, -0.14],
        [-0.16, 0.14],
        [0.16, 0.14],
      ].map(([x, z]) => (
        <PMesh key={`${x}:${z}`} part="top" position={[x, 0.91, z]} rotation={[HALF_PI, 0, 0]}>
          <torusGeometry args={[0.08, 0.014, 6, 18]} />
        </PMesh>
      ))}
      <PRounded part="oven" args={[0.5, 0.44, 0.03]} radius={0.01} position={[0, 0.44, 0.3]} />
      {[-0.18, 0, 0.18].map((x) => (
        <PMesh key={x} part="knobs" position={[x, 0.72, 0.31]} rotation={[HALF_PI, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.02, 10]} />
        </PMesh>
      ))}
    </group>
  )
}

export function RangeHood() {
  return (
    <group>
      {/* pyramid canopy: wide at the bottom, narrow at the duct */}
      <PMesh part="body" position={[0, 0, 0]} rotation={[0, Math.PI / 4, 0]}>
        <cylinderGeometry args={[0.14, 0.42, 0.42, 4]} />
      </PMesh>
      {/* grease filter under the canopy */}
      <PMesh part="filter" position={[0, -0.2, 0]} rotation={[0, Math.PI / 4, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.02, 4]} />
      </PMesh>
      {/* chimney up to the ceiling (wall default y = 1.7 -> duct top at ~2.96) */}
      <PMesh part="body" position={[0, 0.735, 0]}>
        <boxGeometry args={[0.26, 1.05, 0.26]} />
      </PMesh>
    </group>
  )
}

export function Microwave() {
  return (
    <group>
      <PRounded part="body" args={[0.5, 0.3, 0.36]} radius={0.02} position={[0, 0.15, 0]} />
      <PRounded part="door" args={[0.34, 0.22, 0.02]} radius={0.01} position={[-0.04, 0.15, 0.18]} />
      <PRounded part="panel" args={[0.1, 0.22, 0.02]} radius={0.008} position={[0.18, 0.15, 0.18]} />
    </group>
  )
}

export function Washer() {
  return (
    <group>
      <PRounded part="body" args={[0.62, 0.84, 0.6]} radius={0.02} position={[0, 0.42, 0]} />
      <PRounded part="panel" args={[0.56, 0.12, 0.02]} radius={0.008} position={[0, 0.78, 0.3]} />
      <PMesh part="door" position={[0, 0.42, 0.3]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.17, 0.025, 10, 26]} />
      </PMesh>
      <PMesh part="door" position={[0, 0.42, 0.31]}>
        <circleGeometry args={[0.16, 26]} />
      </PMesh>
    </group>
  )
}

export function Kettle() {
  return (
    <group>
      <PMesh part="body" position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.075, 0.09, 0.2, 18]} />
      </PMesh>
      <PMesh part="body" position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.06, 16, 10]} />
      </PMesh>
      <PMesh part="handle" position={[0, 0.16, -0.1]} rotation={[0.3, 0, 0]}>
        <torusGeometry args={[0.06, 0.012, 8, 18, Math.PI]} />
      </PMesh>
      <PMesh part="base" position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.095, 0.1, 0.04, 18]} />
      </PMesh>
    </group>
  )
}

export function Blender() {
  return (
    <group>
      <PRounded part="base" args={[0.16, 0.18, 0.16]} radius={0.03} position={[0, 0.09, 0]} />
      <PMesh part="jar" position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 0.2, 16]} />
      </PMesh>
      <PMesh part="jar" position={[0, 0.37, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.03, 16]} />
      </PMesh>
    </group>
  )
}

export function Toaster() {
  return (
    <group>
      <PRounded part="body" args={[0.28, 0.18, 0.18]} radius={0.04} position={[0, 0.09, 0]} />
      {[-0.06, 0.06].map((x) => (
        <PMesh key={x} part="slots" position={[x, 0.18, 0]}>
          <boxGeometry args={[0.09, 0.012, 0.12]} />
        </PMesh>
      ))}
    </group>
  )
}

export function CoffeeMachine() {
  return (
    <group>
      <PRounded part="body" args={[0.3, 0.34, 0.3]} radius={0.02} position={[0, 0.17, 0]} />
      <PRounded part="front" args={[0.24, 0.16, 0.02]} radius={0.01} position={[0, 0.24, 0.15]} />
      <PMesh part="tray" position={[0, 0.05, 0.19]}>
        <boxGeometry args={[0.2, 0.02, 0.1]} />
      </PMesh>
      <PMesh part="body" position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.04, 14]} />
      </PMesh>
    </group>
  )
}

// ————————————————————————— Ванная —————————————————————————

/**
 * Freestanding oval tub. The outer shell is a fluted ("ribbed") cylinder whose
 * vertices are displaced radially by cos(36·θ), then squashed on Z to become an
 * oval — one mesh, one material, no extra draw calls for the fluting.
 */
function useFlutedOval(radiusTop: number, radiusBottom: number, height: number, squash: number, flutes: number) {
  const geometry = useMemo(() => {
    const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 72, 1, true)
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const theta = Math.atan2(z, x)
      const r = Math.hypot(x, z)
      const wave = 1 + 0.022 * Math.cos(flutes * theta)
      pos.setX(i, (x / r) * r * wave)
      pos.setZ(i, (z / r) * r * wave)
    }
    geo.computeVertexNormals()
    geo.scale(1, 1, squash)
    return geo
  }, [radiusTop, radiusBottom, height, squash, flutes])
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}

/** Floor-standing brass filler beside the tub, with a short inward gooseneck. */
function BathFiller() {
  const spout = useMemo(() => {
    const baseX = 1.03
    const riserTop = 0.68
    // The stand is outside the tub (x > 0.85). The last vertical segment ends
    // over the open bowl, above the rim, and never crosses the rim itself.
    const points = [
      new THREE.Vector3(baseX, riserTop - 0.012, 0),
      new THREE.Vector3(baseX - 0.012, 0.725, 0),
      new THREE.Vector3(baseX - 0.075, 0.755, 0),
      new THREE.Vector3(baseX - 0.17, 0.735, 0),
      new THREE.Vector3(baseX - 0.3, 0.68, 0),
      new THREE.Vector3(baseX - 0.3, 0.62, 0),
    ]
    return {
      geometry: taperedTubeGeometry(points, 0.018, 0.016, 28, 10),
      baseX,
      riserTop,
    }
  }, [])
  useEffect(() => () => spout.geometry.dispose(), [spout.geometry])

  return (
    <group>
      {/* Weighted foot starts on the floor; the riser starts inside its top. */}
      <PMesh part="tap" position={[spout.baseX, 0.02, 0]}>
        <cylinderGeometry args={[0.06, 0.075, 0.04, 24]} />
      </PMesh>
      <PMesh part="tap" position={[spout.baseX, (0.04 + spout.riserTop) / 2, 0]}>
        <cylinderGeometry args={[0.018, 0.022, spout.riserTop - 0.04, 16]} />
      </PMesh>
      <PMesh part="tap" geometry={spout.geometry} />
      {/* A compact valve and lever project sideways from the stand. */}
      <PMesh part="tap" position={[spout.baseX, 0.48, 0.025]} rotation={[HALF_PI, 0, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.05, 16]} />
      </PMesh>
      <PMesh part="tap" position={[spout.baseX, 0.48, 0.09]} rotation={[HALF_PI, 0, 0]}>
        <capsuleGeometry args={[0.008, 0.06, 4, 8]} />
      </PMesh>
    </group>
  )
}

export function Bathtub() {
  const squash = 0.47
  const outer = useFlutedOval(0.85, 0.76, 0.52, squash, 36)
  const inner = useFlutedOval(0.78, 0.7, 0.44, squash, 36)
  return (
    <group>
      <PMesh part="body" geometry={outer} position={[0, 0.28, 0]} />
      <PMesh part="body" geometry={inner} position={[0, 0.32, 0]} side={THREE.BackSide} />
      {/* rim */}
      <PMesh part="body" position={[0, 0.545, 0]} rotation={[HALF_PI, 0, 0]} scale={[1, squash, 1]}>
        <torusGeometry args={[0.815, 0.035, 12, 72]} />
      </PMesh>
      {/* base plinth */}
      <PMesh part="body" position={[0, 0.03, 0]} scale={[1, 1, squash]}>
        <cylinderGeometry args={[0.64, 0.68, 0.06, 48]} />
      </PMesh>
      <PMesh part="body" position={[0, 0.03, 0]} rotation={[HALF_PI, 0, 0]} scale={[1, squash, 1]}>
        <torusGeometry args={[0.66, 0.03, 10, 48]} />
      </PMesh>
      {/* water */}
      <PMesh part="water" position={[0, 0.44, 0]} rotation={[-HALF_PI, 0, 0]} scale={[1, squash, 1]}>
        <circleGeometry args={[0.74, 48]} />
      </PMesh>
      <BathFiller />
    </group>
  )
}

export function Toilet() {
  return (
    <group>
      {/* Pedestal and an open, tapered bowl — no closed dome on top. */}
      <PMesh part="body" position={[0, 0.12, 0.04]} scale={[1, 1, 1.2]}>
        <cylinderGeometry args={[0.14, 0.18, 0.24, 28]} />
      </PMesh>
      <PMesh part="body" position={[0, 0.34, 0.06]} scale={[1, 1, 1.25]} side={THREE.DoubleSide}>
        <cylinderGeometry args={[0.19, 0.14, 0.24, 32, 1, true]} />
      </PMesh>
      <PMesh part="body" position={[0, 0.22, 0.06]} scale={[1, 1, 1.25]}>
        <cylinderGeometry args={[0.14, 0.14, 0.025, 28]} />
      </PMesh>
      {/* A flat seat ring with a recessed dark bottom reads as an open bowl. */}
      <PMesh part="seat" position={[0, 0.475, 0.06]} rotation={[HALF_PI, 0, 0]} scale={[1, 1.25, 1]}>
        <torusGeometry args={[0.155, 0.025, 10, 32]} />
      </PMesh>
      <PMesh part="seat" tint="#4A4A4A" position={[0, 0.245, 0.06]} rotation={[-HALF_PI, 0, 0]} scale={[1, 1.25, 1]}>
        <circleGeometry args={[0.125, 28]} />
      </PMesh>
      {/* Rectangular cistern with a full-width, flat lid flush to its body. */}
      <PRounded part="tank" args={[0.42, 0.36, 0.18]} radius={0.025} position={[0, 0.62, -0.22]} />
      <PRounded part="tank" args={[0.42, 0.024, 0.18]} radius={0.008} position={[0, 0.812, -0.22]} />
      {/* Optional small flush button, centred on the lid rather than a hat-like cap. */}
      <PMesh part="tank" tint="#777777" position={[0, 0.827, -0.22]}>
        <cylinderGeometry args={[0.022, 0.022, 0.006, 20]} />
      </PMesh>
    </group>
  )
}

export function SinkVanity() {
  const basinGeometry = useMemo(
    () =>
      roundedBasinGeometry({
        width: 0.64,
        depth: 0.38,
        height: 0.075,
        wall: 0.025,
        bottom: 0.012,
        cornerRadius: 0.14,
      }),
    [],
  )
  useEffect(() => () => basinGeometry.dispose(), [basinGeometry])

  return (
    <group>
      {/* carcass on a plinth */}
      <PRounded part="vanity" args={[0.96, 0.68, 0.5]} radius={0.02} position={[0, 0.42, 0]} />
      <PMesh part="vanity" position={[0, 0.04, 0]}>
        <boxGeometry args={[0.9, 0.08, 0.44]} />
      </PMesh>
      {/* two drawer fronts with brass pulls */}
      {[-0.24, 0.24].map((x) => (
        <PRounded key={x} part="vanity" args={[0.42, 0.24, 0.025]} radius={0.008} position={[x, 0.44, 0.25]} />
      ))}
      {[-0.24, 0.24].map((x) => (
        <PMesh key={x} part="handles" position={[x, 0.5, 0.27]}>
          <capsuleGeometry args={[0.012, 0.1, 4, 10]} />
        </PMesh>
      ))}
      {/* The top is at y = 0.81. This is a low, open vessel basin, not a dome. */}
      <PRounded part="basin" args={[1.0, 0.05, 0.56]} radius={0.02} position={[0, 0.785, 0]} />
      <PMesh part="basin" geometry={basinGeometry} position={[0, 0.81, 0.02]} side={THREE.DoubleSide} />
      {/* Drain sits on the inner floor at y = 0.822. */}
      <PMesh part="tap" position={[0, 0.824, 0.02]}>
        <cylinderGeometry args={[0.035, 0.035, 0.004, 24]} />
      </PMesh>
      <PMesh part="basin" tint="#666666" position={[0, 0.827, 0.02]} rotation={[-HALF_PI, 0, 0]}>
        <circleGeometry args={[0.022, 20]} />
      </PMesh>
      {/* Rear-centre mixer; the clean cut ends just above the basin rim. */}
      <Mixer baseY={0.81} backZ={-0.215} bowlZ={0.02} spoutBottomY={0.91} />
    </group>
  )
}

export function Mirror() {
  // Scalloped (wavy) rim: a ring of overlapping flattened beads around an oval.
  const beads = Array.from({ length: 18 }, (_, index) => {
    const a = (index / 18) * Math.PI * 2
    return { x: Math.cos(a) * 0.42, y: Math.sin(a) * 0.5, a }
  })
  return (
    <group>
      <PMesh part="glass" position={[0, 0, -0.015]} scale={[1, 1.2, 1]}>
        <circleGeometry args={[0.42, 44]} />
      </PMesh>
      {beads.map((b) => (
        <PMesh
          key={b.a.toFixed(3)}
          part="frame"
          position={[b.x, b.y, 0]}
          rotation={[0, 0, b.a]}
          scale={[1, 0.62, 0.55]}
        >
          <sphereGeometry args={[0.075, 14, 10]} />
        </PMesh>
      ))}
      <PMesh part="frame" position={[0, 0, -0.005]} scale={[1, 1.2, 1]}>
        <torusGeometry args={[0.4, 0.028, 10, 48]} />
      </PMesh>
    </group>
  )
}

export function TowelsStack() {
  const rows = [0.06, 0.13, 0.2]
  return (
    <group>
      {rows.map((y, index) => (
        <PRounded
          key={y}
          part={index === rows.length - 1 ? 'accent' : 'towels'}
          args={[0.36, 0.07, 0.28]}
          radius={0.03}
          position={[0, y, 0]}
        />
      ))}
    </group>
  )
}

export function LaundryBasket() {
  const weave = useMemo(() => new THREE.CylinderGeometry(0.24, 0.2, 0.4, 18, 1, true), [])
  useEffect(() => () => weave.dispose(), [weave])
  return (
    <group>
      <PMesh part="basket" position={[0, 0.2, 0]} geometry={weave} />
      <PMesh part="basket" position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.04, 18]} />
      </PMesh>
      {/* rim */}
      <PMesh part="basket" position={[0, 0.4, 0]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.24, 0.018, 8, 22]} />
      </PMesh>
      {/* wicker ribs */}
      {Array.from({ length: 10 }, (_, index) => {
        const angle = (index / 10) * Math.PI * 2
        return (
          <PMesh
            key={index}
            part="basket"
            position={[Math.cos(angle) * 0.22, 0.2, Math.sin(angle) * 0.22]}
            rotation={[0, -angle, 0.1]}
          >
            <boxGeometry args={[0.03, 0.38, 0.03]} />
          </PMesh>
        )
      })}
      <PMesh part="linen" position={[0, 0.34, 0]} scale={[1, 0.85, 1]}>
        <sphereGeometry args={[0.19, 16, 10]} />
      </PMesh>
      <PMesh part="linen" position={[0.1, 0.4, 0.06]} scale={[1, 0.7, 1]}>
        <sphereGeometry args={[0.11, 12, 8]} />
      </PMesh>
    </group>
  )
}

export function BathMat() {
  // Scalloped edge: a ring of flattened lobes around an oval mat.
  const lobes = useMemo(() => new THREE.SphereGeometry(0.075, 12, 8), [])
  useEffect(() => () => lobes.dispose(), [lobes])
  return (
    <group>
      <PMesh part="fabric" position={[0, 0.012, 0]} scale={[1.35, 1, 1]}>
        <cylinderGeometry args={[0.3, 0.3, 0.024, 36]} />
      </PMesh>
      <PInstancedMesh
        part="fabric"
        geometry={lobes}
        items={Array.from({ length: 18 }, (_, index) => {
          const angle = (index / 18) * Math.PI * 2
          return {
            position: [Math.cos(angle) * 0.4, 0.033, Math.sin(angle) * 0.3] as [number, number, number],
            scale: [1, 0.34, 1] as [number, number, number],
            rotationZ: 0,
          }
        })}
      />
    </group>
  )
}

export function SoapDispenser() {
  return (
    <group>
      <PMesh part="glass" position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 0.16, 14]} />
      </PMesh>
      <PMesh part="pump" position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.06, 8]} />
      </PMesh>
      <PMesh part="pump" position={[0.03, 0.21, 0]}>
        <boxGeometry args={[0.06, 0.015, 0.02]} />
      </PMesh>
    </group>
  )
}

export function ToothbrushHolder() {
  return (
    <group>
      <PMesh part="cup" position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.045, 0.04, 0.12, 14]} />
      </PMesh>
      {[-0.015, 0.015].map((x) => (
        <PMesh key={x} part="brushes" position={[x, 0.16, 0]} rotation={[0.15 * x * 60, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.16, 8]} />
        </PMesh>
      ))}
    </group>
  )
}

// ————————————————————————— Кабинет / винтаж —————————————————————————

export function Globe() {
  return (
    <group>
      <PMesh part="sphere" position={[0, 0.28, 0]}>
        <sphereGeometry args={[0.16, 22, 16]} />
      </PMesh>
      <PMesh part="ring" position={[0, 0.28, 0]} rotation={[0.4, 0, 0]}>
        <torusGeometry args={[0.2, 0.01, 8, 26]} />
      </PMesh>
      <PMesh part="stand" position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
      </PMesh>
      <PMesh part="stand" position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.04, 18]} />
      </PMesh>
    </group>
  )
}

export function WallClock() {
  // Flat case flush with the wall: rim in the wall plane, dial slightly
  // recessed, hands 5 mm in front of the dial and inside its radius.
  const rim = 0.24
  return (
    <group>
      {/* rim — lies in the wall plane, only its tube reaches back towards it */}
      <PMesh part="case" position={[0, 0, 0.01]}>
        <torusGeometry args={[rim, 0.03, 12, 40]} />
      </PMesh>
      {/* recessed light dial */}
      <PMesh part="face" position={[0, 0, 0.008]}>
        <circleGeometry args={[rim - 0.022, 36]} />
      </PMesh>
      {/* hands, 5 mm off the dial, both inside the dial radius */}
      <PMesh part="hands" position={[0, 0.045, 0.015]}>
        <boxGeometry args={[0.012, 0.15, 0.006]} />
      </PMesh>
      <PMesh part="hands" position={[0.038, -0.008, 0.015]} rotation={[0, 0, -0.85]}>
        <boxGeometry args={[0.01, 0.11, 0.006]} />
      </PMesh>
      <PMesh part="hands" position={[0, 0, 0.016]}>
        <sphereGeometry args={[0.012, 12, 10]} />
      </PMesh>
    </group>
  )
}

export function Typewriter() {
  return (
    <group>
      <PRounded part="body" args={[0.34, 0.16, 0.28]} radius={0.03} position={[0, 0.1, 0]} />
      <PMesh part="roller" position={[0, 0.2, -0.1]} rotation={[HALF_PI, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.32, 12]} />
      </PMesh>
      {[-0.08, 0, 0.08].map((x) =>
        [-0.05, 0.03].map((z) => (
          <PMesh key={`${x}:${z}`} part="keys" position={[x, 0.19, z]}>
            <cylinderGeometry args={[0.02, 0.022, 0.02, 10]} />
          </PMesh>
        )),
      )}
    </group>
  )
}

export function VintagePhone() {
  return (
    <group>
      <PRounded part="body" args={[0.24, 0.16, 0.2]} radius={0.03} position={[0, 0.08, 0]} />
      <PMesh part="dial" position={[0, 0.1, 0.1]} rotation={[0.5, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 20]} />
      </PMesh>
      <PMesh part="handset" position={[0, 0.19, 0]} rotation={[0, 0, HALF_PI]}>
        <capsuleGeometry args={[0.025, 0.16, 6, 12]} />
      </PMesh>
    </group>
  )
}

export function Blinds() {
  const slats = Array.from({ length: 9 }, (_, index) => 0.17 - index * 0.055)
  const slatGeometry = useMemo(() => new THREE.BoxGeometry(1.5, 0.042, 0.014), [])
  useEffect(() => () => slatGeometry.dispose(), [slatGeometry])
  return (
    <group>
      <PMesh part="rail" position={[0, 0.21, 0]}>
        <boxGeometry args={[1.56, 0.05, 0.08]} />
      </PMesh>
      <PInstancedMesh
        part="slats"
        geometry={slatGeometry}
        items={slats.map((y) => ({ position: [0, y, 0.012], scale: [1, 1, 1], rotationZ: 0 }))}
      />
      {/* bottom rail + two ladders */}
      <PMesh part="rail" position={[0, slats[slats.length - 1] - 0.03, 0.02]}>
        <boxGeometry args={[1.5, 0.035, 0.03]} />
      </PMesh>
      {[-0.6, 0.6].map((x) => (
        <PMesh key={x} part="rail" position={[x, 0.05, 0.028]}>
          <boxGeometry args={[0.016, 0.34, 0.008]} />
        </PMesh>
      ))}
    </group>
  )
}

export function CoatRack() {
  const hookGeometry = useMemo(
    () =>
      taperedTubeGeometry(
        [
          new THREE.Vector3(0.018, 1.47, 0),
          new THREE.Vector3(0.07, 1.47, 0),
          new THREE.Vector3(0.14, 1.48, 0),
          new THREE.Vector3(0.18, 1.52, 0),
          new THREE.Vector3(0.19, 1.58, 0),
        ],
        0.012,
        0.008,
        20,
        8,
      ),
    [],
  )
  useEffect(() => () => hookGeometry.dispose(), [hookGeometry])

  return (
    <group>
      {/* Weighted round foot and a perfectly vertical central pole. */}
      <PMesh part="wood" position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.24, 0.26, 0.05, 32]} />
      </PMesh>
      <PMesh part="wood" position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.018, 0.022, 1.6, 16]} />
      </PMesh>
      <PMesh part="wood" position={[0, 1.47, 0]}>
        <cylinderGeometry args={[0.027, 0.027, 0.04, 20]} />
      </PMesh>
      <PMesh part="wood" position={[0, 1.65, 0]}>
        <sphereGeometry args={[0.025, 16, 10]} />
      </PMesh>
      {/* Six identical, gently upturned hooks share the pole collar. */}
      {Array.from({ length: 6 }, (_, index) => (
        <PMesh key={index} part="wood" geometry={hookGeometry} rotation={[0, (index * Math.PI) / 3, 0]} />
      ))}
      {/* The hat rests on the free edge of the base, beside (not through) the pole. */}
      <PMesh part="hat" position={[0.17, 0.056, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.012, 20]} />
      </PMesh>
      <PMesh part="hat" position={[0.17, 0.091, 0]}>
        <cylinderGeometry args={[0.04, 0.045, 0.06, 20]} />
      </PMesh>
    </group>
  )
}

export function Radiator() {
  const sectionGeometry = useMemo(() => new THREE.CylinderGeometry(0.028, 0.028, 0.5, 10), [])
  useEffect(() => () => sectionGeometry.dispose(), [sectionGeometry])
  return (
    <group>
      <PInstancedMesh
        part="metal"
        geometry={sectionGeometry}
        items={Array.from({ length: 9 }, (_, index) => ({
          position: [-0.32 + index * 0.08, 0, 0] as [number, number, number],
          scale: [1, 1, 1] as [number, number, number],
          rotationZ: 0,
        }))}
      />
      <PMesh part="metal" position={[0, 0.26, 0]} rotation={[0, 0, HALF_PI]}>
        <cylinderGeometry args={[0.03, 0.03, 0.76, 10]} />
      </PMesh>
      <PMesh part="metal" position={[0, -0.26, 0]} rotation={[0, 0, HALF_PI]}>
        <cylinderGeometry args={[0.03, 0.03, 0.76, 10]} />
      </PMesh>
    </group>
  )
}

export function FileBoxes() {
  return (
    <group>
      {[0.08, 0.24, 0.4].map((y, index) => (
        <PRounded
          key={y}
          part={index === 1 ? 'folders' : 'boxes'}
          args={[0.34, 0.16, 0.26]}
          radius={0.015}
          position={[0, y, 0]}
        />
      ))}
      {[0.08, 0.24, 0.4].map((y) => (
        <PMesh key={y} part="labels" position={[0, y, 0.14]}>
          <boxGeometry args={[0.1, 0.05, 0.01]} />
        </PMesh>
      ))}
    </group>
  )
}

// ————————————————————————— Быт и уют —————————————————————————

export function Speaker() {
  return (
    <group>
      <PRounded part="body" args={[0.16, 0.26, 0.16]} radius={0.03} position={[0, 0.13, 0]} />
      <PMesh part="grille" position={[0, 0.13, 0.08]}>
        <circleGeometry args={[0.055, 18]} />
      </PMesh>
    </group>
  )
}

export function TvScreen() {
  return (
    <group>
      <PRounded part="frame" args={[0.86, 0.5, 0.04]} radius={0.015} position={[0, 0.42, 0]} />
      <PMesh part="screen" position={[0, 0.42, 0.025]}>
        <planeGeometry args={[0.78, 0.43]} />
      </PMesh>
      <PMesh part="stand" position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
      </PMesh>
      <PMesh part="stand" position={[0, 0.02, 0]}>
        <boxGeometry args={[0.34, 0.03, 0.2]} />
      </PMesh>
    </group>
  )
}

export function Mug() {
  return (
    <group>
      <PMesh part="ceramic" position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.04, 0.036, 0.1, 16]} />
      </PMesh>
      <PMesh part="ceramic" position={[0.05, 0.05, 0]} rotation={[0, 0, HALF_PI]}>
        <torusGeometry args={[0.028, 0.008, 8, 16, Math.PI]} />
      </PMesh>
    </group>
  )
}

export function Bowl() {
  return (
    <group>
      <PMesh part="ceramic" position={[0, 0.035, 0]}>
        <sphereGeometry args={[0.07, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </PMesh>
      <PMesh part="ceramic" position={[0, 0.02, 0]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.055, 0.012, 8, 20]} />
      </PMesh>
    </group>
  )
}

export function CuttingBoard() {
  return (
    <group>
      <PRounded part="wood" args={[0.26, 0.02, 0.18]} radius={0.02} position={[0, 0.01, 0]} />
      <PMesh part="wood" position={[0.1, 0.02, 0]}>
        <torusGeometry args={[0.025, 0.008, 6, 14]} />
      </PMesh>
    </group>
  )
}

export function SpiceJars() {
  return (
    <group>
      {[-0.12, 0, 0.12].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <PMesh part="jars" position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.14, 14]} />
          </PMesh>
          <PMesh part="spices" position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 14]} />
          </PMesh>
          <PMesh part="lids" position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.048, 0.048, 0.03, 14]} />
          </PMesh>
        </group>
      ))}
    </group>
  )
}

export function PhotoFrameSmall() {
  return (
    <group>
      <PRounded part="frame" args={[0.18, 0.22, 0.02]} radius={0.01} position={[0, 0.11, 0]} />
      <PMesh part="photo" position={[0, 0.11, 0.012]}>
        <planeGeometry args={[0.14, 0.18]} />
      </PMesh>
    </group>
  )
}

export function PlantPot() {
  return (
    <group>
      <PMesh part="pot" position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.08, 0.06, 0.16, 16]} />
      </PMesh>
      {[0, 1, 2, 3, 4].map((index) => {
        const angle = (index / 5) * Math.PI * 2
        return (
          <PMesh
            key={index}
            part="leaves"
            position={[Math.cos(angle) * 0.05, 0.22, Math.sin(angle) * 0.05]}
            rotation={[0.5 * Math.sin(angle), 0, 0.5 * Math.cos(angle)]}
          >
            <sphereGeometry args={[0.06, 10, 8]} />
          </PMesh>
        )
      })}
    </group>
  )
}

export function VaseBranches() {
  return (
    <group>
      <PMesh part="vase" position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.28, 16]} />
      </PMesh>
      {[0, 1, 2].map((index) => (
        <PMesh
          key={index}
          part="branches"
          position={[(index - 1) * 0.03, 0.42, 0]}
          rotation={[0.12 * (index - 1), 0, 0.18 * (index - 1)]}
        >
          <cylinderGeometry args={[0.006, 0.008, 0.4, 6]} />
        </PMesh>
      ))}
    </group>
  )
}

export function SakuraBranch() {
  const vaseGeometry = useMemo(() => {
    const profile: [number, number][] = [
      [0, 0],
      [0.052, 0],
      [0.065, 0.018],
      [0.078, 0.1],
      [0.074, 0.17],
      [0.06, 0.235],
      [0.052, 0.235],
      [0.052, 0.2],
      [0.064, 0.12],
      [0.044, 0.025],
      [0, 0.025],
    ]
    return new THREE.LatheGeometry(
      profile.map(([radius, y]) => new THREE.Vector2(radius, y)),
      40,
    )
  }, [])
  const flowerGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.012, 1), [])

  const branches = useMemo(() => {
    const mainSpecs: { points: THREE.Vector3[]; start: number; end: number }[] = [
      {
        start: 0.009,
        end: 0.002,
        points: [
          new THREE.Vector3(0, 0.035, 0),
          new THREE.Vector3(0, 0.16, 0),
          new THREE.Vector3(-0.015, 0.25, 0.005),
          new THREE.Vector3(-0.07, 0.38, 0.02),
          new THREE.Vector3(-0.13, 0.52, 0.04),
          new THREE.Vector3(-0.18, 0.66, 0.06),
        ],
      },
      {
        start: 0.009,
        end: 0.002,
        points: [
          new THREE.Vector3(0, 0.035, 0),
          new THREE.Vector3(0, 0.16, 0),
          new THREE.Vector3(0.015, 0.25, -0.005),
          new THREE.Vector3(0.06, 0.39, -0.025),
          new THREE.Vector3(0.12, 0.53, -0.04),
          new THREE.Vector3(0.17, 0.67, -0.02),
        ],
      },
      {
        start: 0.008,
        end: 0.002,
        points: [
          new THREE.Vector3(0, 0.035, 0),
          new THREE.Vector3(0, 0.16, 0),
          new THREE.Vector3(0.005, 0.25, 0.015),
          new THREE.Vector3(-0.02, 0.39, 0.07),
          new THREE.Vector3(-0.04, 0.53, 0.12),
          new THREE.Vector3(0.01, 0.65, 0.17),
        ],
      },
    ]
    const main = mainSpecs.map((spec) => ({
      curve: new THREE.CatmullRomCurve3(spec.points, false, 'centripetal'),
      geometry: taperedTubeGeometry(spec.points, spec.start, spec.end, 28, 8),
      isTwig: false,
    }))
    const twigs = main.flatMap((branch, branchIndex) =>
      [0.52, 0.72].map((t, twigIndex) => {
        const start = branch.curve.getPointAt(t)
        const tangent = branch.curve.getTangentAt(t).normalize()
        const side = new THREE.Vector3(-tangent.z, 0, tangent.x)
        if (side.lengthSq() < 0.0001) side.set(1, 0, 0)
        side
          .normalize()
          .multiplyScalar((branchIndex % 2 === 0 ? 1 : -1) * (twigIndex === 0 ? 1 : -1) * 0.065)
        const end = start
          .clone()
          .add(side)
          .add(new THREE.Vector3(0, 0.065, (twigIndex === 0 ? 1 : -1) * 0.015))
        const middle = start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0.025, 0))
        const points = [start, middle, end]
        return {
          curve: new THREE.CatmullRomCurve3(points, false, 'centripetal'),
          geometry: taperedTubeGeometry(points, 0.004, 0.0015, 14, 6),
          isTwig: true,
        }
      }),
    )
    return [...main, ...twigs]
  }, [])

  const flowerItems = useMemo(() => {
    const items: InstancedItem[] = []
    branches.forEach((branch, branchIndex) => {
      const stops = branch.isTwig ? [0.35, 0.65, 0.9] : [0.55, 0.7, 0.84, 0.95]
      stops.forEach((t, flowerIndex) => {
        const point = branch.curve.getPointAt(t)
        const tangent = branch.curve.getTangentAt(t)
        const offset = new THREE.Vector3(-tangent.z, 0, tangent.x)
        if (offset.lengthSq() < 0.0001) offset.set(1, 0, 0)
        offset.normalize()
        ;[-1, 1].forEach((side) => {
          const p = point.clone().addScaledVector(offset, side * 0.016)
          p.y += side === 1 ? 0.006 : -0.002
          items.push({
            position: [p.x, p.y, p.z],
            scale: [0.78 + ((branchIndex + flowerIndex) % 3) * 0.1, 0.48, 0.78],
            rotationZ: (branchIndex * 1.7 + flowerIndex * 0.9 + side) * 0.4,
            tint: side === 1 ? '#FFFFFF' : '#F4C7D0',
          })
        })
      })
    })
    return items
  }, [branches])

  useEffect(
    () => () => {
      vaseGeometry.dispose()
      flowerGeometry.dispose()
      branches.forEach((branch) => branch.geometry.dispose())
    },
    [branches, flowerGeometry, vaseGeometry],
  )

  return (
    <group>
      {/* Open, slightly tapered vase; branches begin on its inner floor. */}
      <PMesh part="vase" geometry={vaseGeometry} side={THREE.DoubleSide} />
      <PMesh part="vase" position={[0, 0.235, 0]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.056, 0.004, 8, 36]} />
      </PMesh>
      {branches.map((branch, index) => (
        <PMesh key={index} part="branches" geometry={branch.geometry} side={THREE.DoubleSide} />
      ))}
      {/* Sixty small buds along the upper twigs, batched in one draw call. */}
      <PInstancedMesh part="flowers" geometry={flowerGeometry} items={flowerItems} />
    </group>
  )
}

export function Cactus() {
  return (
    <group>
      <PMesh part="pot" position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.07, 0.055, 0.12, 16]} />
      </PMesh>
      <PMesh part="cactus" position={[0, 0.22, 0]}>
        <capsuleGeometry args={[0.05, 0.2, 6, 12]} />
      </PMesh>
      <PMesh part="cactus" position={[0.06, 0.24, 0]} rotation={[0, 0, -0.7]}>
        <capsuleGeometry args={[0.028, 0.1, 4, 10]} />
      </PMesh>
    </group>
  )
}

export function WateringCan() {
  return (
    <group>
      <PMesh part="metal" position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.16, 16]} />
      </PMesh>
      <PMesh part="metal" position={[0.08, 0.12, 0]} rotation={[0, 0, -0.9]}>
        <cylinderGeometry args={[0.01, 0.02, 0.16, 8]} />
      </PMesh>
      <PMesh part="metal" position={[-0.06, 0.14, 0]} rotation={[0, 0, Math.PI / 2.2]}>
        <torusGeometry args={[0.05, 0.008, 6, 14, Math.PI]} />
      </PMesh>
    </group>
  )
}

export function PetBowl() {
  return (
    <group>
      <PRounded part="stand" args={[0.3, 0.03, 0.18]} radius={0.01} position={[0, 0.015, 0]} />
      {[-0.08, 0.08].map((x) => (
        <PMesh key={x} part="bowls" position={[x, 0.05, 0]}>
          <cylinderGeometry args={[0.05, 0.04, 0.05, 16]} />
        </PMesh>
      ))}
    </group>
  )
}

export function PetHouse() {
  return (
    <group>
      <PRounded part="body" args={[0.5, 0.4, 0.46]} radius={0.06} position={[0, 0.2, 0]} />
      <PMesh part="body" position={[0, 0.44, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.34, 0.16, 4]} />
      </PMesh>
      <PMesh part="cushion" position={[0, 0.06, 0.2]}>
        <boxGeometry args={[0.2, 0.08, 0.14]} />
      </PMesh>
    </group>
  )
}

export function RobotVacuum() {
  return (
    <group>
      <PMesh part="body" position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.16, 0.17, 0.09, 28]} />
      </PMesh>
      <PMesh part="sensor" position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.03, 12]} />
      </PMesh>
    </group>
  )
}

export function Fan() {
  return (
    <group>
      <PMesh part="body" position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.05, 20]} />
      </PMesh>
      <PMesh part="body" position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.34, 8]} />
      </PMesh>
      <PMesh part="blades" position={[0, 0.38, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.11, 0.014, 8, 24]} />
      </PMesh>
      {[0, 1, 2].map((index) => (
        <PMesh
          key={index}
          part="blades"
          position={[0, 0.38, 0]}
          rotation={[0.2, (index / 3) * Math.PI * 2, 0]}
        >
          <boxGeometry args={[0.09, 0.01, 0.03]} />
        </PMesh>
      ))}
    </group>
  )
}

export function Dumbbells() {
  return (
    <group>
      <PRounded part="rack" args={[0.4, 0.04, 0.16]} radius={0.01} position={[0, 0.14, 0]} />
      {[-0.14, 0.14].map((x) => (
        <group key={x} position={[x, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <PMesh part="weights">
            <cylinderGeometry args={[0.015, 0.015, 0.14, 8]} />
          </PMesh>
          {[-0.05, 0.05].map((y) => (
            <PMesh key={y} part="weights" position={[0, y, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.025, 14]} />
            </PMesh>
          ))}
        </group>
      ))}
    </group>
  )
}

export function Slippers() {
  return (
    <group>
      {[-0.06, 0.06].map((x) => (
        <PRounded key={x} part="fabric" args={[0.1, 0.05, 0.24]} radius={0.02} position={[x, 0.025, 0]} />
      ))}
    </group>
  )
}

export function BookSingle() {
  return (
    <group>
      <PRounded part="pages" args={[0.16, 0.04, 0.22]} radius={0.008} position={[0, 0.02, 0]} />
      <PRounded part="cover" args={[0.17, 0.012, 0.23]} radius={0.004} position={[0, 0.045, 0]} />
      <PRounded part="cover" args={[0.17, 0.012, 0.23]} radius={0.004} position={[0, 0.004, 0]} />
    </group>
  )
}


// ————————————————————————— Новая волна мебели —————————————————————————

/** Base-cabinet run with oak worktop: the backbone of the L-shaped kitchen. */
export function KitchenCounter() {
  const doors = [-0.86, -0.29, 0.29, 0.86]
  return (
    <group>
      <PRounded part="carcass" args={[2.4, 0.82, 0.58]} radius={0.015} position={[0, 0.47, 0]} />
      <PMesh part="carcass" position={[0, 0.05, 0]}>
        <boxGeometry args={[2.34, 0.1, 0.52]} />
      </PMesh>
      <PRounded part="top" args={[2.46, 0.045, 0.64]} radius={0.012} position={[0, 0.902, 0]} />
      {doors.map((x) => (
        <group key={x}>
          <PRounded part="doors" args={[0.54, 0.58, 0.025]} radius={0.008} position={[x, 0.5, 0.3]} />
          <PRounded part="doors" args={[0.44, 0.46, 0.012]} radius={0.006} position={[x, 0.5, 0.318]} />
          <PMesh part="handles" position={[x + 0.18, 0.74, 0.33]}>
            <capsuleGeometry args={[0.011, 0.12, 4, 8]} />
          </PMesh>
        </group>
      ))}
      {/* drawer line above the doors */}
      {doors.map((x) => (
        <PRounded key={`d${x}`} part="doors" args={[0.54, 0.16, 0.02]} radius={0.006} position={[x, 0.8, 0.3]} />
      ))}
    </group>
  )
}

/** Wall-mounted cabinet run. */
export function KitchenWallCabinet() {
  const doors = [-0.86, -0.29, 0.29, 0.86]
  return (
    <group>
      <PRounded part="carcass" args={[2.4, 0.74, 0.34]} radius={0.015} position={[0, 0, 0]} />
      {doors.map((x) => (
        <group key={x}>
          <PRounded part="doors" args={[0.55, 0.62, 0.022]} radius={0.008} position={[x, 0, 0.17]} />
          <PRounded part="doors" args={[0.45, 0.5, 0.01]} radius={0.006} position={[x, 0, 0.185]} />
          <PMesh part="handles" position={[x + 0.18, -0.26, 0.2]}>
            <capsuleGeometry args={[0.01, 0.1, 4, 8]} />
          </PMesh>
        </group>
      ))}
    </group>
  )
}

/** Banker's desk lamp: brass base/stem, green glass shade. */
export function DeskLamp() {
  return (
    <group>
      <PMesh part="base" position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.085, 0.1, 0.03, 24]} />
      </PMesh>
      <PMesh part="base" position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.014, 0.02, 0.36, 12]} />
      </PMesh>
      {/* arm */}
      <PMesh part="base" position={[0.05, 0.4, 0]} rotation={[0, 0, -0.5]}>
        <cylinderGeometry args={[0.011, 0.011, 0.24, 10]} />
      </PMesh>
      {/* green glass shade (half capsule) — lit from inside, softly */}
      <PMesh part="shade" glow={0.45} position={[0.13, 0.46, 0]} rotation={[0, 0, 0.9]} scale={[1, 0.8, 1]}>
        <sphereGeometry args={[0.085, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </PMesh>
      <PMesh part="shade" position={[0.13, 0.46, 0]} rotation={[0, 0, 0.9]} scale={[1, 0.8, 1]}>
        <torusGeometry args={[0.085, 0.008, 8, 24]} />
      </PMesh>
      <mesh position={[0.15, 0.43, 0]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshStandardMaterial color="#fff2dc" emissive="#ffc98a" emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Wooden armchair with arms and a leather cushion (for the desk). */
export function WoodArmchair() {
  return (
    <group>
      {[
        [-0.34, -0.3],
        [0.34, -0.3],
        [-0.34, 0.3],
        [0.34, 0.3],
      ].map(([x, z]) => (
        <PMesh key={`${x}:${z}`} part="wood" position={[x, 0.22, z]}>
          <cylinderGeometry args={[0.028, 0.034, 0.44, 10]} />
        </PMesh>
      ))}
      {/* seat frame + back posts */}
      <PRounded part="wood" args={[0.78, 0.07, 0.72]} radius={0.02} position={[0, 0.46, 0]} />
      {[-0.35, 0.35].map((x) => (
        <PMesh key={x} part="wood" position={[x, 0.75, -0.33]} rotation={[-0.1, 0, 0]}>
          <cylinderGeometry args={[0.026, 0.03, 0.62, 10]} />
        </PMesh>
      ))}
      <PRounded part="wood" args={[0.78, 0.5, 0.06]} radius={0.02} position={[0, 0.86, -0.36]} rotation={[-0.1, 0, 0]} />
      {/* arms */}
      {[-0.4, 0.4].map((x) => (
        <group key={x}>
          <PRounded part="wood" args={[0.06, 0.06, 0.5]} radius={0.015} position={[x, 0.62, 0.02]} />
          <PMesh part="wood" position={[x, 0.53, 0.22]}>
            <cylinderGeometry args={[0.02, 0.02, 0.18, 8]} />
          </PMesh>
        </group>
      ))}
      {/* cushions */}
      <PRounded part="cushion" args={[0.66, 0.13, 0.62]} radius={0.05} position={[0, 0.54, 0.02]} />
      <PRounded part="cushion" args={[0.62, 0.42, 0.11]} radius={0.05} position={[0, 0.86, -0.27]} rotation={[-0.1, 0, 0]} />
    </group>
  )
}

/** Shoji screen: wooden lattice + translucent paper (wall-mounted). */
export function ShojiScreen() {
  const width = 1.86
  const height = 1.92
  const vertical = Array.from({ length: 9 }, (_, index) => -width / 2 + (index * width) / 8)
  const horizontal = Array.from({ length: 7 }, (_, index) => -height / 2 + 0.06 + (index * (height - 0.12)) / 6)
  const barGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  useEffect(() => () => barGeometry.dispose(), [barGeometry])
  return (
    <group>
      {/* paper */}
      <PMesh part="paper" position={[0, 0, -0.012]}>
        <planeGeometry args={[width - 0.08, height - 0.08]} />
      </PMesh>
      {/* frame */}
      <PMesh part="frame" position={[0, height / 2 - 0.02, 0]}>
        <boxGeometry args={[width, 0.05, 0.05]} />
      </PMesh>
      <PMesh part="frame" position={[0, -height / 2 + 0.02, 0]}>
        <boxGeometry args={[width, 0.05, 0.05]} />
      </PMesh>
      {[-width / 2 + 0.02, width / 2 - 0.02].map((x) => (
        <PMesh key={x} part="frame" position={[x, 0, 0]}>
          <boxGeometry args={[0.05, height, 0.05]} />
        </PMesh>
      ))}
      <PInstancedMesh
        part="frame"
        geometry={barGeometry}
        items={vertical.map((x) => ({
          position: [x, 0, 0.004] as [number, number, number],
          scale: [0.014, height - 0.1, 0.014] as [number, number, number],
          rotationZ: 0,
        }))}
      />
      <PInstancedMesh
        part="frame"
        geometry={barGeometry}
        items={horizontal.map((y) => ({
          position: [0, y, 0.008] as [number, number, number],
          scale: [width - 0.1, 0.014, 0.014] as [number, number, number],
          rotationZ: 0,
        }))}
      />
    </group>
  )
}

/** Red paper lantern on a connected wall bracket. */
export function Lantern() {
  const centerY = -0.12
  const centerZ = 0.02
  const rx = 0.18
  const ry = 0.207
  const rz = 0.153
  const ribGeometries = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => {
        const theta = (index / 6) * Math.PI * 2
        const points = Array.from({ length: 17 }, (_, pointIndex) => {
          const phi = -HALF_PI + (pointIndex / 16) * Math.PI
          const radial = Math.max(0, Math.cos(phi)) * 1.018
          return new THREE.Vector3(
            rx * radial * Math.cos(theta),
            centerY + ry * Math.sin(phi),
            centerZ + rz * radial * Math.sin(theta),
          )
        })
        return taperedTubeGeometry(points, 0.003, 0.003, 24, 6)
      }),
    [centerY, centerZ, rx, ry, rz],
  )
  useEffect(() => () => ribGeometries.forEach((geometry) => geometry.dispose()), [ribGeometries])
  const parallels = [-0.1, 0, 0.1].map((dy) => {
    const crossSection = Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2))
    return { dy, radius: rx * crossSection * 1.018, squash: rz / rx }
  })

  return (
    <group>
      {/* Wall plate back is z = -0.17; the arm ends at the suspension cord. */}
      <PMesh part="frame" position={[0, 0.18, -0.161]}>
        <boxGeometry args={[0.08, 0.12, 0.018]} />
      </PMesh>
      <PMesh part="frame" position={[0, 0.18, -0.066]} rotation={[HALF_PI, 0, 0]}>
        <cylinderGeometry args={[0.009, 0.009, 0.172, 10]} />
      </PMesh>
      <PMesh part="frame" position={[0, 0.146, centerZ]}>
        <cylinderGeometry args={[0.008, 0.008, 0.068, 10]} />
      </PMesh>
      {/* Spheroid paper body. */}
      <PMesh
        part="paper"
        glow={0.55}
        glowColor="#ffb08a"
        position={[0, centerY, centerZ]}
        scale={[rx, ry, rz]}
      >
        <sphereGeometry args={[1, 32, 20]} />
      </PMesh>
      {/* Meridian ribs follow the spheroid all the way to both caps. */}
      {ribGeometries.map((geometry, index) => (
        <PMesh key={index} part="frame" geometry={geometry} />
      ))}
      {/* Parallels use the local spheroid radius, not a fixed floating ring. */}
      {parallels.map(({ dy, radius, squash }) => (
        <PMesh
          key={dy}
          part="frame"
          position={[0, centerY + dy, centerZ]}
          rotation={[HALF_PI, 0, 0]}
          scale={[1, squash, 1]}
        >
          <torusGeometry args={[radius, 0.0035, 6, 40]} />
        </PMesh>
      ))}
      {/* Caps meet the body at y = 0.087 and y = -0.327. */}
      <PMesh part="frame" position={[0, centerY + ry + 0.0125, centerZ]}>
        <cylinderGeometry args={[0.05, 0.06, 0.025, 20]} />
      </PMesh>
      <PMesh part="frame" position={[0, centerY - ry - 0.0125, centerZ]}>
        <cylinderGeometry args={[0.06, 0.05, 0.025, 20]} />
      </PMesh>
      <PMesh part="frame" position={[0, -0.371, centerZ]}>
        <cylinderGeometry args={[0.006, 0.006, 0.038, 8]} />
      </PMesh>
    </group>
  )
}

/** Small side plate. */
export function Plate() {
  return (
    <group>
      <PMesh part="ceramic" position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.115, 0.09, 0.024, 26]} />
      </PMesh>
      <PMesh part="ceramic" position={[0, 0.026, 0]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.085, 0.009, 8, 26]} />
      </PMesh>
    </group>
  )
}

/** Tea set: lacquered tray, teapot and two cups. */
export function TeaSet() {
  return (
    <group>
      <PRounded part="wood" args={[0.42, 0.025, 0.3]} radius={0.01} position={[0, 0.012, 0]} />
      {/* teapot */}
      <group position={[-0.1, 0, 0]}>
        <PMesh part="ceramic" position={[0, 0.085, 0]} scale={[1, 0.82, 1]}>
          <sphereGeometry args={[0.075, 22, 16]} />
        </PMesh>
        <PMesh part="ceramic" position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.028, 0.035, 0.02, 14]} />
        </PMesh>
        <PMesh part="ceramic" position={[0.085, 0.095, 0]} rotation={[0, 0, -0.9]}>
          <cylinderGeometry args={[0.012, 0.02, 0.07, 10]} />
        </PMesh>
        <PMesh part="ceramic" position={[-0.075, 0.09, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.045, 0.009, 6, 16, Math.PI]} />
        </PMesh>
      </group>
      {[0.1, 0.17].map((x) => (
        <PMesh key={x} part="ceramic" position={[x, 0.05, 0.06]}>
          <cylinderGeometry args={[0.032, 0.026, 0.06, 16]} />
        </PMesh>
      ))}
    </group>
  )
}

/** Fruit bowl for the kitchen island. */
export function FruitBowl() {
  return (
    <group>
      <PMesh part="bowl" position={[0, 0.045, 0]} scale={[1, 0.72, 1]}>
        <sphereGeometry args={[0.13, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </PMesh>
      <PMesh part="bowl" position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.13, 0.1, 0.03, 24]} />
      </PMesh>
      {[
        [-0.05, 0.1, 0.02],
        [0.05, 0.1, -0.02],
        [0.0, 0.11, 0.06],
      ].map(([x, y, z]) => (
        <PMesh key={`${x}:${z}`} part="fruit" position={[x, y, z]}>
          <sphereGeometry args={[0.042, 14, 10]} />
        </PMesh>
      ))}
    </group>
  )
}

/** Open towel shelf (replaces the tall cabinet in the middle of the bathroom). */
export function TowelShelf() {
  return (
    <group>
      {[-0.33, 0.33].map((x) => (
        <PMesh key={x} part="wood" position={[x, 0.75, 0]}>
          <boxGeometry args={[0.04, 1.5, 0.34]} />
        </PMesh>
      ))}
      {[0.1, 0.55, 1.0, 1.45].map((y) => (
        <PRounded key={y} part="wood" args={[0.7, 0.03, 0.36]} radius={0.008} position={[0, y, 0]} />
      ))}
      {/* folded towels */}
      {[0.16, 0.61, 1.06].map((y) => (
        <PRounded key={y} part="towels" args={[0.56, 0.12, 0.28]} radius={0.04} position={[0, y + 0.07, 0]} />
      ))}
      {/* a small plant on top */}
      <PMesh part="towels" position={[0.2, 1.53, 0]}>
        <cylinderGeometry args={[0.07, 0.055, 0.12, 14]} />
      </PMesh>
    </group>
  )
}


/** Rectangular white kitchen basin with a connected chrome mixer. */
export function KitchenSink() {
  const basinGeometry = useMemo(
    () =>
      roundedBasinGeometry({
        width: 0.68,
        depth: 0.44,
        height: 0.065,
        wall: 0.018,
        bottom: 0.012,
        cornerRadius: 0.07,
      }),
    [],
  )
  useEffect(() => () => basinGeometry.dispose(), [basinGeometry])

  return (
    <group>
      {/* The underside rests on the worktop; the inner floor is 12 mm above it. */}
      <PMesh part="basin" geometry={basinGeometry} position={[0, 0, 0.02]} side={THREE.DoubleSide} />
      <PMesh part="tap" position={[0, 0.014, 0.02]}>
        <cylinderGeometry args={[0.035, 0.035, 0.004, 24]} />
      </PMesh>
      <PMesh part="basin" tint="#666666" position={[0, 0.017, 0.02]} rotation={[-HALF_PI, 0, 0]}>
        <circleGeometry args={[0.022, 20]} />
      </PMesh>
      {/* The flange stands on the rear rim; the compact gooseneck ends above it. */}
      <Mixer baseY={0.065} backZ={-0.19} bowlZ={0.04} spoutBottomY={0.095} />
    </group>
  )
}

export const extraModels: Record<string, unknown> = {
  'rocking-chair': RockingChair,
  pouf: Pouf,
  'bar-stool': BarStool,
  desk: Desk,
  'low-table': LowTable,
  'kitchen-island': KitchenIsland,
  'tall-cabinet': TallCabinet,
  nightstand: Nightstand,
  bed: Bed,
  'card-catalog': CardCatalog,
  fridge: Fridge,
  stove: Stove,
  'range-hood': RangeHood,
  microwave: Microwave,
  washer: Washer,
  kettle: Kettle,
  blender: Blender,
  toaster: Toaster,
  'coffee-machine': CoffeeMachine,
  bathtub: Bathtub,
  toilet: Toilet,
  'sink-vanity': SinkVanity,
  mirror: Mirror,
  'towels-stack': TowelsStack,
  'laundry-basket': LaundryBasket,
  'bath-mat': BathMat,
  'soap-dispenser': SoapDispenser,
  'toothbrush-holder': ToothbrushHolder,
  globe: Globe,
  'wall-clock': WallClock,
  typewriter: Typewriter,
  'vintage-phone': VintagePhone,
  blinds: Blinds,
  'coat-rack': CoatRack,
  radiator: Radiator,
  'file-boxes': FileBoxes,
  speaker: Speaker,
  'tv-screen': TvScreen,
  mug: Mug,
  bowl: Bowl,
  'cutting-board': CuttingBoard,
  'spice-jars': SpiceJars,
  'photo-frame-small': PhotoFrameSmall,
  'plant-pot': PlantPot,
  'vase-branches': VaseBranches,
  'sakura-branch': SakuraBranch,
  cactus: Cactus,
  'watering-can': WateringCan,
  'pet-bowl': PetBowl,
  'pet-house': PetHouse,
  'robot-vacuum': RobotVacuum,
  fan: Fan,
  dumbbells: Dumbbells,
  slippers: Slippers,
  'book-single': BookSingle,
  'kitchen-counter': KitchenCounter,
  'kitchen-wall-cabinet': KitchenWallCabinet,
  'desk-lamp': DeskLamp,
  'wood-armchair': WoodArmchair,
  'shoji-screen': ShojiScreen,
  lantern: Lantern,
  plate: Plate,
  'tea-set': TeaSet,
  'fruit-bowl': FruitBowl,
  'towel-shelf': TowelShelf,
  'kitchen-sink': KitchenSink,
}

export const extrasCount = Object.keys(extraModels).length

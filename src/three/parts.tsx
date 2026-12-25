import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react'
import type { ThreeElements, ThreeEvent } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import { RoundedBoxGeometry } from 'three-stdlib'
import * as THREE from 'three'
import { useRoomStore } from '../store/useRoomStore'
import type { SceneObject } from '../types'
import { useCozyMaterial } from './materials/useCozyMaterial'

/** Every model is rendered inside an object context so its sub-meshes can find
 *  their own customisation (colour + texture) in the store. */
const ObjectContext = createContext<SceneObject | null>(null)
export const SceneObjectProvider = ObjectContext.Provider

export function useSceneObject(): SceneObject {
  const object = useContext(ObjectContext)
  if (!object) throw new Error('PMesh must be rendered inside a SceneObjectProvider')
  return object
}

type MeshElementProps = ThreeElements['mesh']

export interface PMeshProps extends Omit<MeshElementProps, 'material' | 'children' | 'ref'> {
  /** sub-mesh id, e.g. "upholstery" or "legs" */
  part: string
  /** multiplicative tint for procedural variety (books, etc.) */
  tint?: string
  /** < 1 makes the material transparent (glass) */
  opacity?: number
  /** material side, e.g. THREE.DoubleSide for open cones (lamp shades, horns) */
  side?: THREE.Side
  /**
   * Emissive strength for parts that are lit from inside (lampshades, lantern
   * paper). The emissive colour follows the part colour unless `glowColor` is
   * given. Keep it ≤ ~0.5 so bloom stays reserved for flames.
   */
  glow?: number
  glowColor?: string
  children?: ReactNode
}

/**
 * A customizable sub-mesh. Its material is generated from the object's part
 * style, and clicking it activates that part in the inspector.
 */
export function PMesh({ part, tint, opacity, side, glow = 0, glowColor, children, onPointerDown, ...rest }: PMeshProps) {
  const object = useSceneObject()
  const style = object.parts[part]
  const material = useCozyMaterial(style, tint, opacity ?? 1, side, glow, glowColor)
  const selectPart = useRoomStore((state) => state.selectPart)
  const selected = useRoomStore((state) => state.selectedId === object.id)
  const activePart = useRoomStore((state) => state.selectedId === object.id && state.selectedPart === part)

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button === 0) selectPart(object.id, part)
    const external = onPointerDown as ((e: ThreeEvent<PointerEvent>) => void) | undefined
    if (typeof external === 'function') external(event)
  }

  return (
    <mesh {...rest} castShadow receiveShadow onPointerDown={handlePointerDown}>
      {children}
      <primitive object={material} attach="material" />
      {selected && (
        <Edges
          threshold={22}
          color={activePart ? '#ffd7a6' : '#d8a878'}
          lineWidth={activePart ? 1.7 : 1}
          transparent
          opacity={activePart ? 0.95 : 0.4}
        />
      )}
    </mesh>
  )
}

export interface PRoundedProps extends Omit<PMeshProps, 'children' | 'args'> {
  args: [number, number, number]
  radius?: number
  smoothness?: number
}

/** Rounded box — the workhorse for cosy, soft furniture silhouettes. */
export function PRounded({ args, radius = 0.04, smoothness = 3, ...rest }: PRoundedProps) {
  const geometry = useMemo(
    () => new RoundedBoxGeometry(args[0], args[1], args[2], smoothness, Math.min(radius, Math.min(...args) / 2)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [args[0], args[1], args[2], radius, smoothness],
  )
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <PMesh {...rest}>
      <primitive object={geometry} attach="geometry" />
    </PMesh>
  )
}

export interface InstancedItem {
  position: [number, number, number]
  scale: [number, number, number]
  rotationZ?: number
  tint?: string
}

/**
 * InstancedMesh for repeating sub-meshes (books, candle wax, TV slats…).
 * One draw call + one material instead of N meshes. Per-instance tint is
 * carried by `instanceColor` (multiplied with the part colour in the shader).
 */
export function PInstancedMesh({
  part,
  geometry,
  items,
  onPointerDown,
}: {
  part: string
  geometry: THREE.BufferGeometry
  items: InstancedItem[]
  onPointerDown?: (e: ThreeEvent<PointerEvent>) => void
}) {
  const object = useSceneObject()
  const style = object.parts[part]
  const material = useCozyMaterial(style)
  const selectPart = useRoomStore((state) => state.selectPart)
  const meshRef = useRef<THREE.InstancedMesh>(null)

  const dummy = useMemo(() => new THREE.Object3D(), [])
  const color = useMemo(() => new THREE.Color(), [])

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    items.forEach((item, index) => {
      dummy.position.set(...item.position)
      dummy.scale.set(...item.scale)
      dummy.rotation.set(0, 0, item.rotationZ ?? 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
      mesh.setColorAt(index, color.set(item.tint ?? '#ffffff'))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.count = items.length
  }, [items, dummy, color])

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button === 0) selectPart(object.id, part)
    if (onPointerDown) onPointerDown(event)
  }

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, Math.max(1, items.length)]}
      castShadow
      receiveShadow
      frustumCulled={true}
      onPointerDown={handlePointerDown}
    />
  )
}

/** Non-customizable helper mesh (fixed materials: fire, glass, dark interiors). */
export function FixedMesh({
  children,
  ...rest
}: Omit<MeshElementProps, 'children' | 'ref'> & { children?: ReactNode }) {
  return (
    <mesh {...rest} castShadow receiveShadow>
      {children}
    </mesh>
  )
}

/** Builds an annular sector (crescent) plan shape, used by the curved sofa. */
export function crescentShape(inner: number, outer: number, startDeg: number, endDeg: number): THREE.Shape {
  const a0 = (startDeg * Math.PI) / 180
  const a1 = (endDeg * Math.PI) / 180
  const shape = new THREE.Shape()
  shape.moveTo(Math.cos(a0) * outer, Math.sin(a0) * outer)
  shape.absarc(0, 0, outer, a0, a1, false)
  shape.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner)
  shape.absarc(0, 0, inner, a1, a0, true)
  shape.closePath()
  return shape
}

export function useCrescentGeometry(
  inner: number,
  outer: number,
  startDeg: number,
  endDeg: number,
  depth: number,
  bevel = 0.02,
) {
  const geometry = useMemo(() => {
    const shape = crescentShape(inner, outer, startDeg, endDeg)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 2,
      curveSegments: 28,
    })
    geo.rotateX(-Math.PI / 2)
    geo.computeVertexNormals()
    return geo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inner, outer, startDeg, endDeg, depth, bevel])
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}

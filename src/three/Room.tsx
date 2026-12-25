import { Edges, Grid } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { useRoomStore } from '../store/useRoomStore'
import { useUIStore } from '../store/useUIStore'
import type { SurfaceId } from '../types'
import { useCozyMaterial } from './materials/useCozyMaterial'
import { ROOM_SIZE, WALL_HEIGHT, WALL_THICKNESS } from '../lib/roomBounds'

interface SurfaceMeshProps {
  id: SurfaceId
  children: ReactNode
  position?: [number, number, number]
  rotation?: [number, number, number]
}

/** A clickable, stylable room surface (floor / back wall / left wall). */
function SurfaceMesh({ id, children, position, rotation }: SurfaceMeshProps) {
  const style = useRoomStore((state) => state.surfaces[id])
  const selected = useRoomStore((state) => state.selectedId === `surface:${id}`)
  const selectSurface = useRoomStore((state) => state.selectSurface)
  const clearSelection = useRoomStore((state) => state.clearSelection)
  const material = useCozyMaterial(style)

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    if (selected) clearSelection()
    else selectSurface(id)
  }

  return (
    <mesh position={position} rotation={rotation} receiveShadow onPointerDown={handlePointerDown}>
      {children}
      <primitive object={material} attach="material" />
      {selected && <Edges color="#f2c690" lineWidth={1.6} threshold={20} transparent opacity={0.85} />}
    </mesh>
  )
}

/** Thin baseboard that inherits the wall colour, subtly darkened. */
function Baseboard({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  const wallStyle = useRoomStore((state) => state.surfaces.wallLeft)
  const material = useCozyMaterial(wallStyle, '#9b8b7c')
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

export function Room() {
  const gridVisible = useUIStore((state) => state.gridVisible)
  const dragging = useRoomStore((state) => state.dragId !== null)

  const plinthMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#241b15', roughness: 0.82, metalness: 0.02 }),
    [],
  )
  const plinthLipMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#15100d', roughness: 0.7, metalness: 0.1 }),
    [],
  )

  const half = ROOM_SIZE / 2

  return (
    <group>
      {/* floor */}
      <SurfaceMesh id="floor" position={[0, -0.09, 0]}>
        <boxGeometry args={[ROOM_SIZE, 0.18, ROOM_SIZE]} />
      </SurfaceMesh>

      {/* back wall (z = -2.5) */}
      <SurfaceMesh id="wallBack" position={[0, WALL_HEIGHT / 2, -half - WALL_THICKNESS / 2]}>
        <boxGeometry args={[ROOM_SIZE, WALL_HEIGHT, WALL_THICKNESS]} />
      </SurfaceMesh>

      {/* left wall (x = -2.5) */}
      <SurfaceMesh id="wallLeft" position={[-half - WALL_THICKNESS / 2, WALL_HEIGHT / 2, 0]}>
        <boxGeometry args={[WALL_THICKNESS, WALL_HEIGHT, ROOM_SIZE]} />
      </SurfaceMesh>

      {/* baseboards */}
      <Baseboard position={[0, 0.055, -half + 0.02]} size={[ROOM_SIZE, 0.11, 0.04]} />
      <Baseboard position={[-half + 0.02, 0.055, 0]} size={[0.04, 0.11, ROOM_SIZE]} />

      {/* diorama plinth */}
      <mesh position={[0, -0.34, 0]} material={plinthMaterial} receiveShadow>
        <boxGeometry args={[ROOM_SIZE + 0.16, 0.32, ROOM_SIZE + 0.16]} />
      </mesh>
      <mesh position={[0, -0.53, 0]} material={plinthLipMaterial}>
        <boxGeometry args={[ROOM_SIZE + 0.3, 0.06, ROOM_SIZE + 0.3]} />
      </mesh>

      {/* wall top caps — a clean horizontal line to finish the diorama */}
      <mesh position={[0, WALL_HEIGHT + 0.01, -half - WALL_THICKNESS / 2]} material={plinthLipMaterial}>
        <boxGeometry args={[ROOM_SIZE, 0.03, WALL_THICKNESS + 0.02]} />
      </mesh>
      <mesh position={[-half - WALL_THICKNESS / 2, WALL_HEIGHT + 0.01, 0]} material={plinthLipMaterial}>
        <boxGeometry args={[WALL_THICKNESS + 0.02, 0.03, ROOM_SIZE]} />
      </mesh>

      {(gridVisible || dragging) && (
        <Grid
          position={[0, 0.004, 0]}
          args={[ROOM_SIZE, ROOM_SIZE]}
          cellSize={0.25}
          cellThickness={0.55}
          cellColor="#d8a06a"
          sectionSize={1}
          sectionThickness={1.1}
          sectionColor="#e8b988"
          fadeDistance={16}
          fadeStrength={1.4}
          followCamera={false}
          infiniteGrid={false}
          // The grid is a visual helper, never a picking occluder.
          raycast={() => null}
        />
      )}
    </group>
  )
}

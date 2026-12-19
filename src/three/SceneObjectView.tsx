import { useCursor } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useRoomStore } from '../store/useRoomStore'
import { modelRegistry } from './models'
import { SceneObjectProvider } from './parts'

const WALL_OFFSET = 2.42
const DEG = Math.PI / 180

function SelectionRing() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!ref.current) return
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.6) * 0.035
    ref.current.scale.setScalar(pulse)
  })
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
      <ringGeometry args={[0.4, 0.44, 56]} />
      <meshBasicMaterial color="#f0bd88" transparent opacity={0.85} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  )
}

export function SceneObjectView({ id }: { id: string }) {
  const object = useRoomStore((state) => state.objects.find((item) => item.id === id))
  const selected = useRoomStore((state) => state.selectedId === id)
  const beginDrag = useRoomStore((state) => state.beginDrag)
  const selectObject = useRoomStore((state) => state.selectObject)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  if (!object) return null
  const Model = modelRegistry[object.type]

  const isWall = object.mount === 'wall'
  const position: [number, number, number] = isWall
    ? object.wall === 'left'
      ? [-WALL_OFFSET, object.y, object.z]
      : [object.x, object.y, -WALL_OFFSET]
    : [object.x, 0, object.z]
  const rotationY = isWall ? (object.wall === 'left' ? Math.PI / 2 : 0) : object.rotation * DEG

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    selectObject(object.id)
    beginDrag(object.id)
  }

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      scale={object.scale}
      onPointerDown={handlePointerDown}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      {selected && !isWall && <SelectionRing />}
      <SceneObjectProvider value={object}>{Model ? <Model /> : null}</SceneObjectProvider>
    </group>
  )
}

/** Renders all placed objects. */
export function SceneObjects() {
  // Subscribe to the array itself (stable reference), never to a freshly mapped one.
  const objects = useRoomStore((state) => state.objects)
  return (
    <group>
      {objects.map((object) => (
        <SceneObjectView key={object.id} id={object.id} />
      ))}
    </group>
  )
}

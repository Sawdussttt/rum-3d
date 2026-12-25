import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FixedMesh, PInstancedMesh, PMesh, PRounded, useSceneObject } from '../parts'

/* ————————————————————————— Ковры ————————————————————————— */

export function Rug() {
  return (
    <group>
      <PRounded part="border" args={[2.72, 0.016, 1.92]} radius={0.008} position={[0, 0.008, 0]} />
      <PRounded part="wool" args={[2.52, 0.02, 1.72]} radius={0.008} position={[0, 0.023, 0]} />
      {Array.from({ length: 9 }).map((_, index) => {
        const z = -0.72 + (index * 1.44) / 8
        return (
          <group key={index}>
            <PMesh part="border" position={[1.38, 0.014, z]}>
              <boxGeometry args={[0.08, 0.012, 0.05]} />
            </PMesh>
            <PMesh part="border" position={[-1.38, 0.014, z]}>
              <boxGeometry args={[0.08, 0.012, 0.05]} />
            </PMesh>
          </group>
        )
      })}
    </group>
  )
}

export function RugRound() {
  return (
    <group>
      <PMesh part="border" position={[0, 0.01, 0]}>
        <cylinderGeometry args={[1.06, 1.06, 0.018, 48]} />
      </PMesh>
      <PMesh part="wool" position={[0, 0.024, 0]}>
        <cylinderGeometry args={[0.97, 0.97, 0.02, 48]} />
      </PMesh>
    </group>
  )
}

/* ————————————————————————— Свет ————————————————————————— */

export const Candles = memo(function Candles() {
  const flameRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!flameRef.current) return
    const t = state.clock.elapsedTime
    const flicker = 0.9 + Math.sin(t * 11.3) * 0.08 + Math.sin(t * 5.1) * 0.05
    flameRef.current.scale.set(1, flicker, 1)
  })

  const candles = useMemo(
    () => [
      { x: -0.09, z: 0.04, h: 0.2, r: 0.032 },
      { x: 0.02, z: -0.05, h: 0.28, r: 0.03 },
      { x: 0.11, z: 0.06, h: 0.15, r: 0.034 },
    ],
    [],
  )

  // Unit cylinder scaled per instance — one draw call for all three candles.
  const waxGeometry = useMemo(() => new THREE.CylinderGeometry(1, 1.05, 1, 16), [])
  useEffect(() => () => waxGeometry.dispose(), [waxGeometry])
  const waxItems = useMemo(
    () =>
      candles.map((candle) => ({
        position: [candle.x, 0.055 + candle.h / 2, candle.z] as [number, number, number],
        scale: [candle.r, candle.h, candle.r] as [number, number, number],
      })),
    [candles],
  )

  return (
    <group>
      <PMesh part="tray" position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.21, 0.22, 0.024, 28]} />
      </PMesh>
      {candles.map((candle) => (
        <group key={`${candle.x}:${candle.z}`} position={[candle.x, 0, candle.z]}>
          <PMesh part="holders" position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.045, 0.05, 0.03, 14]} />
          </PMesh>
          <mesh position={[0, 0.06 + candle.h, 0]}>
            <sphereGeometry args={[0.013, 8, 8]} />
            <meshBasicMaterial color="#ffbe72" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <PInstancedMesh part="wax" geometry={waxGeometry} items={waxItems} />
      <group ref={flameRef} />
    </group>
  )
})

export function FloorLamp() {
  return (
    <group>
      <PMesh part="base" position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.17, 0.19, 0.05, 26]} />
      </PMesh>
      <PMesh part="base" position={[0, 0.76, 0]}>
        <cylinderGeometry args={[0.017, 0.02, 1.44, 10]} />
      </PMesh>
      {/* The shade itself carries the light: a soft emissive fabric, no separate
          glowing ball next to it. */}
      <PMesh part="shade" side={THREE.DoubleSide} glow={0.4} position={[0, 1.53, 0]}>
        <cylinderGeometry args={[0.21, 0.3, 0.36, 26, 1, true]} />
      </PMesh>
      <PMesh part="base" position={[0, 1.71, 0]}>
        <sphereGeometry args={[0.03, 10, 10]} />
      </PMesh>
      {/* small warm bulb tucked inside the shade */}
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshStandardMaterial color="#fff2dc" emissive="#ffc98a" emissiveIntensity={0.85} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ————————————————————————— Мелочи ————————————————————————— */

export function BooksStack() {
  const books = [
    { y: 0.03, w: 0.34, h: 0.06, d: 0.26, rot: 0.1 },
    { y: 0.09, w: 0.31, h: 0.055, d: 0.24, rot: -0.16 },
    { y: 0.145, w: 0.28, h: 0.05, d: 0.22, rot: 0.26 },
  ]
  return (
    <group>
      {books.map((book, index) => (
        <group key={index} rotation={[0, book.rot, 0]} position={[0, 0, 0]}>
          <PRounded part="covers" args={[book.w, book.h, book.d]} radius={0.006} position={[0, book.y, 0]} />
          <PMesh part="pages" position={[0.012, book.y, 0.006]}>
            <boxGeometry args={[book.w - 0.03, book.h - 0.022, book.d - 0.02]} />
          </PMesh>
        </group>
      ))}
      <PRounded
        part="covers"
        args={[0.22, 0.035, 0.3]}
        radius={0.006}
        position={[0.14, 0.2, 0.02]}
        rotation={[0, 0.5, 0.12]}
      />
    </group>
  )
}

function Stem({
  from,
  to,
  part,
  radius = 0.012,
}: {
  from: [number, number, number]
  to: [number, number, number]
  part: string
  radius?: number
}) {
  const { position, quaternion, length } = useMemo(() => {
    const start = new THREE.Vector3(...from)
    const end = new THREE.Vector3(...to)
    const dir = end.clone().sub(start)
    const len = Math.max(0.001, dir.length())
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    )
    return { position: start.clone().add(end).multiplyScalar(0.5), quaternion: quat, length: len }
  }, [from, to])

  return (
    <PMesh part={part} position={[position.x, position.y, position.z]} quaternion={quaternion}>
      <cylinderGeometry args={[radius * 0.7, radius, length, 6]} />
    </PMesh>
  )
}

export function PlantMonstera() {
  const leaves = [
    { angle: 0.4, dist: 0.36, height: 0.95, size: 1.0 },
    { angle: 1.7, dist: 0.3, height: 0.78, size: 0.85 },
    { angle: 2.9, dist: 0.34, height: 1.02, size: 0.95 },
    { angle: 4.2, dist: 0.28, height: 0.72, size: 0.8 },
    { angle: 5.4, dist: 0.33, height: 0.88, size: 0.9 },
    { angle: 0.9, dist: 0.16, height: 0.55, size: 0.7 },
  ]

  return (
    <group>
      <PMesh part="pot" position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.17, 0.135, 0.32, 22]} />
      </PMesh>
      <PMesh part="pot" position={[0, 0.32, 0]}>
        <torusGeometry args={[0.168, 0.016, 8, 28]} />
      </PMesh>
      <PMesh part="soil" position={[0, 0.315, 0]}>
        <cylinderGeometry args={[0.155, 0.155, 0.02, 20]} />
      </PMesh>
      {leaves.map((leaf, index) => {
        const x = Math.cos(leaf.angle) * leaf.dist
        const z = Math.sin(leaf.angle) * leaf.dist
        return (
          <group key={index}>
            <Stem from={[0, 0.31, 0]} to={[x, leaf.height, z]} part="foliage" radius={0.012} />
            <PMesh
              part="foliage"
              position={[x, leaf.height + 0.05, z]}
              rotation={[0.15, -leaf.angle, 0.25]}
              scale={[leaf.size, leaf.size * 0.14, leaf.size * 1.45]}
            >
              <sphereGeometry args={[0.17, 16, 12]} />
            </PMesh>
          </group>
        )
      })}
    </group>
  )
}

export function OliveTree() {
  const clusters = [
    { x: 0.22, y: 1.3, z: 0.08, s: 1.0 },
    { x: -0.18, y: 1.44, z: -0.12, s: 0.85 },
    { x: 0.04, y: 1.62, z: 0.12, s: 0.75 },
    { x: -0.26, y: 1.12, z: 0.18, s: 0.7 },
    { x: 0.3, y: 1.06, z: -0.14, s: 0.65 },
  ]

  return (
    <group>
      <PMesh part="pot" position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.19, 0.155, 0.38, 24]} />
      </PMesh>
      <PMesh part="soil" position={[0, 0.375, 0]}>
        <cylinderGeometry args={[0.175, 0.175, 0.02, 20]} />
      </PMesh>
      <PMesh part="trunk" position={[0.02, 0.75, 0]} rotation={[0, 0, 0.05]}>
        <cylinderGeometry args={[0.028, 0.045, 0.8, 10]} />
      </PMesh>
      {clusters.map((cluster, index) => (
        <group key={index}>
          <Stem from={[0.02, 1.0, 0]} to={[cluster.x, cluster.y, cluster.z]} part="trunk" radius={0.016} />
          <PMesh
            part="foliage"
            position={[cluster.x, cluster.y + 0.06, cluster.z]}
            scale={[cluster.s, cluster.s * 0.8, cluster.s]}
          >
            <sphereGeometry args={[0.22, 14, 10]} />
          </PMesh>
        </group>
      ))}
    </group>
  )
}

export function Painting() {
  return (
    <group>
      <PRounded part="frame" args={[1.0, 0.07, 0.07]} radius={0.01} position={[0, 0.35, 0]} />
      <PRounded part="frame" args={[1.0, 0.07, 0.07]} radius={0.01} position={[0, -0.35, 0]} />
      <PRounded part="frame" args={[0.07, 0.77, 0.07]} radius={0.01} position={[-0.47, 0, 0]} />
      <PRounded part="frame" args={[0.07, 0.77, 0.07]} radius={0.01} position={[0.47, 0, 0]} />
      {/* the picture itself — its texture comes from the part's artwork */}
      <PMesh part="canvas" position={[0, 0, -0.005]}>
        <boxGeometry args={[0.9, 0.67, 0.02]} />
      </PMesh>
      {/* thin inner mat so the canvas edge never shows a hard cut */}
      <PRounded part="frame" args={[0.9, 0.045, 0.012]} radius={0.004} position={[0, 0.315, 0.008]} />
      <PRounded part="frame" args={[0.9, 0.045, 0.012]} radius={0.004} position={[0, -0.315, 0.008]} />
      <PRounded part="frame" args={[0.045, 0.63, 0.012]} radius={0.004} position={[-0.428, 0, 0.008]} />
      <PRounded part="frame" args={[0.045, 0.63, 0.012]} radius={0.004} position={[0.428, 0, 0.008]} />
    </group>
  )
}

export function Gramophone() {
  return (
    <group>
      <PRounded part="body" args={[0.5, 0.46, 0.44]} radius={0.02} position={[0, 0.23, 0]} />
      <PRounded part="body" args={[0.46, 0.04, 0.4]} radius={0.012} position={[0, 0.48, 0]} />
      <PMesh part="disc" position={[0, 0.505, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.012, 30]} />
      </PMesh>
      <PMesh part="horn" position={[0.18, 0.66, 0.02]} rotation={[0, 0, -0.55]}>
        <cylinderGeometry args={[0.022, 0.022, 0.24, 10]} />
      </PMesh>
      <PMesh
        part="horn"
        side={THREE.DoubleSide}
        position={[0.33, 0.94, 0.02]}
        rotation={[0, 0, -0.55]}
      >
        <cylinderGeometry args={[0.3, 0.055, 0.5, 24, 1, true]} />
      </PMesh>
      <PMesh part="horn" position={[0.12, 0.53, 0.1]} rotation={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.22, 8]} />
      </PMesh>
    </group>
  )
}

export function Cauldron() {
  const object = useSceneObject()
  // The glow + smoke follow the potion colour so recolouring the "Зелье" part
  // is immediately visible, not just on the liquid disc.
  const liquidColor = object.parts.liquid?.color ?? '#5fd6a4'
  const smokeRefs = useRef<(THREE.Mesh | null)[]>([])
  const glowRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    smokeRefs.current.forEach((mesh, index) => {
      if (!mesh) return
      const phase = (t * 0.35 + index * 0.37) % 1
      mesh.position.y = 0.82 + phase * 0.75
      mesh.scale.setScalar(0.12 + phase * 0.32)
      const material = mesh.material as THREE.MeshBasicMaterial
      material.opacity = 0.28 * (1 - phase)
    })
    if (glowRef.current) {
      const pulse = 1 + Math.sin(t * 2.4) * 0.08
      glowRef.current.scale.setScalar(pulse)
    }
  })

  return (
    <group>
      {[0, 1, 2, 3].map((index) => {
        const angle = (index / 4) * Math.PI * 2 + 0.4
        return (
          <PRounded
            key={index}
            part="base"
            args={[0.24, 0.14, 0.2]}
            radius={0.03}
            position={[Math.cos(angle) * 0.22, 0.07, Math.sin(angle) * 0.22]}
            rotation={[0, -angle, 0]}
          />
        )
      })}
      <PMesh part="iron" position={[0, 0.52, 0]} scale={[1, 0.86, 1]}>
        <sphereGeometry args={[0.4, 28, 20]} />
      </PMesh>
      <PMesh part="iron" position={[0, 0.78, 0]}>
        <torusGeometry args={[0.33, 0.035, 10, 30]} />
      </PMesh>
      {[1, -1].map((side) => (
        <PMesh key={side} part="iron" position={[side * 0.42, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.1, 0.022, 8, 18, Math.PI]} />
        </PMesh>
      ))}
      <PMesh part="liquid" position={[0, 0.78, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.02, 26]} />
      </PMesh>
      <mesh ref={glowRef} position={[0, 0.84, 0]}>
        <sphereGeometry args={[0.12, 14, 12]} />
        <meshBasicMaterial color={liquidColor} transparent opacity={0.22} toneMapped={false} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <mesh
          key={index}
          ref={(node) => {
            smokeRefs.current[index] = node
          }}
          position={[0, 0.9, 0]}
        >
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color={liquidColor} transparent opacity={0.2} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {/* small fire under the cauldron */}
      <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.3, 20]} />
        <meshBasicMaterial color="#ff8a3a" transparent opacity={0.5} toneMapped={false} />
      </mesh>
    </group>
  )
}

export function Skull() {
  return (
    <group>
      <PMesh part="bone" position={[0, 0.17, 0]} scale={[1, 0.92, 1.08]}>
        <sphereGeometry args={[0.145, 20, 16]} />
      </PMesh>
      <PMesh part="bone" position={[0, 0.09, 0.11]}>
        <boxGeometry args={[0.15, 0.1, 0.14]} />
      </PMesh>
      {[1, -1].map((side) => (
        <group key={side}>
          <FixedMesh position={[side * 0.055, 0.18, 0.115]}>
            <sphereGeometry args={[0.045, 12, 10]} />
            <meshStandardMaterial color="#181210" roughness={0.9} />
          </FixedMesh>
          <PMesh part="horns" position={[side * 0.13, 0.28, 0]} rotation={[0, 0, side * 0.85]}>
            <coneGeometry args={[0.035, 0.3, 8]} />
          </PMesh>
        </group>
      ))}
      <PMesh part="bone" position={[0, 0.04, 0.12]}>
        <boxGeometry args={[0.1, 0.03, 0.08]} />
      </PMesh>
    </group>
  )
}

export function Crystals() {
  const object = useSceneObject()
  const crystalColor = object.parts.crystal?.color ?? '#7fe6c8'
  const shards = [
    { x: 0, z: 0, h: 0.52, r: 0.075, tilt: 0.04, rot: 0.2 },
    { x: 0.16, z: 0.06, h: 0.36, r: 0.055, tilt: 0.25, rot: 1.1 },
    { x: -0.14, z: 0.08, h: 0.3, r: 0.05, tilt: -0.22, rot: 2.2 },
    { x: 0.04, z: -0.15, h: 0.24, r: 0.045, tilt: 0.18, rot: 3.0 },
    { x: -0.08, z: -0.13, h: 0.2, r: 0.038, tilt: -0.15, rot: 4.1 },
  ]
  return (
    <group>
      <PMesh part="base" position={[0, 0.06, 0]} scale={[1, 0.4, 1]}>
        <icosahedronGeometry args={[0.28, 0]} />
      </PMesh>
      {shards.map((shard, index) => (
        <group key={index} position={[shard.x, 0.1, shard.z]} rotation={[shard.tilt, shard.rot, shard.tilt]}>
          <PMesh part="crystal">
            <coneGeometry args={[shard.r, shard.h, 6]} />
          </PMesh>
        </group>
      ))}
      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.1, 12, 10]} />
        <meshBasicMaterial color={crystalColor} transparent opacity={0.14} toneMapped={false} />
      </mesh>
    </group>
  )
}

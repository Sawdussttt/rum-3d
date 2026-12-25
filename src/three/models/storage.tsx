import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FixedMesh, PInstancedMesh, PMesh, PRounded } from '../parts'

export function CoffeeTable() {
  return (
    <group>
      <PRounded part="top" args={[1.2, 0.07, 0.66]} radius={0.025} position={[0, 0.44, 0]} />
      <PRounded part="legs" args={[1.02, 0.05, 0.5]} radius={0.015} position={[0, 0.38, 0]} />
      {[
        [-0.5, -0.24],
        [0.5, -0.24],
        [-0.5, 0.24],
        [0.5, 0.24],
      ].map(([x, z]) => (
        <PMesh key={`${x}:${z}`} part="legs" position={[x, 0.21, z]}>
          <cylinderGeometry args={[0.032, 0.038, 0.42, 10]} />
        </PMesh>
      ))}
      <PRounded part="legs" args={[0.98, 0.035, 0.46]} radius={0.012} position={[0, 0.15, 0]} />
    </group>
  )
}

export function SideTable() {
  return (
    <group>
      <PMesh part="top" position={[0, 0.56, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.05, 30]} />
      </PMesh>
      <PMesh part="legs" position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.028, 0.032, 0.5, 12]} />
      </PMesh>
      <PMesh part="legs" position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.19, 0.21, 0.04, 26]} />
      </PMesh>
      <PMesh part="legs" position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.27, 0.014, 8, 30]} />
      </PMesh>
    </group>
  )
}

export const Bookshelf = memo(function Bookshelf() {
  const rows = [0.11, 0.48, 0.92, 1.36, 1.8]

  const books = useMemo(() => {
    let seed = 7
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const tints = ['#ffffff', '#e6c9a4', '#c9a2a2']
    const list: { x: number; y: number; z: number; w: number; h: number; d: number; tint: string }[] = []
    rows.forEach((rowY, rowIndex) => {
      let x = -0.6 + (rowIndex % 2 === 0 ? 0 : 0.08)
      while (x < 0.58) {
        const w = 0.035 + rand() * 0.05
        const h = 0.2 + rand() * 0.14
        if (x + w > 0.62) break
        list.push({
          x: x + w / 2,
          y: rowY + h / 2 + 0.02,
          z: 0.02 + rand() * 0.03,
          w,
          h,
          d: 0.19 + rand() * 0.05,
          tint: tints[Math.floor(rand() * tints.length)],
        })
        x += w + 0.008
      }
    })
    return list
  }, [])

  const bookGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  useEffect(() => () => bookGeometry.dispose(), [bookGeometry])

  const bookItems = useMemo(
    () =>
      books.map((book) => ({
        position: [book.x, book.y, book.z] as [number, number, number],
        scale: [book.w, book.h, book.d] as [number, number, number],
        rotationZ: book.tint === '#c9a2a2' ? 0.03 : 0,
        tint: book.tint,
      })),
    [books],
  )

  return (
    <group>
      {/* frame */}
      <PRounded part="frame" args={[0.06, 2.0, 0.38]} radius={0.01} position={[-0.7, 1.0, 0]} />
      <PRounded part="frame" args={[0.06, 2.0, 0.38]} radius={0.01} position={[0.7, 1.0, 0]} />
      <PRounded part="frame" args={[1.46, 0.06, 0.38]} radius={0.01} position={[0, 1.98, 0]} />
      <PRounded part="frame" args={[1.46, 0.06, 0.38]} radius={0.01} position={[0, 0.05, 0]} />
      <PMesh part="frame" position={[0, 1.0, -0.18]}>
        <boxGeometry args={[1.4, 1.9, 0.02]} />
      </PMesh>
      {/* shelves */}
      {[0.44, 0.88, 1.32, 1.76].map((y) => (
        <PRounded key={y} part="shelves" args={[1.36, 0.035, 0.36]} radius={0.008} position={[0, y, 0]} />
      ))}
      {/* books — one InstancedMesh draw call instead of ~50 meshes */}
      <PInstancedMesh part="books" geometry={bookGeometry} items={bookItems} />
    </group>
  )
})

export function Dresser() {
  const drawerYs = [0.72, 0.46, 0.2]
  return (
    <group>
      {[
        [-0.46, -0.16],
        [0.46, -0.16],
        [-0.46, 0.16],
        [0.46, 0.16],
      ].map(([x, z]) => (
        <PMesh key={`${x}:${z}`} part="legs" position={[x, 0.07, z]}>
          <cylinderGeometry args={[0.024, 0.032, 0.14, 8]} />
        </PMesh>
      ))}
      <PRounded part="body" args={[1.12, 0.82, 0.46]} radius={0.025} position={[0, 0.53, 0]} />
      <PRounded part="body" args={[1.18, 0.05, 0.5]} radius={0.015} position={[0, 0.96, 0]} />
      {drawerYs.map((y) => (
        <group key={y}>
          <PRounded part="drawers" args={[1.0, 0.22, 0.03]} radius={0.012} position={[0, y, 0.24]} />
          {[-0.24, 0.24].map((x) => (
            <PMesh key={x} part="knobs" position={[x, y, 0.27]}>
              <sphereGeometry args={[0.026, 12, 10]} />
            </PMesh>
          ))}
        </group>
      ))}
    </group>
  )
}

export const TvConsole = memo(function TvConsole() {
  const slats = useMemo(() => {
    const list: number[] = []
    for (let x = -1.14; x <= 1.14; x += 0.1) list.push(Number(x.toFixed(2)))
    return list
  }, [])

  const slatGeometry = useMemo(() => new THREE.BoxGeometry(0.055, 1.9, 0.05), [])
  useEffect(() => () => slatGeometry.dispose(), [slatGeometry])
  const slatItems = useMemo(
    () =>
      slats.map((x) => ({
        position: [x, 0.95, -0.13] as [number, number, number],
        scale: [1, 1, 1] as [number, number, number],
      })),
    [slats],
  )

  return (
    <group>
      {/* slatted feature panel */}
      <PMesh part="cabinet" position={[0, 0.95, -0.17]}>
        <boxGeometry args={[2.4, 1.9, 0.03]} />
      </PMesh>
      <PInstancedMesh part="slats" geometry={slatGeometry} items={slatItems} />

      {/* low cabinet */}
      <PRounded part="cabinet" args={[2.2, 0.42, 0.46]} radius={0.02} position={[0, 0.29, 0.06]} />
      <PRounded part="slats" args={[2.0, 0.03, 0.42]} radius={0.01} position={[0, 0.51, 0.06]} />
      <PMesh part="cabinet" position={[-0.55, 0.29, 0.3]}>
        <boxGeometry args={[0.02, 0.36, 0.02]} />
      </PMesh>
      <PMesh part="cabinet" position={[0.55, 0.29, 0.3]}>
        <boxGeometry args={[0.02, 0.36, 0.02]} />
      </PMesh>

      {/* TV */}
      <PRounded part="cabinet" args={[1.56, 0.9, 0.045]} radius={0.012} position={[0, 1.32, 0.03]} />
      <PMesh part="screen" position={[0, 1.32, 0.058]}>
        <boxGeometry args={[1.48, 0.82, 0.01]} />
      </PMesh>
      <PMesh part="cabinet" position={[0, 0.62, 0.03]}>
        <boxGeometry args={[0.18, 0.16, 0.05]} />
      </PMesh>
      <PMesh part="cabinet" position={[0, 0.57, 0.07]}>
        <boxGeometry args={[0.5, 0.03, 0.16]} />
      </PMesh>
    </group>
  )
})

export function Fireplace() {
  const flameRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const group = flameRef.current
    if (!group) return
    const t = state.clock.elapsedTime
    group.scale.set(1 + Math.sin(t * 7.3) * 0.06, 1 + Math.sin(t * 9.1) * 0.12 + Math.sin(t * 3.7) * 0.06, 1)
    group.rotation.y = Math.sin(t * 2.1) * 0.16
  })

  return (
    <group>
      {/* hearth */}
      <PRounded part="hearth" args={[2.0, 0.1, 0.78]} radius={0.02} position={[0, 0.05, 0.1]} />
      {/* soot box */}
      <mesh position={[0, 0.68, -0.14]}>
        <boxGeometry args={[1.02, 1.02, 0.26]} />
        <meshStandardMaterial color="#191110" roughness={0.95} />
      </mesh>
      {/* stone surround */}
      <PRounded part="stone" args={[0.36, 1.22, 0.46]} radius={0.02} position={[-0.68, 0.63, 0]} />
      <PRounded part="stone" args={[0.36, 1.22, 0.46]} radius={0.02} position={[0.68, 0.63, 0]} />
      <PRounded part="stone" args={[1.72, 0.3, 0.48]} radius={0.02} position={[0, 1.39, 0]} />
      <PRounded part="stone" args={[1.94, 0.07, 0.5]} radius={0.015} position={[0, 1.56, 0]} />
      {/* mantel */}
      <PRounded part="mantel" args={[2.02, 0.08, 0.56]} radius={0.015} position={[0, 1.61, 0.02]} />

      {/* logs */}
      <PMesh part="logs" position={[-0.12, 0.2, 0.06]} rotation={[0, 0.18, Math.PI / 2]}>
        <cylinderGeometry args={[0.065, 0.07, 0.66, 9]} />
      </PMesh>
      <PMesh part="logs" position={[0.13, 0.21, 0.1]} rotation={[0, -0.2, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.065, 0.6, 9]} />
      </PMesh>
      <PMesh part="logs" position={[0, 0.32, 0.02]} rotation={[0, 0.05, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.055, 0.52, 9]} />
      </PMesh>

      {/* fire */}
      <group ref={flameRef} position={[0, 0.24, 0.04]}>
        {[
          { x: -0.2, y: 0.16, r: 0.15, h: 0.44, c: '#ff8a3a' },
          { x: 0.0, y: 0.2, r: 0.18, h: 0.56, c: '#ffb45c' },
          { x: 0.19, y: 0.14, r: 0.13, h: 0.4, c: '#ff6f2a' },
        ].map((flame) => (
          <mesh key={flame.x} position={[flame.x, flame.y, 0]}>
            <coneGeometry args={[flame.r, flame.h, 10]} />
            <meshStandardMaterial
              color={flame.c}
              emissive={flame.c}
              emissiveIntensity={2.2}
              transparent
              opacity={0.92}
              toneMapped={false}
            />
          </mesh>
        ))}
        <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.4, 22]} />
          <meshBasicMaterial color="#ff7a2f" transparent opacity={0.35} toneMapped={false} />
        </mesh>
      </group>

      {/* decorative candles on the mantel */}
      <FixedMesh position={[-0.6, 1.71, 0.04]}>
        <cylinderGeometry args={[0.03, 0.03, 0.16, 10]} />
        <meshStandardMaterial color="#f2e4c8" roughness={0.7} />
      </FixedMesh>
      <mesh position={[-0.6, 1.82, 0.04]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshBasicMaterial color="#ffb066" toneMapped={false} />
      </mesh>
      <FixedMesh position={[-0.51, 1.69, 0.06]}>
        <cylinderGeometry args={[0.026, 0.026, 0.12, 10]} />
        <meshStandardMaterial color="#f2e4c8" roughness={0.7} />
      </FixedMesh>
      <mesh position={[-0.51, 1.77, 0.06]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshBasicMaterial color="#ffb066" toneMapped={false} />
      </mesh>
    </group>
  )
}

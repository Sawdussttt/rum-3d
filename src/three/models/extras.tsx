/**
 * Second catalog wave — procedural models for kitchen & appliances, bathroom,
 * office/vintage and household clutter. Everything is built from primitives and
 * grouped; repeated details (jars, slats, towels) use PInstancedMesh.
 */
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { PInstancedMesh, PMesh, PRounded } from '../parts'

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
  return (
    <group>
      <PMesh part="fabric" position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.22, 20, 14]} />
      </PMesh>
      <PMesh part="fabric" position={[0, 0.03, 0]} scale={[1, 0.35, 1]}>
        <cylinderGeometry args={[0.22, 0.24, 0.08, 20]} />
      </PMesh>
    </group>
  )
}

export function BarStool() {
  return (
    <group>
      <PRounded part="seat" args={[0.36, 0.06, 0.36]} radius={0.03} position={[0, 0.78, 0]} />
      <PMesh part="metal" position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.022, 0.026, 0.78, 10]} />
      </PMesh>
      <PMesh part="metal" position={[0, 0.12, 0]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.22, 0.012, 8, 24]} />
      </PMesh>
      <PMesh part="metal" position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.03, 22]} />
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
      <PRounded part="top" args={[0.9, 0.07, 0.6]} radius={0.025} position={[0, 0.3, 0]} />
      {[
        [-0.38, -0.22],
        [0.38, -0.22],
        [-0.38, 0.22],
        [0.38, 0.22],
      ].map(([x, z]) => (
        <PRounded key={`${x}:${z}`} part="legs" args={[0.06, 0.3, 0.06]} radius={0.012} position={[x, 0.15, z]} />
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
      <PRounded part="body" args={[0.5, 1.7, 0.4]} radius={0.02} position={[0, 0.85, 0]} />
      <PRounded part="door" args={[0.44, 1.58, 0.03]} radius={0.01} position={[0, 0.85, 0.2]} />
      <PMesh part="handle" position={[0.16, 0.85, 0.22]}>
        <cylinderGeometry args={[0.012, 0.012, 0.16, 8]} />
      </PMesh>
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

export function Fridge() {
  return (
    <group>
      <PRounded part="body" args={[0.66, 1.7, 0.62]} radius={0.03} position={[0, 0.85, 0]} />
      <PRounded part="doors" args={[0.6, 0.9, 0.03]} radius={0.01} position={[0, 1.25, 0.31]} />
      <PRounded part="doors" args={[0.6, 0.7, 0.03]} radius={0.01} position={[0, 0.45, 0.31]} />
      {[
        [0.24, 0.9],
        [0.24, 0.62],
      ].map(([x, y]) => (
        <PMesh key={y} part="handles" position={[x, y, 0.33]}>
          <cylinderGeometry args={[0.014, 0.014, 0.24, 8]} />
        </PMesh>
      ))}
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
      <PMesh part="body" position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.5, 16]} />
      </PMesh>
      <PMesh part="body" position={[0, 0.28, 0.16]} rotation={[0.5, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.34, 0.34, 4]} />
      </PMesh>
      <PMesh part="filter" position={[0, 0.12, 0.3]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.36, 0.02, 0.28]} />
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

export function Bathtub() {
  return (
    <group>
      <PRounded part="body" args={[0.8, 0.5, 1.5]} radius={0.16} position={[0, 0.25, 0]} />
      <PMesh part="water" position={[0, 0.46, 0]} scale={[1, 0.12, 1]}>
        <boxGeometry args={[0.66, 0.6, 1.36]} />
      </PMesh>
      <PMesh part="tap" position={[0, 0.6, -0.66]}>
        <cylinderGeometry args={[0.022, 0.022, 0.26, 10]} />
      </PMesh>
      <PMesh part="tap" position={[0, 0.72, -0.58]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.08, 0.02, 8, 18, Math.PI]} />
      </PMesh>
    </group>
  )
}

export function Toilet() {
  return (
    <group>
      <PRounded part="body" args={[0.4, 0.4, 0.5]} radius={0.12} position={[0, 0.2, 0.06]} />
      <PRounded part="tank" args={[0.4, 0.36, 0.16]} radius={0.03} position={[0, 0.56, -0.2]} />
      <PMesh part="seat" position={[0, 0.42, 0.08]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.15, 0.035, 10, 22]} />
      </PMesh>
    </group>
  )
}

export function SinkVanity() {
  return (
    <group>
      <PRounded part="vanity" args={[0.8, 0.56, 0.46]} radius={0.02} position={[0, 0.34, 0]} />
      {[-0.2, 0.2].map((x) => (
        <PRounded key={x} part="vanity" args={[0.34, 0.2, 0.03]} radius={0.01} position={[x, 0.36, 0.23]} />
      ))}
      {[-0.2, 0.2].map((x) => (
        <PMesh key={x} part="handles" position={[x, 0.36, 0.25]} rotation={[HALF_PI, 0, 0]}>
          <torusGeometry args={[0.03, 0.008, 6, 14]} />
        </PMesh>
      ))}
      <PRounded part="basin" args={[0.66, 0.16, 0.4]} radius={0.08} position={[0, 0.66, 0]} />
      <PMesh part="tap" position={[0, 0.82, -0.14]}>
        <cylinderGeometry args={[0.02, 0.02, 0.22, 10]} />
      </PMesh>
      <PMesh part="tap" position={[0, 0.92, -0.08]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.07, 0.018, 8, 18, Math.PI]} />
      </PMesh>
    </group>
  )
}

export function Mirror() {
  return (
    <group>
      <PMesh part="frame" position={[0, 0, -0.01]}>
        <torusGeometry args={[0.3, 0.035, 10, 28]} />
      </PMesh>
      <PMesh part="glass" position={[0, 0, -0.02]}>
        <circleGeometry args={[0.3, 28]} />
      </PMesh>
      <PMesh part="frame" position={[0, -0.34, -0.01]}>
        <boxGeometry args={[0.1, 0.08, 0.04]} />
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
  return (
    <group>
      <PMesh part="basket" position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.24, 0.2, 0.4, 18, 1, true]} />
      </PMesh>
      <PMesh part="basket" position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.04, 18]} />
      </PMesh>
      <PMesh part="linen" position={[0, 0.34, 0]}>
        <sphereGeometry args={[0.18, 16, 10]} />
      </PMesh>
    </group>
  )
}

export function BathMat() {
  return (
    <group>
      <PMesh part="fabric" position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.024, 28]} />
      </PMesh>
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
  return (
    <group>
      <PMesh part="case" rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.22, 0.035, 10, 28]} />
      </PMesh>
      <PMesh part="face" position={[0, 0, 0.01]}>
        <circleGeometry args={[0.22, 28]} />
      </PMesh>
      <PMesh part="hands" position={[0, 0.06, 0.02]}>
        <boxGeometry args={[0.012, 0.12, 0.008]} />
      </PMesh>
      <PMesh part="hands" position={[0.05, 0, 0.02]} rotation={[0, 0, -0.9]}>
        <boxGeometry args={[0.01, 0.09, 0.008]} />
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
  const slats = [0.16, 0.1, 0.04, -0.02, -0.08, -0.14]
  const slatGeometry = useMemo(() => new THREE.BoxGeometry(0.78, 0.028, 0.012), [])
  useEffect(() => () => slatGeometry.dispose(), [slatGeometry])
  return (
    <group>
      <PMesh part="rail" position={[0, 0.19, 0]}>
        <boxGeometry args={[0.8, 0.04, 0.06]} />
      </PMesh>
      <PInstancedMesh
        part="slats"
        geometry={slatGeometry}
        items={slats.map((y) => ({ position: [0, y, 0.01], scale: [1, 1, 1], rotationZ: 0 }))}
      />
    </group>
  )
}

export function CoatRack() {
  return (
    <group>
      <PMesh part="wood" position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.022, 0.03, 1.6, 10]} />
      </PMesh>
      <PMesh part="wood" position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.2, 0.24, 0.06, 20]} />
      </PMesh>
      {[0, 1, 2, 3, 4].map((index) => {
        const angle = (index / 5) * Math.PI * 2
        return (
          <PMesh
            key={index}
            part="wood"
            position={[Math.cos(angle) * 0.14, 1.5, Math.sin(angle) * 0.14]}
            rotation={[0, -angle, Math.PI / 2.4]}
          >
            <cylinderGeometry args={[0.012, 0.012, 0.16, 8]} />
          </PMesh>
        )
      })}
      <PMesh part="coat" position={[0.1, 1.0, 0.02]} rotation={[0, 0, 0.12]}>
        <coneGeometry args={[0.14, 0.6, 12, 1, true]} />
      </PMesh>
      <PMesh part="hat" position={[-0.12, 1.56, 0.04]}>
        <cylinderGeometry args={[0.09, 0.1, 0.06, 18]} />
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
  return (
    <group>
      <PMesh part="vase" position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.07, 0.05, 0.2, 16]} />
      </PMesh>
      {[0, 1, 2].map((index) => (
        <PMesh
          key={index}
          part="branches"
          position={[(index - 1) * 0.04, 0.34, 0]}
          rotation={[0.1 * (index - 1), 0, 0.3 * (index - 1)]}
        >
          <cylinderGeometry args={[0.005, 0.007, 0.36, 6]} />
        </PMesh>
      ))}
      {[0, 1, 2, 3, 4].map((index) => (
        <PMesh
          key={index}
          part="flowers"
          position={[(index - 2) * 0.05, 0.42 + (index % 2) * 0.05, 0.02]}
        >
          <sphereGeometry args={[0.025, 8, 6]} />
        </PMesh>
      ))}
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
      <PRounded part="cover" args={[0.17, 0.012, 0.23]} radius={0.004} position={[0, -0.005, 0]} />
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
}

export const extrasCount = Object.keys(extraModels).length

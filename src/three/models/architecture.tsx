import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { FixedMesh, PMesh, PRounded } from '../parts'

/* Wall-mounted models are built around their centre; floor models sit on y = 0. */

export function WindowArched() {
  const archShape = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.62, -1.15)
    shape.lineTo(0.62, -1.15)
    shape.lineTo(0.62, 0.72)
    shape.absarc(0, 0.72, 0.62, 0, Math.PI, false)
    shape.lineTo(-0.62, -1.15)
    return shape
  }, [])

  return (
    <group>
      {/* soft "daylight" card behind the glass — sits just in front of the wall */}
      <mesh position={[0, 0, -0.03]}>
        <shapeGeometry args={[archShape]} />
        <meshBasicMaterial color="#d6e3e6" toneMapped={false} />
      </mesh>

      <PMesh part="glass" opacity={0.26} position={[0, 0, 0.005]}>
        <shapeGeometry args={[archShape]} />
      </PMesh>

      {/* frame */}
      <PRounded part="frame" args={[0.09, 1.95, 0.11]} radius={0.015} position={[-0.665, -0.19, 0.03]} />
      <PRounded part="frame" args={[0.09, 1.95, 0.11]} radius={0.015} position={[0.665, -0.19, 0.03]} />
      <PMesh part="frame" position={[0, 0.72, 0.03]}>
        <torusGeometry args={[0.665, 0.045, 8, 44, Math.PI]} />
      </PMesh>
      {/* mullions */}
      <PMesh part="frame" position={[0, -0.22, 0.055]}>
        <boxGeometry args={[0.026, 1.86, 0.05]} />
      </PMesh>
      <PMesh part="frame" position={[0, -0.3, 0.055]}>
        <boxGeometry args={[1.28, 0.026, 0.05]} />
      </PMesh>

      {/* sill */}
      <PRounded part="sill" args={[1.66, 0.08, 0.26]} radius={0.02} position={[0, -1.2, 0.07]} />

      {/* curtain rod + curtains */}
      <PMesh part="frame" position={[0, 1.42, 0.15]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 2.25, 10]} />
      </PMesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.86, -0.02, 0.16]}>
          {[-0.12, 0, 0.12].map((offset, index) => (
            <PRounded
              key={offset}
              part="curtain"
              args={[0.15, 2.55, 0.1]}
              radius={0.045}
              position={[offset, 0, index === 1 ? 0.02 : -0.01]}
            />
          ))}
        </group>
      ))}
    </group>
  )
}

export function WindowClassic() {
  return (
    <group>
      <mesh position={[0, 0, -0.03]}>
        <planeGeometry args={[1.3, 1.72]} />
        <meshBasicMaterial color="#d6e3e6" toneMapped={false} />
      </mesh>
      <PMesh part="glass" opacity={0.28} position={[0, 0, 0.0]}>
        <boxGeometry args={[1.28, 1.7, 0.02]} />
      </PMesh>
      {/* frame */}
      <PRounded part="frame" args={[1.46, 0.09, 0.12]} radius={0.02} position={[0, 0.88, 0.03]} />
      <PRounded part="frame" args={[1.46, 0.09, 0.12]} radius={0.02} position={[0, -0.88, 0.03]} />
      <PRounded part="frame" args={[0.09, 1.78, 0.12]} radius={0.02} position={[-0.7, 0, 0.03]} />
      <PRounded part="frame" args={[0.09, 1.78, 0.12]} radius={0.02} position={[0.7, 0, 0.03]} />
      {/* cross */}
      <PMesh part="frame" position={[0, 0, 0.06]}>
        <boxGeometry args={[1.32, 0.035, 0.05]} />
      </PMesh>
      <PMesh part="frame" position={[0, 0, 0.06]}>
        <boxGeometry args={[0.035, 1.72, 0.05]} />
      </PMesh>
      <PRounded part="sill" args={[1.64, 0.08, 0.22]} radius={0.02} position={[0, -0.94, 0.08]} />
    </group>
  )
}

export function Door() {
  return (
    <group>
      {/* jambs */}
      <PRounded part="frame" args={[0.08, 2.3, 0.14]} radius={0.015} position={[-0.57, 0, 0.02]} />
      <PRounded part="frame" args={[0.08, 2.3, 0.14]} radius={0.015} position={[0.57, 0, 0.02]} />
      <PRounded part="frame" args={[1.22, 0.09, 0.14]} radius={0.015} position={[0, 1.15, 0.02]} />
      {/* leaf */}
      <PRounded part="panel" args={[1.04, 2.2, 0.07]} radius={0.02} position={[0, 0, 0.05]} />
      {/* mouldings */}
      {[0.42, -0.5].map((y) => (
        <group key={y}>
          <PRounded part="frame" args={[0.36, 0.72, 0.02]} radius={0.012} position={[-0.25, y, 0.1]} />
          <PRounded part="frame" args={[0.36, 0.72, 0.02]} radius={0.012} position={[0.25, y, 0.1]} />
        </group>
      ))}
      {/* handle */}
      <PMesh part="handle" position={[0.4, -0.06, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.1, 12]} />
      </PMesh>
      <PMesh part="handle" position={[0.4, -0.06, 0.18]}>
        <sphereGeometry args={[0.05, 14, 12]} />
      </PMesh>
    </group>
  )
}

export function SpiralStairs() {
  const { steps } = useMemo(() => {
    const count = 13
    return {
      steps: Array.from({ length: count }, (_, i) => ({
        angle: (i * 26 * Math.PI) / 180,
        y: 0.15 + i * 0.185,
      })),
    }
  }, [])

  const railGeometry = useMemo(() => {
    const points = steps.map(
      (step) => new THREE.Vector3(Math.cos(step.angle) * 0.82, step.y + 0.58, Math.sin(step.angle) * 0.82),
    )
    const curve = new THREE.CatmullRomCurve3(points)
    return new THREE.TubeGeometry(curve, 140, 0.026, 8, false)
  }, [steps])

  useEffect(() => () => railGeometry.dispose(), [railGeometry])

  return (
    <group>
      <PMesh part="pole" position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.055, 0.075, 2.75, 18]} />
      </PMesh>
      <PMesh part="pole" position={[0, 2.76, 0]}>
        <sphereGeometry args={[0.085, 18, 14]} />
      </PMesh>
      <PMesh part="pole" position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.19, 0.21, 0.06, 20]} />
      </PMesh>

      {steps.map((step, index) => (
        <group key={index} rotation={[0, step.angle, 0]}>
          <PMesh part="steps" position={[0.45, step.y, 0]}>
            <boxGeometry args={[0.82, 0.055, 0.33]} />
          </PMesh>
          <PMesh part="rail" position={[0.82, step.y + 0.3, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.56, 6]} />
          </PMesh>
        </group>
      ))}

      <PMesh part="rail">
        <primitive object={railGeometry} attach="geometry" />
      </PMesh>
    </group>
  )
}

export function WallShelf() {
  return (
    <group>
      <PRounded part="board" args={[1.2, 0.06, 0.26]} radius={0.015} position={[0, 0, 0.08]} />
      {[-0.42, 0.42].map((x) => (
        <group key={x} position={[x, -0.12, 0.02]}>
          <PMesh part="brackets">
            <boxGeometry args={[0.03, 0.22, 0.03]} />
          </PMesh>
          <PMesh part="brackets" rotation={[0, 0, Math.PI / 4]} position={[0, -0.05, 0.07]}>
            <boxGeometry args={[0.03, 0.2, 0.03]} />
          </PMesh>
        </group>
      ))}
      {/* little jars / books on the shelf */}
      <PMesh part="board" position={[-0.32, 0.12, 0.08]}>
        <cylinderGeometry args={[0.06, 0.07, 0.17, 12]} />
      </PMesh>
      <PMesh part="board" position={[-0.13, 0.12, 0.08]}>
        <cylinderGeometry args={[0.045, 0.05, 0.23, 12]} />
      </PMesh>
      <PMesh part="board" position={[0.18, 0.12, 0.08]} rotation={[0, 0, 0.06]}>
        <boxGeometry args={[0.05, 0.2, 0.16]} />
      </PMesh>
      <PMesh part="board" position={[0.27, 0.11, 0.08]} rotation={[0, 0, -0.05]}>
        <boxGeometry args={[0.04, 0.18, 0.15]} />
      </PMesh>
      <FixedMesh position={[0.4, 0.13, 0.08]}>
        <sphereGeometry args={[0.055, 14, 12]} />
        <meshStandardMaterial color="#c9a06b" roughness={0.9} />
      </FixedMesh>
    </group>
  )
}

import { PMesh, PRounded, useCrescentGeometry } from '../parts'

const LEG_POSITIONS: [number, number][] = [
  [-0.9, -0.33],
  [0.9, -0.33],
  [-0.9, 0.33],
  [0.9, 0.33],
]

export function Sofa() {
  return (
    <group>
      <PRounded part="upholstery" args={[2.1, 0.34, 0.94]} radius={0.08} position={[0, 0.3, 0]} />
      {[-0.66, 0, 0.66].map((x) => (
        <PRounded key={x} part="cushions" args={[0.64, 0.17, 0.8]} radius={0.07} position={[x, 0.55, 0.03]} />
      ))}
      <PRounded part="upholstery" args={[2.1, 0.66, 0.26]} radius={0.09} position={[0, 0.66, -0.35]} />
      {[-0.66, 0, 0.66].map((x) => (
        <PRounded
          key={x}
          part="cushions"
          args={[0.62, 0.46, 0.2]}
          radius={0.09}
          position={[x, 0.71, -0.2]}
          rotation={[-0.14, 0, 0]}
        />
      ))}
      <PRounded part="upholstery" args={[0.22, 0.6, 0.94]} radius={0.09} position={[-1.05, 0.48, 0]} />
      <PRounded part="upholstery" args={[0.22, 0.6, 0.94]} radius={0.09} position={[1.05, 0.48, 0]} />
      {LEG_POSITIONS.map(([x, z]) => (
        <PMesh key={`${x}:${z}`} part="legs" position={[x, 0.07, z]}>
          <cylinderGeometry args={[0.028, 0.042, 0.14, 8]} />
        </PMesh>
      ))}
      <PRounded
        part="pillow"
        args={[0.36, 0.36, 0.12]}
        radius={0.055}
        position={[-0.56, 0.7, -0.1]}
        rotation={[-0.22, 0.22, 0.18]}
      />
      <PRounded
        part="pillow"
        args={[0.36, 0.36, 0.12]}
        radius={0.055}
        tint="#e3d0b2"
        position={[0.62, 0.7, -0.08]}
        rotation={[-0.22, -0.24, -0.14]}
      />
    </group>
  )
}

export function SofaCorner() {
  return (
    <group>
      {/* main section */}
      <PRounded part="upholstery" args={[1.9, 0.34, 0.95]} radius={0.08} position={[-0.15, 0.3, -0.15]} />
      {/* chaise */}
      <PRounded part="upholstery" args={[0.95, 0.34, 0.95]} radius={0.08} position={[0.65, 0.3, 0.62]} />
      {/* backs */}
      <PRounded part="upholstery" args={[1.9, 0.66, 0.26]} radius={0.09} position={[-0.15, 0.66, -0.5]} />
      <PRounded part="upholstery" args={[0.26, 0.66, 1.5]} radius={0.09} position={[1.0, 0.66, 0.25]} />
      {/* left arm */}
      <PRounded part="upholstery" args={[0.24, 0.58, 0.95]} radius={0.09} position={[-1.07, 0.46, -0.15]} />

      {/* seat cushions */}
      {[-0.8, -0.15, 0.5].map((x) => (
        <PRounded key={x} part="cushions" args={[0.6, 0.16, 0.78]} radius={0.07} position={[x, 0.54, -0.12]} />
      ))}
      <PRounded part="cushions" args={[0.78, 0.16, 0.58]} radius={0.07} position={[0.65, 0.54, 0.7]} />
      {/* back cushions */}
      {[-0.8, -0.15, 0.5].map((x) => (
        <PRounded
          key={x}
          part="cushions"
          args={[0.58, 0.42, 0.18]}
          radius={0.08}
          position={[x, 0.7, -0.35]}
          rotation={[-0.14, 0, 0]}
        />
      ))}
      <PRounded part="cushions" args={[0.18, 0.42, 0.6]} radius={0.08} position={[0.86, 0.7, 0.62]} />

      {[
        [-1.05, -0.55],
        [0.35, -0.55],
        [1.05, -0.55],
        [-1.05, 0.3],
        [1.05, 1.05],
        [0.25, 1.05],
      ].map(([x, z]) => (
        <PMesh key={`${x}:${z}`} part="legs" position={[x, 0.07, z]}>
          <cylinderGeometry args={[0.026, 0.04, 0.14, 8]} />
        </PMesh>
      ))}

      <PRounded
        part="pillow"
        args={[0.36, 0.36, 0.12]}
        radius={0.055}
        position={[-0.55, 0.7, -0.25]}
        rotation={[-0.2, 0.2, 0.16]}
      />
      <PRounded
        part="pillow"
        args={[0.34, 0.34, 0.12]}
        radius={0.055}
        position={[0.6, 0.72, 0.45]}
        rotation={[-0.3, -0.5, 0.2]}
      />
    </group>
  )
}

export function SofaCurved() {
  // Crescent plan shapes: the sofa bulges towards -z and opens towards +z.
  const plinth = useCrescentGeometry(0.5, 1.04, 25, 155, 0.1, 0.012)
  const seat = useCrescentGeometry(0.5, 1.14, 22, 158, 0.36, 0.025)
  const back = useCrescentGeometry(0.94, 1.18, 18, 162, 0.62, 0.03)

  const cushions = [45, 90, 135].map((deg) => {
    const angle = (deg * Math.PI) / 180
    return {
      deg,
      position: [Math.cos(angle) * 0.78, 0.52, -Math.sin(angle) * 0.78] as [number, number, number],
      rotationY: Math.atan2(-Math.cos(angle), Math.sin(angle)),
    }
  })

  return (
    <group>
      <PMesh part="legs" position={[0, 0, 0]}>
        <primitive object={plinth} attach="geometry" />
      </PMesh>
      <PMesh part="upholstery" position={[0, 0.1, 0]}>
        <primitive object={seat} attach="geometry" />
      </PMesh>
      <PMesh part="upholstery" position={[0, 0.46, 0]}>
        <primitive object={back} attach="geometry" />
      </PMesh>
      {cushions.map((cushion) => (
        <PRounded
          key={cushion.deg}
          part="cushions"
          args={[0.62, 0.15, 0.48]}
          radius={0.06}
          position={cushion.position}
          rotation={[0, cushion.rotationY, 0]}
        />
      ))}
    </group>
  )
}

export function Armchair() {
  return (
    <group>
      {[
        [-0.32, -0.3],
        [0.32, -0.3],
        [-0.32, 0.3],
        [0.32, 0.3],
      ].map(([x, z]) => (
        <PMesh key={`${x}:${z}`} part="legs" position={[x, 0.09, z]} rotation={[0, 0, x > 0 ? -0.06 : 0.06]}>
          <cylinderGeometry args={[0.026, 0.038, 0.2, 8]} />
        </PMesh>
      ))}
      <PRounded part="upholstery" args={[0.86, 0.3, 0.86]} radius={0.08} position={[0, 0.32, 0]} />
      <PRounded part="cushion" args={[0.62, 0.15, 0.62]} radius={0.06} position={[0, 0.5, 0.04]} />
      <PRounded part="upholstery" args={[0.84, 0.8, 0.2]} radius={0.1} position={[0, 0.68, -0.33]} rotation={[-0.1, 0, 0]} />
      <PRounded part="upholstery" args={[0.16, 0.42, 0.8]} radius={0.07} position={[-0.36, 0.54, 0.02]} />
      <PRounded part="upholstery" args={[0.16, 0.42, 0.8]} radius={0.07} position={[0.36, 0.54, 0.02]} />
      <PRounded
        part="pillow"
        args={[0.32, 0.32, 0.1]}
        radius={0.05}
        position={[0, 0.72, -0.18]}
        rotation={[-0.22, 0.12, 0.08]}
      />
    </group>
  )
}

export function FloorPillow() {
  return (
    <group>
      <PRounded
        part="fabric"
        args={[0.46, 0.16, 0.46]}
        radius={0.07}
        position={[0, 0.095, 0]}
        rotation={[0.05, 0.1, 0.04]}
      />
      <PMesh part="trim" position={[0, 0.175, 0]}>
        <sphereGeometry args={[0.032, 12, 10]} />
      </PMesh>
    </group>
  )
}

import { TransformControls, useCursor } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useRoomStore } from '../store/useRoomStore'
import { useUIStore } from '../store/useUIStore'
import { modelRegistry } from './models'
import { SceneObjectProvider } from './parts'
import { DEFAULT_WALL_FIT, WALL_FIT, minObjectY, wallDepthOffset } from '../lib/roomBounds'
import { choosePickId, pickObjects, shouldCyclePick } from './picking'

const DEG = Math.PI / 180

/** Live refs to every placed object's root group — used by DragController and TransformControls. */
export const objectRefs = new Map<string, THREE.Group>()

function SelectionRing() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!ref.current) return
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.6) * 0.035
    ref.current.scale.setScalar(pulse)
  })
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} raycast={() => null}>
      <ringGeometry args={[0.4, 0.44, 56]} />
      <meshBasicMaterial color="#f0bd88" transparent opacity={0.85} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  )
}

export const SceneObjectView = memo(function SceneObjectView({ id }: { id: string }) {
  const object = useRoomStore((state) => state.objects.find((item) => item.id === id))
  const selected = useRoomStore((state) => state.selectedId === id)
  const beginDrag = useRoomStore((state) => state.beginDrag)
  const selectObject = useRoomStore((state) => state.selectObject)
  const [hovered, setHovered] = useState(false)
  const { scene } = useThree()
  useCursor(hovered)
  const groupRef = useRef<THREE.Group>(null)
  const modelRef = useRef<THREE.Group>(null)

  useEffect(() => {
    if (groupRef.current) objectRefs.set(id, groupRef.current)
    return () => {
      objectRefs.delete(id)
    }
  }, [id])

  // Smooth 150 ms rotation animation (R / Shift+R, inspector buttons).
  // The store holds the target angle; the mesh lerps towards it in useFrame
  // without any setState per frame.
  const targetRotationRef = useRef(0)
  const isWall = object?.mount === 'wall'
  const targetRotation = object
    ? isWall
      ? object.wall === 'left'
        ? Math.PI / 2
        : 0
      : object.rotation * DEG
    : 0
  targetRotationRef.current = targetRotation

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return
    // Don't fight TransformControls while the user rotates by hand.
    if (useRoomStore.getState().dragId === id) return
    const target = targetRotationRef.current
    const current = group.rotation.y
    // Shortest-path angular difference so 350° → 10° animates +20°, not -340°.
    let diff = target - current
    while (diff > Math.PI) diff -= Math.PI * 2
    while (diff < -Math.PI) diff += Math.PI * 2
    if (Math.abs(diff) < 0.0005) {
      group.rotation.y = target
      return
    }
    // ~150 ms ease: exponential damp with lambda ≈ 18 reaches 95% in ~150 ms.
    const next = current + diff * (1 - Math.exp(-18 * Math.min(delta, 0.05)))
    group.rotation.y = next
  })

  if (!object) return null
  const Model = modelRegistry[object.type]

  // Wall items are pressed against their wall: the depth comes from the
  // model's own back plane so nothing sinks into (or through) the wall slab.
  const wallDepth = isWall ? wallDepthOffset(object.type, object.scale) : 0
  const position: [number, number, number] = isWall
    ? object.wall === 'left'
      ? [wallDepth, object.y, object.z]
      : [object.x, object.y, wallDepth]
    : [object.x, object.y, object.z]
  const rotationY = isWall ? (object.wall === 'left' ? Math.PI / 2 : 0) : object.rotation * DEG

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    // Raycast every object under the pointer, not just the closest one: an
    // item nested inside another is invisible but still pickable.
    const candidates = pickObjects(scene, event.ray)
    const state = useRoomStore.getState()
    const nextId = choosePickId(
      candidates,
      state.selectedId,
      event.nativeEvent.clientX,
      event.nativeEvent.clientY,
      event.nativeEvent.altKey,
    )
    if (!nextId) return
    selectObject(nextId)
    beginDrag(nextId, 'body')
  }

  return (
    <>
      <group
        ref={groupRef}
        name={object.id}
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
        <group ref={modelRef}>
          <SceneObjectProvider value={object}>{Model ? <Model /> : null}</SceneObjectProvider>
        </group>
        {selected && !isWall && <SelectionRing />}
      </group>
      {/* World-space outline: a child of the rotated/scaled root would need
          coordinate conversion, so it lives beside the object instead. */}
      {selected && <SelectionOutline target={modelRef} />}
    </>
  )
})

const _outlineBox = new THREE.Box3()
const _outlineSize = new THREE.Vector3()
const _outlineCenter = new THREE.Vector3()

/**
 * Selection outline drawn with `depthTest: false`, so the selected object is
 * readable even when it sits inside another one (x-ray highlight). It measures
 * the model subgroup — never the whole root, which would include this outline.
 */
function SelectionOutline({ target }: { target: React.RefObject<THREE.Group | null> }) {
  const lineRef = useRef<THREE.LineSegments>(null)
  const geometry = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), [])
  const lastUpdate = useRef(-1)
  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state) => {
    const group = target.current
    const line = lineRef.current
    if (!group || !line) return
    // The box is static for almost every object — refresh at ~12 Hz.
    if (state.clock.elapsedTime - lastUpdate.current < 0.08) return
    lastUpdate.current = state.clock.elapsedTime
    _outlineBox.setFromObject(group)
    if (_outlineBox.isEmpty()) {
      line.visible = false
      return
    }
    _outlineBox.getSize(_outlineSize)
    _outlineBox.getCenter(_outlineCenter)
    line.visible = true
    line.position.copy(_outlineCenter)
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.012
    line.scale.set(
      Math.max(_outlineSize.x, 0.01) * pulse,
      Math.max(_outlineSize.y, 0.01) * pulse,
      Math.max(_outlineSize.z, 0.01) * pulse,
    )
  })

  return (
    <lineSegments
      ref={lineRef}
      geometry={geometry}
      renderOrder={999}
      frustumCulled={false}
      raycast={() => null}
      visible={false}
    >
      <lineBasicMaterial color="#ffd9a8" transparent opacity={0.95} depthTest={false} toneMapped={false} />
    </lineSegments>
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

/**
 * TransformControls attaches native pointer listeners to the canvas. On a
 * repeated click its invisible picker can therefore consume the event before
 * R3F reaches the object below it. Handle only the *repeated* / Alt click in
 * the parent capture phase, before either listener runs. Ordinary clicks keep
 * the normal R3F + gizmo behaviour, so a gizmo drag still works on overlap.
 */
export function PickCycleController() {
  const { gl, scene, camera } = useThree()

  useEffect(() => {
    const container = gl.domElement.parentElement
    if (!container) return

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      const state = useRoomStore.getState()
      if (state.dragId) return

      const rect = gl.domElement.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(
        new THREE.Vector2(
          ((event.clientX - rect.left) / rect.width) * 2 - 1,
          -((event.clientY - rect.top) / rect.height) * 2 + 1,
        ),
        camera,
      )
      const candidates = pickObjects(scene, raycaster.ray)
      if (candidates.length < 2) return
      const repeated = shouldCyclePick(candidates, event.clientX, event.clientY)
      if (!repeated && !event.altKey) return

      const nextId = choosePickId(
        candidates,
        state.selectedId,
        event.clientX,
        event.clientY,
        event.altKey,
      )
      if (!nextId) return

      // This is a selection click, not a gizmo drag. Stop it before it reaches
      // the canvas, then use the same body-drag path as a normal object click.
      event.stopPropagation()
      event.preventDefault()
      state.selectObject(nextId)
      state.beginDrag(nextId, 'body')
    }

    container.addEventListener('pointerdown', onPointerDown, true)
    return () => container.removeEventListener('pointerdown', onPointerDown, true)
  }, [gl, scene, camera])

  return null
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * Gizmo for the currently selected object.
 * - mode="translate" (default): X/Y/Z handles, 0.1 m snap, Y clamped to >= 0.
 * - mode="rotate": Y-axis ring, PI/12 snap.
 * During the drag the group is moved directly via ref; Zustand is only
 * committed on mouseUp (single history entry, no per-move re-renders).
 */
export function SelectedTransformControls() {
  const selectedId = useRoomStore((state) => state.selectedId)
  const mode = useUIStore((state) => state.transformMode)
  const controls = useThree((state) => state.controls)
  const controlsRef = useRef<any>(null)
  const [target, setTarget] = useState<THREE.Group | null>(null)

  useEffect(() => {
    if (!selectedId) {
      setTarget(null)
      return
    }
    // Surface selections ("surface:floor" …) have no gizmo.
    if (selectedId.startsWith('surface:')) {
      setTarget(null)
      return
    }
    const group = objectRefs.get(selectedId) ?? null
    setTarget(group)
    if (!group) {
      // Object may not be registered yet on the very first frame after add.
      const timer = window.setTimeout(() => {
        setTarget(objectRefs.get(selectedId) ?? null)
      }, 50)
      return () => window.clearTimeout(timer)
    }
  }, [selectedId])

  useEffect(() => {
    const tc = controlsRef.current
    if (!tc) return
    const onDraggingChanged = (event: { value: boolean }) => {
      const dragging = event.value
      if (controls) (controls as unknown as { enabled: boolean }).enabled = !dragging
      document.body.style.cursor = dragging ? 'grabbing' : ''
      if (dragging) {
        const id = useRoomStore.getState().selectedId
        if (id && !id.startsWith('surface:')) useRoomStore.getState().beginDrag(id, 'gizmo')
      }
    }
    const onObjectChange = () => {
      const obj = tc.object
      if (!obj) return
      const state = useRoomStore.getState()
      const sel = state.selectedId
      if (!sel) return
      const sceneObj = state.objects.find((o) => o.id === sel)
      if (!sceneObj) return
      if (tc.mode === 'translate') {
        if (sceneObj.mount === 'wall') {
          const depth = wallDepthOffset(sceneObj.type, sceneObj.scale)
          const half = (WALL_FIT[sceneObj.type] ?? DEFAULT_WALL_FIT).half * sceneObj.scale
          const limit = 2.5 - half
          const minY = minObjectY(sceneObj)
          if (sceneObj.wall === 'left') {
            obj.position.x = depth
            obj.position.y = clamp(obj.position.y, minY, 2.7)
            obj.position.z = clamp(obj.position.z, -limit, limit)
          } else {
            obj.position.x = clamp(obj.position.x, -limit, limit)
            obj.position.y = clamp(obj.position.y, minY, 2.7)
            obj.position.z = depth
          }
        } else {
          obj.position.x = clamp(obj.position.x, -2.3, 2.3)
          obj.position.y = clamp(obj.position.y, 0, 3)
          obj.position.z = clamp(obj.position.z, -2.3, 2.3)
        }
      } else {
        // Rotate mode: keep Y rotation only, snap handled by the control itself.
        obj.rotation.x = 0
        obj.rotation.z = 0
      }
    }
    const onMouseUp = () => {
      const obj = tc.object
      if (!obj) return
      const state = useRoomStore.getState()
      const sel = state.selectedId
      if (!sel || sel.startsWith('surface:')) return
      const sceneObj = state.objects.find((o) => o.id === sel)
      if (!sceneObj) return
      if (tc.mode === 'translate') {
        state.markDragMoved()
        state.setObjectPosition(sel, obj.position.x, obj.position.y, obj.position.z)
      } else {
        const deg = ((obj.rotation.y / DEG) % 360 + 360) % 360
        state.setObjectRotation(deg, sel)
      }
      state.endDrag()
    }
    tc.addEventListener('dragging-changed', onDraggingChanged as (e: unknown) => void)
    tc.addEventListener('objectChange', onObjectChange)
    tc.addEventListener('mouseUp', onMouseUp)
    return () => {
      tc.removeEventListener('dragging-changed', onDraggingChanged as (e: unknown) => void)
      tc.removeEventListener('objectChange', onObjectChange)
      tc.removeEventListener('mouseUp', onMouseUp)
      document.body.style.cursor = ''
    }
  }, [target, controls])

  // `target` is resolved asynchronously from `objectRefs`, so it can outlive
  // the selection by one render (preset load / delete clears `selectedId`).
  // Gating on `selectedId` keeps a detached group out of TransformControls.
  const attached = selectedId && !selectedId.startsWith('surface:') ? target : null
  if (!attached) return null

  return (
    <TransformControls
      ref={controlsRef}
      object={attached}
      mode={mode}
      showX={mode === 'translate'}
      showY
      showZ={mode === 'translate'}
      translationSnap={0.1}
      rotationSnap={Math.PI / 12}
      size={0.85}
    />
  )
}

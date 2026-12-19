import { useEffect } from 'react'
import { useRoomStore } from '../store/useRoomStore'
import { useUIStore } from '../store/useUIStore'

/**
 * Global keyboard map. Kept in its own hook so the WebGL canvas is not needed
 * to exercise it (and so it can be unit-tested in jsdom).
 *
 *   Ctrl/Cmd+Z  undo        Ctrl/Cmd+Shift+Z, Ctrl+Y  redo
 *   Ctrl/Cmd+D  duplicate   Delete / Backspace        delete
 *   R / Shift+R rotate 45° / 90°                      G  toggle floor grid
 *   Escape      clear selection, close panels and help
 */
export function useGlobalShortcuts() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }
      const state = useRoomStore.getState()
      const ui = useUIStore.getState()
      const mod = event.metaKey || event.ctrlKey
      const key = event.key.toLowerCase()

      if (mod && key === 'z') {
        event.preventDefault()
        if (event.shiftKey) state.redo()
        else state.undo()
        return
      }
      if (mod && key === 'y') {
        event.preventDefault()
        state.redo()
        return
      }
      if (mod && key === 'd') {
        event.preventDefault()
        state.duplicateObject()
        return
      }
      if (key === 'delete' || key === 'backspace') {
        if (!state.selectedId) return
        event.preventDefault()
        state.deleteObject()
        return
      }
      if (event.key === 'Escape') {
        state.clearSelection()
        ui.setHelpOpen(false)
        ui.setRightOpen(false)
        ui.setLeftOpen(false)
        return
      }
      if (key === 'r') {
        if (state.selectedId) state.rotateObject(event.shiftKey ? 90 : 45)
        return
      }
      if (key === 'g') {
        ui.toggleGrid()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}

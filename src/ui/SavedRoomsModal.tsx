import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  ImageOff,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { getHomiApi, responseError, type RoomMetadata } from '../lib/electron'
import {
  defaultRoomName,
  notifyRoomLibraryChanged,
  openRoomFromLibrary,
  saveRoomToLibrary,
  subscribeToRoomLibraryChanges,
} from '../lib/roomLibrary'
import { useRoomStore } from '../store/useRoomStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { useUIStore } from '../store/useUIStore'
import { resetCamera } from '../three/CameraRig'

const PAGE_SIZE = 5

/** Local saved-room library. There is intentionally no search or type filter. */
export function SavedRoomsModal() {
  const open = useUIStore((state) => state.savedRoomsOpen)
  const setOpen = useUIStore((state) => state.setSavedRoomsOpen)
  const notify = useUIStore((state) => state.notify)
  const language = useSettingsStore((state) => state.language)
  const currentRoomName = useRoomStore((state) => state.currentRoomName)
  const api = getHomiApi()
  const warnedRef = useRef(false)
  const [rooms, setRooms] = useState<RoomMetadata[]>([])
  const [folder, setFolder] = useState('')
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [name, setName] = useState(defaultRoomName)
  const [saving, setSaving] = useState(false)
  const [busyName, setBusyName] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const text = language === 'en'
    ? {
        title: 'Saved rooms',
        subtitle: 'Rooms and previews stored in your local Homi folder',
        folderLabel: 'Shared folder',
        folderChanged: 'Saved rooms folder changed',
        count: 'rooms',
        newRoom: 'New room',
        saveCurrent: 'Save current room',
        fileName: 'File name',
        open: 'Open',
        rename: 'Rename',
        delete: 'Delete',
        close: 'Close',
        empty: 'No saved rooms yet',
        onlyElectron: 'Доступно только в приложении Homi',
        retry: 'Try again',
        chooseFolder: 'Choose folder',
        previous: 'Previous',
        next: 'Next',
        saved: 'Room saved',
        opened: 'Room opened',
        deleted: 'Room deleted',
        renamed: 'Room renamed',
        confirmDelete: 'Delete this room and its preview?',
        confirmNew: 'Clear the current scene and start a new room?',
      }
    : {
        title: 'Сохранённые комнаты',
        subtitle: 'Комнаты и превью хранятся в локальной папке Homi',
        folderLabel: 'Общая папка',
        folderChanged: 'Папка сохранённых комнат изменена',
        count: 'комнат',
        newRoom: 'Новая комната',
        saveCurrent: 'Сохранить текущую',
        fileName: 'Имя файла',
        open: 'Открыть',
        rename: 'Переименовать',
        delete: 'Удалить',
        close: 'Закрыть',
        empty: 'Пока нет сохранённых комнат',
        onlyElectron: 'Доступно только в приложении Homi',
        retry: 'Повторить',
        chooseFolder: 'Выбрать папку',
        previous: 'Назад',
        next: 'Вперёд',
        saved: 'Комната сохранена',
        opened: 'Комната открыта',
        deleted: 'Комната удалена',
        renamed: 'Комната переименована',
        confirmDelete: 'Удалить комнату и её превью?',
        confirmNew: 'Очистить текущую сцену и начать новую комнату?',
      }

  const load = useCallback(async () => {
    if (!api) {
      setRooms([])
      setThumbnails({})
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const result = await api.rooms.list()
      if (!result.ok) throw new Error(responseError(result, 'Не удалось прочитать сохранения'))
      setRooms(result.rooms)
      setFolder(result.folder)
      const entries = await Promise.all(
        result.rooms.map(async (room): Promise<[string, string | null]> => {
          if (!room.thumbnailPath) return [room.name, null]
          try {
            const thumbnail = await api.rooms.readThumbnail({ name: room.name })
            return [room.name, thumbnail.ok ? thumbnail.dataUrl : null]
          } catch {
            return [room.name, null]
          }
        }),
      )
      setThumbnails(Object.fromEntries(entries.filter((entry): entry is [string, string] => Boolean(entry[1]))))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
    } finally {
      setLoading(false)
    }
  }, [api])

  useEffect(() => {
    if (open) void load()
  }, [open, load])

  useEffect(() => {
    if (!open) return
    setName(currentRoomName ?? defaultRoomName())
  }, [open, currentRoomName])

  useEffect(
    () => subscribeToRoomLibraryChanges(() => {
      if (useUIStore.getState().savedRoomsOpen) return load()
    }),
    [load],
  )

  useEffect(() => {
    if (open && !api && !warnedRef.current) {
      warnedRef.current = true
      notify(text.onlyElectron, 'info')
    }
    if (!open) warnedRef.current = false
  }, [open, api, notify, text.onlyElectron])

  const pageCount = Math.max(1, Math.ceil(rooms.length / PAGE_SIZE))
  useEffect(() => {
    setPage((current) => Math.min(current, pageCount - 1))
  }, [pageCount])
  const visibleRooms = useMemo(
    () => rooms.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    [rooms, page],
  )

  if (!open) return null

  const close = () => setOpen(false)

  const createNewRoom = () => {
    if (useRoomStore.getState().objects.length > 0) {
      const confirmed = typeof window.confirm === 'function' ? window.confirm(text.confirmNew) : true
      if (!confirmed) return
    }
    useRoomStore.getState().clearRoom()
    useRoomStore.setState({ presetId: 'custom' })
    setName(defaultRoomName())
    resetCamera()
    close()
  }

  const saveCurrent = async () => {
    if (!api) {
      notify(text.onlyElectron, 'info')
      return
    }
    setSaving(true)
    try {
      const room = await saveRoomToLibrary(name)
      // Keep the saved basename in the field: the next click updates this
      // same pair rather than generating a new timestamped room.
      setName(room.name)
      setPage(0)
      notify(text.saved, 'success')
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : String(cause), 'warn')
    } finally {
      setSaving(false)
    }
  }

  const openRoom = async (room: RoomMetadata) => {
    setBusyName(room.name)
    try {
      const imported = await openRoomFromLibrary(room.name)
      if (!imported) {
        notify(language === 'en' ? 'This room file is not valid' : 'Файл комнаты не прошёл проверку', 'warn')
        return
      }
      resetCamera()
      close()
      notify(text.opened, 'success')
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : String(cause), 'warn')
    } finally {
      setBusyName(null)
    }
  }

  const deleteRoom = async (room: RoomMetadata) => {
    if (!api) return
    const confirmed = typeof window.confirm === 'function' ? window.confirm(text.confirmDelete) : true
    if (!confirmed) return
    setBusyName(room.name)
    try {
      const result = await api.rooms.delete({ name: room.name })
      if (!result.ok) throw new Error(responseError(result, 'Не удалось удалить комнату'))
      setThumbnails((current) => {
        const next = { ...current }
        delete next[room.name]
        return next
      })
      if (useRoomStore.getState().currentRoomName === room.name) {
        useRoomStore.getState().setCurrentRoomName(null)
        setName(defaultRoomName())
      }
      await notifyRoomLibraryChanged()
      notify(text.deleted, 'success')
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : String(cause), 'warn')
    } finally {
      setBusyName(null)
    }
  }

  const renameRoom = async (room: RoomMetadata) => {
    if (!api || !renameValue.trim()) return
    setBusyName(room.name)
    try {
      const result = await api.rooms.rename({ name: room.name, newName: renameValue })
      if (!result.ok) throw new Error(responseError(result, 'Не удалось переименовать комнату'))
      if (useRoomStore.getState().currentRoomName === room.name) {
        useRoomStore.getState().setCurrentRoomName(result.room.name)
      }
      setRenaming(null)
      await notifyRoomLibraryChanged()
      notify(text.renamed, 'success')
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : String(cause), 'warn')
    } finally {
      setBusyName(null)
    }
  }

  const chooseFolder = async () => {
    if (!api) return
    try {
      const result = await api.rooms.setDir()
      if (!result.ok) throw new Error(responseError(result, 'Не удалось выбрать папку'))
      if (!result.canceled) {
        if (result.folder) setFolder(result.folder)
        await notifyRoomLibraryChanged()
        notify(text.folderChanged, 'success')
      }
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : String(cause), 'warn')
    }
  }

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={text.title}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <section
        className="homi-modal homi-panel w-full max-w-5xl rounded-3xl border border-white/10 bg-shell-900/97 shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <header className="homi-modal-head flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl text-cream-50">{text.title}</h2>
            <p className="mt-1 text-[11px] text-muted">{text.subtitle}</p>
            {folder && (
              <p
                className="mt-1 max-w-[42rem] truncate text-[10px] text-ember-300/75"
                title={folder}
              >
                {text.folderLabel}: {folder}
              </p>
            )}
            <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-ember-300/80">
              {rooms.length} {text.count}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label={text.close}>
            <X size={16} />
          </button>
        </header>

        <div className="homi-modal-body scroll-thin overflow-y-auto pr-1">
          {!api ? (
            <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-white/10 bg-black/15 p-8 text-center">
              <div>
                <FolderOpen className="mx-auto mb-3 text-muted" size={28} />
                <p className="text-sm text-cream-100">{text.empty}</p>
                <p className="mt-2 text-xs text-ember-300">{text.onlyElectron}</p>
                <button type="button" className="ghost-btn mx-auto mt-5" onClick={createNewRoom}>
                  <Plus size={14} />
                  {text.newRoom}
                </button>
              </div>
            </div>
          ) : loading ? (
            <div className="grid min-h-56 place-items-center text-muted">
              <Loader2 className="mr-2 animate-spin" size={18} />
              {language === 'en' ? 'Loading rooms…' : 'Загрузка комнат…'}
            </div>
          ) : error ? (
            <div className="grid min-h-56 place-items-center rounded-2xl border border-white/10 bg-black/15 p-6 text-center">
              <div>
                <p className="text-sm text-cream-100">{error}</p>
                <button type="button" className="ghost-btn mt-4" onClick={() => void load()}>
                  {text.retry}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <button
                type="button"
                onClick={createNewRoom}
                className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-ember-300/35 bg-ember-300/[0.04] p-5 text-ember-300 transition hover:border-ember-300/70 hover:bg-ember-300/[0.09]"
              >
                <Plus size={25} />
                <span className="mt-3 font-display text-[15px]">{text.newRoom}</span>
                <span className="mt-1 text-[10px] text-muted">{language === 'en' ? 'Start with a clean scene' : 'Начать с чистой сцены'}</span>
              </button>

              {visibleRooms.map((room) => {
                const thumbnail = thumbnails[room.name]
                const busy = busyName === room.name
                return (
                  <article
                    key={room.name}
                    className="overflow-hidden rounded-2xl border border-white/[0.08] bg-shell-850/90 shadow-panel"
                  >
                    <button
                      type="button"
                      className="group relative block aspect-[16/10] w-full overflow-hidden bg-shell-950 text-left"
                      onClick={() => void openRoom(room)}
                      disabled={busy}
                      aria-label={`${text.open}: ${room.title}`}
                    >
                      {thumbnail ? (
                        <img src={thumbnail} alt={room.title} className="h-full w-full object-cover transition group-hover:scale-[1.02]" />
                      ) : (
                        <span className="grid h-full place-items-center text-muted"><ImageOff size={25} /></span>
                      )}
                      {busy && <span className="absolute inset-0 grid place-items-center bg-black/45"><Loader2 className="animate-spin" size={20} /></span>}
                    </button>
                    <div className="p-3">
                      {renaming === room.name ? (
                        <div className="flex gap-1.5">
                          <input
                            autoFocus
                            className="field min-w-0 flex-1"
                            value={renameValue}
                            onChange={(event) => setRenameValue(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') void renameRoom(room)
                              if (event.key === 'Escape') setRenaming(null)
                            }}
                          />
                          <button type="button" className="icon-btn" onClick={() => void renameRoom(room)} aria-label={text.rename}>
                            <Save size={13} />
                          </button>
                        </div>
                      ) : (
                        <h3 className="truncate text-[12.5px] text-cream-100" title={room.title}>{room.title}</h3>
                      )}
                      <div className="mt-2.5 flex items-center gap-1">
                        <button type="button" className="ghost-btn flex-1 px-2 py-1.5 text-[10.5px]" onClick={() => void openRoom(room)} disabled={busy}>
                          {text.open}
                        </button>
                        <button
                          type="button"
                          className="icon-btn h-7 w-7"
                          title={text.rename}
                          onClick={() => {
                            setRenaming(room.name)
                            setRenameValue(room.name)
                          }}
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn h-7 w-7 hover:border-red-300/40 hover:text-red-200"
                          title={text.delete}
                          onClick={() => void deleteRoom(room)}
                          disabled={busy}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>

        <footer className="homi-modal-foot mt-4 border-t border-white/[0.06] pt-4">
          {api && (
            <div className="mb-3 flex flex-col gap-2 sm:flex-row">
              <label className="flex min-w-0 flex-1 items-center gap-2 text-[10px] text-muted">
                <span className="shrink-0">{text.fileName}</span>
                <input className="field min-w-0 flex-1" value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <button type="button" className="primary-btn shrink-0" onClick={() => void saveCurrent()} disabled={saving || !name.trim()}>
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {text.saveCurrent}
              </button>
              <button type="button" className="ghost-btn shrink-0" onClick={() => void chooseFolder()}>
                <FolderOpen size={14} />
                {text.chooseFolder}
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button type="button" className="icon-btn" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))} aria-label={text.previous}>
                <ChevronLeft size={15} />
              </button>
              <span className="text-[11px] text-muted">{page + 1} / {pageCount}</span>
              <button type="button" className="icon-btn" disabled={page >= pageCount - 1} onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} aria-label={text.next}>
                <ChevronRight size={15} />
              </button>
            </div>
            <button type="button" className="ghost-btn" onClick={close}>{text.close}</button>
          </div>
        </footer>
      </section>
    </div>
  )
}

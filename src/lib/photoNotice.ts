/**
 * "Don't ask again" flag for the photo-compression warning.
 *
 * The flag lives under its own localStorage key (not inside the settings
 * blob) because it must survive even if the rest of the settings are reset.
 */

export const PHOTO_NOTICE_STORAGE_KEY = 'homi_hide_photo_notice'

/** True while the user still has to be warned before a photo is compressed. */
export function shouldShowPhotoNotice(): boolean {
  try {
    return window.localStorage.getItem(PHOTO_NOTICE_STORAGE_KEY) !== 'true'
  } catch {
    // privacy mode / disabled storage — keep asking, it is harmless
    return true
  }
}

/** Remember that the user dismissed the photo warning. */
export function setPhotoNoticeHidden(hidden = true) {
  try {
    window.localStorage.setItem(PHOTO_NOTICE_STORAGE_KEY, hidden ? 'true' : 'false')
  } catch {
    /* storage is optional */
  }
}

type SceneCapture = () => string | null

let captureScene: SceneCapture | null = null

/** The Viewport registers its WebGL canvas without exposing it to the UI. */
export function registerSceneCapture(callback: SceneCapture): () => void {
  captureScene = callback
  return () => {
    if (captureScene === callback) captureScene = null
  }
}

/** Return a small PNG data URL suitable for the saved-room card. */
export function captureSceneThumbnail(): string | null {
  return captureScene?.() ?? null
}

import { ICONS } from './icons'

/** Prepares category pictures in the background before a picker needs them. */
export function preloadCategoryIcons() {
  for (const src of Object.values(ICONS)) {
    const image = new Image()
    image.fetchPriority = 'low'
    image.src = src
    // A failed preload can be retried when the icon is rendered.
    void image.decode().catch(() => {})
  }
}

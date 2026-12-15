/**
 * Remembers the screen point an app was launched from (a desktop icon,
 * start-menu tile, ...) so its window can grow out of that spot.
 * The value is consumed once by the next window that mounts.
 */
type Point = { x: number; y: number; at: number };

let lastLaunch: Point | null = null;

export function setLaunchOrigin(el: Element | null) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  lastLaunch = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, at: Date.now() };
}

export function consumeLaunchOrigin(): Point | null {
  const point = lastLaunch;
  lastLaunch = null;
  // Ignore stale clicks (e.g. windows restored from storage on reload)
  if (!point || Date.now() - point.at > 1500) return null;
  return point;
}

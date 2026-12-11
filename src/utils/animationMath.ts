export interface Hero3DState {
  rotY: number;
  rotX: number;
  camZ: number;
  burst: number;
  sc: number;
  cen: number;
  drop: number;
  bs: number;
}

export interface Hero3DLayout {
  x: number;
  y: number;
  s: number;
}

export interface Hero3DRigPose {
  rootX: number;
  rootY: number;
  rootScale: number;
  tiltX: number;
  tiltZ: number;
  spinY: number;
  shadowOpacity: number;
  steamFactor: number;
  beansScale: number;
}

export function clamp(min: number, max: number, value: number): number {
  return Math.max(min, Math.min(max, value));
}

export function createInitialHero3DState(landed = false): Hero3DState {
  return {
    rotY: 0.6,
    rotX: 0,
    camZ: 7.6,
    burst: 0.22,
    sc: 1,
    cen: 0,
    drop: landed ? 0 : 1,
    bs: landed ? 1 : 0,
  };
}

/**
 * Pure mirror of the v7 hero 3D responsive cup placement.
 */
export function computeHero3DLayout(width: number, height: number, compact = false): Hero3DLayout {
  const safeHeight = Math.max(1, height);
  const aspect = width / safeHeight;
  if (compact) return { x: 0, y: -0.16, s: Math.min(0.98, aspect * 0.9) };

  const wide = aspect > 1.15;
  return {
    x: wide ? 1.75 : 0,
    y: wide ? -0.1 : -1.1,
    s: wide ? 0.86 : Math.max(0.42, aspect * 0.7),
  };
}

/**
 * Pure mirror of the v7 Three.js hero draw() rig transforms, shadow opacity,
 * steam visibility, and orbital coffee bean group scale.
 */
export function computeHero3DRigPose(
  state: Hero3DState,
  layout: Hero3DLayout,
  time: number,
  pointerX: number,
  pointerY: number
): Hero3DRigPose {
  const rootX = layout.x * (1 - 0.55 * state.cen);
  const rootY = layout.y + state.drop * 7 + Math.sin(time * 1.2) * 0.05;
  const rootScale = layout.s * state.sc;
  const tiltX = state.rotX + pointerY * 0.12;
  const tiltZ = -pointerX * 0.06;
  const spinY = state.rotY + time * 0.22 + pointerX * 0.35;
  const shadowOpacity = 0.6 * (1 - state.rotX * 0.55) * (state.drop > 0.4 ? 0 : 1);
  const steamFactor = Math.max(0, 1 - state.rotX * 1.3) * (state.drop > 0.1 ? 0 : 1);
  const beansScale = layout.s * (1 + (state.sc - 1) * 0.6);

  return {
    rootX,
    rootY,
    rootScale,
    tiltX,
    tiltZ,
    spinY,
    shadowOpacity,
    steamFactor,
    beansScale,
  };
}

/**
 * Determines which caption list items should carry the `.on` class
 * at a given timeline timestamp `now`, given label timestamps `labelTimes`.
 */
export function getActiveCaptionFlags(now: number, labelTimes: number[]): boolean[] {
  return labelTimes.map((t) => now >= t);
}

/**
 * Calculates the SVG clip-rect y & height for revealing the real Masala Maggi
 * noodles inside the crimson bowl from bottom to top as progress moves 0 -> 1.
 */
export function computeNoodleRevealRect(
  progress: number,
  topY = 66,
  fullHeight = 166
): { y: number; height: number } {
  const p = clamp(0, 1, progress);
  const height = fullHeight * p;
  const y = topY + (fullHeight - height);
  return { y, height };
}

export interface Rect2D {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Returns true only when `target` expanded by `bufferPx` does not overlap any
 * visible (non-zero area) obstacle rectangle. Used so the floating coffee cup
 * companion gracefully steps aside instead of ever sitting on top of UI elements.
 */
export function isRectClearOfObstacles(
  target: Rect2D,
  obstacles: ReadonlyArray<Rect2D>,
  bufferPx = 24
): boolean {
  const tLeft = target.left - bufferPx;
  const tTop = target.top - bufferPx;
  const tRight = target.right + bufferPx;
  const tBottom = target.bottom + bufferPx;

  for (let i = 0; i < obstacles.length; i++) {
    const ob = obstacles[i];
    if (ob.right - ob.left <= 0 || ob.bottom - ob.top <= 0) continue;
    const overlaps =
      tLeft < ob.right && tRight > ob.left && tTop < ob.bottom && tBottom > ob.top;
    if (overlaps) return false;
  }
  return true;
}

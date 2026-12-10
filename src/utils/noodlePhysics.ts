export interface FallingPhysicsParams {
  dropTime: number;
  startY: number;
  landY: number;
  gravity: number;
  restitution: number;
  squashAmount?: number;
  flutterAmp?: number;
  flutterFreq?: number;
  phase?: number;
}

export interface FallingBodyPose {
  visible: boolean;
  y: number;
  driftX: number;
  driftZ: number;
  scaleY: number;
  scaleXZ: number;
  airSpinFactor: number;
  scatterProgress: number;
  settled: boolean;
}

export const NOODLE_CUES = {
  bowl: 0.45,
  pour: 0.72,
  season: 4.32,
  garnish: 5.45,
  chopsticks: 6.75,
  steam: 6.92,
  ready: 7.65,
  end: 8.5,
};

export interface NoodleTimelineState {
  /** Normalized scroll-driven simulation clock for the assembly */
  simTime: number;
  bowlScale: number;
  bowlOpacity: number;
  chopsticksProgress: number;
  steamOpacity: number;
}

export function createInitialNoodleTimelineState(full = false): NoodleTimelineState {
  return {
    simTime: full ? NOODLE_CUES.end : 0,
    bowlScale: full ? 1 : 0.92,
    bowlOpacity: full ? 1 : 0,
    chopsticksProgress: full ? 1 : 0,
    steamOpacity: full ? 1 : 0,
  };
}

/**
 * Deterministic, scroll-reversible Newtonian gravity + restitution bounce +
 * volume-preserving squash-and-stretch + aerodynamic flutter physics evaluator.
 */
export function evaluateFallingBodyPhysics(
  time: number,
  params: FallingPhysicsParams
): FallingBodyPose {
  const {
    dropTime,
    startY,
    landY,
    gravity,
    restitution,
    squashAmount = 0.22,
    flutterAmp = 0,
    flutterFreq = 4.5,
    phase = 0,
  } = params;

  const dt = time - dropTime;
  if (dt <= 0) {
    return {
      visible: false,
      y: startY,
      driftX: 0,
      driftZ: 0,
      scaleY: 1,
      scaleXZ: 1,
      airSpinFactor: 1,
      scatterProgress: 0,
      settled: false,
    };
  }

  const dropDist = Math.max(0.01, startY - landY);
  const g = Math.max(0.5, gravity);
  const e = Math.max(0, Math.min(0.75, restitution));
  const tFall = Math.sqrt((2 * dropDist) / g);

  // Phase 1: Accelerating free-fall (or gentle aerodynamic flutter for leaves)
  if (dt < tFall) {
    const fallRatio = dt / tFall;
    const y = startY - 0.5 * g * dt * dt;
    const velY = g * dt;
    const stretch = 1 + Math.min(0.18, velY * 0.014) * (squashAmount > 0 ? 1 : 0);
    const scaleXZ = 1 / Math.sqrt(stretch);
    const flutterFade = 1 - fallRatio * fallRatio;
    const driftX = flutterAmp * Math.sin(dt * flutterFreq + phase) * flutterFade;
    const driftZ = flutterAmp * 0.7 * Math.cos(dt * flutterFreq * 0.85 + phase) * flutterFade;

    return {
      visible: true,
      y,
      driftX,
      driftZ,
      scaleY: stretch,
      scaleXZ,
      airSpinFactor: 1 - fallRatio * 0.65,
      scatterProgress: 0,
      settled: false,
    };
  }

  const afterImpact = dt - tFall;
  const vImpact = g * tFall;

  // Phase 2: First restitution bounce
  const v1 = vImpact * e;
  const tB1 = e > 0.03 ? (2 * v1) / g : 0;
  if (afterImpact < tB1) {
    const y = landY + v1 * afterImpact - 0.5 * g * afterImpact * afterImpact;
    // Soft volume-preserving impact compression right after touchdown
    const squashPulse = Math.exp(-afterImpact * 14) * Math.cos(afterImpact * 18) * squashAmount;
    const scaleY = Math.max(0.68, 1 - squashPulse);
    const scaleXZ = 1 / Math.sqrt(scaleY);
    const b1Ratio = afterImpact / tB1;

    return {
      visible: true,
      y,
      driftX: 0,
      driftZ: 0,
      scaleY,
      scaleXZ,
      airSpinFactor: 0.35 * (1 - b1Ratio * 0.7),
      scatterProgress: b1Ratio * 0.78,
      settled: false,
    };
  }

  // Phase 3: Second smaller bounce (for crisp peas/carrots/noodles)
  const afterB1 = afterImpact - tB1;
  const v2 = v1 * e * 0.85;
  const tB2 = e > 0.12 ? (2 * v2) / g : 0;
  if (afterB1 < tB2) {
    const y = landY + v2 * afterB1 - 0.5 * g * afterB1 * afterB1;
    const squashPulse = Math.exp(-afterB1 * 18) * squashAmount * 0.38;
    const scaleY = Math.max(0.82, 1 - squashPulse);
    const scaleXZ = 1 / Math.sqrt(scaleY);
    const b2Ratio = afterB1 / tB2;

    return {
      visible: true,
      y,
      driftX: 0,
      driftZ: 0,
      scaleY,
      scaleXZ,
      airSpinFactor: 0.1 * (1 - b2Ratio),
      scatterProgress: 0.78 + b2Ratio * 0.22,
      settled: false,
    };
  }

  // Phase 4: Settled with brief damped soft-body jiggle
  const settleTime = afterB1 - tB2;
  const jiggle =
    settleTime < 0.7
      ? Math.exp(-settleTime * 9.5) * Math.sin(settleTime * 22) * squashAmount * 0.42
      : 0;
  const scaleY = Math.max(0.84, 1 - jiggle);
  const scaleXZ = 1 / Math.sqrt(scaleY);

  return {
    visible: true,
    y: landY,
    driftX: 0,
    driftZ: 0,
    scaleY,
    scaleXZ,
    airSpinFactor: 0,
    scatterProgress: 1,
    settled: true,
  };
}

/**
 * Computes the height of the dome surface of the piled Masala Maggi mound
 * at horizontal offset (x, z) from bowl center so veggies & coriander land
 * directly onto the curved noodle pile rather than floating or sinking.
 */
export function getNoodleMoundSurfaceY(x: number, z: number): number {
  const r2 = x * x + z * z;
  const maxR2 = 1.15 * 1.15;
  const norm = Math.min(1, r2 / maxR2);
  // Dome rises smoothly from bowl rim (~1.04) to full golden peak (~1.88) at center
  return 1.04 + Math.pow(1 - norm, 0.72) * 0.84;
}

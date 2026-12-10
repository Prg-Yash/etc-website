import { REAL_ASSETS } from '../data/cafeData';
import { evaluateFallingBodyPhysics, NOODLE_CUES, type NoodleTimelineState } from '../utils/noodlePhysics';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function smooth(start: number, end: number, value: number) {
  const progress = clamp((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
}

const fallDuration = 0.72;
const foldDuration = 0.34;
const widths = [11, 14, 13, 16, 13, 16, 12, 15, 16, 13, 15, 14, 12, 10, 8, 6];

export const NOODLE_STREAM = widths.map((width, index) => ({
  width,
  release: NOODLE_CUES.pour + index * 0.166 + 0.015 * Math.sin(index * 2.1),
  lane: Math.sin(index * 2.27),
  flipped: index % 3 === 1,
}));

type ToppingKind = 'pea' | 'carrot' | 'chilli' | 'coriander';

const toppings = {
  pea: { gravity: 17.5, restitution: 0.31, squashAmount: 0.06, flutterAmp: 0, spin: 105 },
  carrot: { gravity: 16.8, restitution: 0.23, squashAmount: 0.04, flutterAmp: 0, spin: 120 },
  chilli: { gravity: 14, restitution: 0.11, squashAmount: 0.02, flutterAmp: 0.12, spin: 140 },
  coriander: { gravity: 7.4, restitution: 0.04, squashAmount: 0.02, flutterAmp: 0.33, spin: 34 },
};

function topping(
  kind: ToppingKind, src: string, xPct: number, yPct: number, wPct: number,
  stagger: number, restRotation: number
) {
  return { kind, src, xPct, yPct, wPct, stagger, restRotation };
}

// Centers follow the photographed mound, including its narrower shoulders near the crown.
export const NOODLE_TOPPING_PIECES = [
  topping('pea', REAL_ASSETS.veggiePea1, 35, 38, 3.9, 0.00, -14),
  topping('carrot', REAL_ASSETS.veggieCarrot2, 47, 35, 4.3, 0.05, 28),
  topping('chilli', REAL_ASSETS.spiceChilli2, 40, 42, 2.6, 0.09, -34),
  topping('pea', REAL_ASSETS.veggiePea3, 62, 37, 4.2, 0.13, 16),
  topping('carrot', REAL_ASSETS.veggieCarrot1, 31, 45, 4.5, 0.17, -17),
  topping('chilli', REAL_ASSETS.spiceChilli4, 57, 40, 2.8, 0.21, 42),
  topping('pea', REAL_ASSETS.veggiePea2, 44, 47, 4.6, 0.23, 25),
  topping('carrot', REAL_ASSETS.veggieCarrot3, 66, 45, 4.5, 0.29, 44),
  topping('pea', REAL_ASSETS.veggiePea1, 55, 46, 4.5, 0.33, -8),
  topping('chilli', REAL_ASSETS.spiceChilli3, 36, 50, 2.9, 0.37, 26),
  topping('carrot', REAL_ASSETS.veggieCarrot2, 49, 51, 4.5, 0.40, -22),
  topping('pea', REAL_ASSETS.veggiePea2, 28, 52, 3.9, 0.43, -30),
  topping('chilli', REAL_ASSETS.spiceChilli1, 60, 52, 3.1, 0.47, -30),
  topping('carrot', REAL_ASSETS.veggieCarrot1, 72, 52, 4.1, 0.50, 18),
  topping('pea', REAL_ASSETS.veggiePea3, 64, 54, 4.0, 0.56, -18),
  topping('chilli', REAL_ASSETS.spiceChilli2, 70, 44, 2.7, 0.58, 28),
  topping('coriander', REAL_ASSETS.coriander2, 44, 32, 10.8, 0.00, -43),
  topping('coriander', REAL_ASSETS.coriander3, 56, 31, 10.7, 0.10, 34),
  topping('coriander', REAL_ASSETS.coriander1, 50, 26.5, 11.4, 0.21, 8),
  topping('coriander', REAL_ASSETS.coriander4, 59, 35, 9.3, 0.31, 64),
];

export function initNoodlePhotoStage(stage: HTMLElement, state: NoodleTimelineState) {
  const bowl = stage.querySelectorAll<HTMLElement>('.np-shadow, .np-bowl-back, .np-bowl-front-wrap');
  const mound = stage.querySelector<HTMLElement>('.np-mound');
  const stream = stage.querySelectorAll<HTMLElement>('.np-cascade');
  const ingredients = stage.querySelectorAll<HTMLElement>('.np-topping');
  const chopsticks = stage.querySelector<HTMLElement>('.np-chopsticks');
  const steam = stage.querySelector<HTMLElement>('.np-steam');

  let width = stage.clientWidth;
  let height = stage.clientHeight;

  const draw = () => {
    const { simTime: time, bowlScale, bowlOpacity, chopsticksProgress, steamOpacity } = state;

    for (const part of bowl) {
      part.style.opacity = clamp(bowlOpacity).toFixed(3);
      part.style.transform = `scale(${bowlScale.toFixed(4)})`;
    }

    // Every incoming ribbon deposits a small amount. A long fold blends the deposits
    // into one continuously rising surface, using the original photo at full size.
    let deposited = 0;
    let total = 0;
    for (const ribbon of NOODLE_STREAM) {
      const impact = ribbon.release + fallDuration;
      deposited += ribbon.width * smooth(impact - 0.08, impact + foldDuration, time);
      total += ribbon.width;
    }

    const fill = deposited / total;
    const rise = Math.pow(fill, 0.81);
    const sink = 0.22 * (1 - rise);
    const moundStretch = 0.77 + 0.23 * rise;
    const moundTop = 0.74 - (width / Math.max(1, height)) * 0.68 * (696 / 880) * moundStretch + sink;

    if (mound) {
      const breadth = 0.48 + 0.52 * (1 - Math.pow(1 - fill, 2));
      mound.style.opacity = smooth(0, 0.032, fill).toFixed(3);
      const y = (sink * height).toFixed(2);
      mound.style.transform = `translate3d(0, ${y}px, 0) scale(${breadth.toFixed(4)}, ${moundStretch.toFixed(4)})`;
    }

    stream.forEach((image, index) => {
      const { lane, release, flipped } = NOODLE_STREAM[index];
      const age = time - release;
      const fold = smooth(fallDuration, fallDuration + foldDuration, age);
      const opacity = smooth(0, 0.18, age) * (1 - smooth(0.12, 1, fold));

      image.style.opacity = opacity.toFixed(3);
      if (opacity === 0) return;

      const fall = clamp(age / fallDuration);
      const travel = fall * (0.48 + 0.52 * fall);
      const bend = Math.sin(fall * 3.6 + index * 1.3);
      const spread = 0.021 + 0.045 * smooth(0.60, 1, fall) + 0.042 * fold;
      const x = width * (lane * spread + bend * 0.018);
      const contact = Math.min(0.57, moundTop + 0.024 + Math.abs(lane) * 0.026);
      const y = height * (-0.07 + travel * (contact + 0.07) + 0.072 * fold);
      const angle = (bend * 8 + lane * 9 * travel) + lane * 40 * fold;
      const sx = (flipped ? -1 : 1) * (1 + 0.34 * fold);
      const sy = 1 + 0.12 * travel - 0.61 * fold;

      image.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), ${y.toFixed(2)}px, 0)` +
        ` rotate(${angle.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    });

    ingredients.forEach((image, index) => {
      const piece = NOODLE_TOPPING_PIECES[index];
      const isLeaf = piece.kind === 'coriander';
      const dropTime = (isLeaf ? NOODLE_CUES.garnish : NOODLE_CUES.season) + piece.stagger;
      const side = Math.sign(piece.xPct - 50);
      const material = toppings[piece.kind];
      const pose = evaluateFallingBodyPhysics(time, {
        ...material,
        dropTime,
        startY: 1.8 + 0.26 * Math.sin(index * 1.6),
        landY: 0,
        flutterFreq: 7,
        phase: index * 1.6,
      });

      image.style.opacity = smooth(dropTime, dropTime + 0.16, time).toFixed(3);
      if (!pose.visible) return;

      const fall = Math.min(1, (time - dropTime) / 0.65);
      const x = width * (pose.driftX * 0.13 - side * (1 - fall) * 0.064);
      const y = -height * pose.y * 0.155;
      const spin = piece.restRotation + material.spin * pose.airSpinFactor * side + pose.driftX * 36;
      image.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${spin.toFixed(2)}deg)` +
        ` scale(${pose.scaleXZ.toFixed(4)}, ${pose.scaleY.toFixed(4)})`;
    });

    if (chopsticks) {
      const progress = clamp(chopsticksProgress);
      const approach = 1 - smooth(0, 0.84, progress);
      const insert = smooth(0.65, 1, progress);
      const settle = Math.sin(Math.PI * insert);
      const x = width * (approach * 0.44 + (1 - insert) * 0.038);
      const y = -height * (approach * 0.23 + (1 - insert) * 0.018 + settle * 0.009);
      chopsticks.style.opacity = smooth(0, 0.28, progress).toFixed(3);
      const rotation = approach * 9 - settle * 1.9;
      chopsticks.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)` +
        ` rotate(${rotation.toFixed(2)}deg)`;
    }

    if (steam) {
      steam.style.opacity = (clamp(steamOpacity) * 0.72).toFixed(3);
      const y = (1 - steamOpacity) * height * 0.052;
      steam.style.transform = `translateY(${y.toFixed(2)}px)`;
    }
  };

  const observer = new ResizeObserver(() => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    draw();
  });
  observer.observe(stage);
  draw();

  return { draw, dispose: () => observer.disconnect() };
}

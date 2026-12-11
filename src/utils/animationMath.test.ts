import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHero3DLayout,
  computeHero3DRigPose,
  createInitialHero3DState,
  getActiveCaptionFlags,
  computeNoodleRevealRect,
  isRectClearOfObstacles,
} from './animationMath';
import {
  evaluateFallingBodyPhysics,
  getNoodleMoundSurfaceY,
  createInitialNoodleTimelineState,
} from './noodlePhysics';
import { CAFE_INFO, MENU_BOARD, BURGER_STEPS, NOODLE_STEPS, REAL_ASSETS } from '../data/cafeData';

test('v7 3D hero layout switches cleanly between widescreen desktop and portrait mobile', () => {
  const desktop = computeHero3DLayout(1440, 900);
  assert.equal(desktop.x, 1.75);
  assert.equal(desktop.y, -0.1);
  assert.equal(desktop.s, 0.86);

  const mobile = computeHero3DLayout(390, 844);
  assert.equal(mobile.x, 0);
  assert.equal(mobile.y, -1.1);
  assert.equal(mobile.s, 0.42);

  const compactStage = computeHero3DLayout(350, 252, true);
  assert.equal(compactStage.x, 0);
  assert.ok(compactStage.y > mobile.y);
  assert.ok(computeHero3DLayout(240, 330, true).s < compactStage.s);
});

test('v7 3D hero rig pose hides shadow and steam while dropping, reveals both on landing, and fades steam on top-down tilt', () => {
  const layout = computeHero3DLayout(1440, 900);

  const airborne = createInitialHero3DState(false);
  const airbornePose = computeHero3DRigPose(airborne, layout, 0, 0, 0);
  assert.equal(airbornePose.shadowOpacity, 0);
  assert.equal(airbornePose.steamFactor, 0);
  assert.ok(airbornePose.rootY > 6);

  const landed = createInitialHero3DState(true);
  const landedPose = computeHero3DRigPose(landed, layout, 0, 0, 0);
  assert.equal(landedPose.shadowOpacity, 0.6);
  assert.equal(landedPose.steamFactor, 1);
  assert.equal(landedPose.rootX, 1.75);

  const tilted = { ...landed, rotX: 1.08, sc: 1.15, cen: 1 };
  const tiltedPose = computeHero3DRigPose(tilted, layout, 0, 0, 0);
  assert.equal(tiltedPose.steamFactor, 0);
  assert.ok(tiltedPose.rootX < layout.x);
  assert.ok(tiltedPose.rootScale > layout.s);
});

test('falling noodle physics follow Newtonian gravity, restitution bounce, volume-preserving squash, and settle cleanly', () => {
  const params = {
    dropTime: 1.0,
    startY: 5.0,
    landY: 1.0,
    gravity: 20.0,
    restitution: 0.4,
    squashAmount: 0.24,
  };

  // Before dropTime: hidden at startY
  const before = evaluateFallingBodyPhysics(0.8, params);
  assert.equal(before.visible, false);
  assert.equal(before.y, 5.0);

  // Mid free-fall (dt = 0.3s, y = 5 - 0.5 * 20 * 0.09 = 4.1)
  const midFall = evaluateFallingBodyPhysics(1.3, params);
  assert.equal(midFall.visible, true);
  assert.ok(Math.abs(midFall.y - 4.1) < 1e-6);
  assert.ok(midFall.scaleY > 1);
  assert.ok(Math.abs(midFall.scaleY * midFall.scaleXZ * midFall.scaleXZ - 1) < 1e-6);

  // Impact occurs at tFall = sqrt(2 * 4 / 20) = sqrt(0.4) ~= 0.6324555s
  // Bounce apex occurs at tFall + v1 / g = tFall * (1 + e)
  const tFall = Math.sqrt((2 * 4.0) / 20.0);
  const tApex = 1.0 + tFall + (20.0 * tFall * 0.4) / 20.0;
  const bounceApex = evaluateFallingBodyPhysics(tApex, params);
  const expectedApexY = 1.0 + 4.0 * 0.4 * 0.4; // landY + e^2 * H = 1.64
  assert.ok(Math.abs(bounceApex.y - expectedApexY) < 1e-5);
  assert.equal(bounceApex.settled, false);

  // Long after bounces: settled cleanly at landY with unit scale
  const settled = evaluateFallingBodyPhysics(4.0, params);
  assert.equal(settled.settled, true);
  assert.equal(settled.y, 1.0);
  assert.equal(settled.scaleY, 1);
  assert.equal(settled.scaleXZ, 1);
});

test('fluttering coriander leaves drift sideways while falling and settle on curved noodle dome surface', () => {
  const centerY = getNoodleMoundSurfaceY(0, 0);
  const rimY = getNoodleMoundSurfaceY(1.0, 0);
  assert.ok(centerY > rimY, 'Center of noodle mound should be higher than outer rim');

  const leafMid = evaluateFallingBodyPhysics(5.4, {
    dropTime: 5.0,
    startY: 4.5,
    landY: centerY,
    gravity: 6.2,
    restitution: 0.02,
    flutterAmp: 0.35,
    flutterFreq: 5.4,
    phase: 0.5,
  });
  assert.equal(leafMid.visible, true);
  assert.notEqual(leafMid.driftX, 0);

  const fullState = createInitialNoodleTimelineState(true);
  assert.equal(fullState.bowlScale, 1);
  assert.equal(fullState.chopsticksProgress, 1);
});

test('active caption flags track burger and noodle timeline labels accurately', () => {
  const burgerLabels = BURGER_STEPS.map((_, i) => 1.4 + i * 0.9);
  assert.deepEqual(getActiveCaptionFlags(0.5, burgerLabels), [
    false,
    false,
    false,
    false,
    false,
    false,
    false,
  ]);
  assert.deepEqual(getActiveCaptionFlags(3.3, burgerLabels), [
    true,
    true,
    true,
    false,
    false,
    false,
    false,
  ]);
  assert.deepEqual(getActiveCaptionFlags(8.0, burgerLabels), [
    true,
    true,
    true,
    true,
    true,
    true,
    true,
  ]);
});

test('noodle reveal rect helper still computes clean monotonic bounds', () => {
  const start = computeNoodleRevealRect(0, 66, 166);
  assert.equal(start.height, 0);
  assert.equal(start.y, 232);

  const end = computeNoodleRevealRect(1, 66, 166);
  assert.equal(end.height, 166);
  assert.equal(end.y, 66);
});

test('Cafe ETC verified data is 100% pure veg and all real assets resolve under /assets/real/', () => {
  assert.equal(CAFE_INFO.dietary, '100% Pure Veg');
  assert.equal(CAFE_INFO.rating, 4.2);
  assert.equal(CAFE_INFO.reviewCount, 294);
  assert.equal(BURGER_STEPS.length, 7);
  assert.equal(NOODLE_STEPS.length, 5);

  const allItems = Object.values(MENU_BOARD).flat();
  assert.ok(allItems.length >= 16);
  for (const item of allItems) {
    assert.ok(
      !/\begg\b|\bchicken\b|\bmutton\b|\bfish\b/i.test(item.name),
      `Non-veg item found: ${item.name}`
    );
    assert.ok(item.price > 0);
  }
  for (const assetPath of Object.values(REAL_ASSETS)) {
    assert.ok(
      assetPath.startsWith('/assets/real/') && /\.(png|jpg)$/.test(assetPath),
      `Unexpected asset path: ${assetPath}`
    );
  }
});

test('floating cup collision check detects overlap within safety buffer and passes in open space', () => {
  const cup = { left: 1260, top: 130, right: 1350, bottom: 220 };
  const farLeftHeading = { left: 80, top: 120, right: 620, bottom: 380 };
  const closeNavItem = { left: 1200, top: 20, right: 1380, bottom: 115 };
  const hiddenEl = { left: 1270, top: 140, right: 1270, bottom: 140 };

  assert.equal(isRectClearOfObstacles(cup, [farLeftHeading, hiddenEl], 24), true);
  assert.equal(isRectClearOfObstacles(cup, [farLeftHeading, closeNavItem], 24), false);
});

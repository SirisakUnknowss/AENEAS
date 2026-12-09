import { BiomeType, ClassId, ElementType, MonsterTemplate, PlayerState } from '../types/game';
import { BattleAnimationState, BattleVfxType, FloatingText } from '../components/BattleStage';
import { CLASSES } from '../data/worldData';
import {
  ARENA_BACKDROP_ART,
  HERO_BATTLE_SPRITE,
  HERO_SPRITE_SHEET,
  MONSTER_BATTLE_SPRITE,
  MONSTER_SPRITE_SHEET,
} from '../data/artAssets';

const IMAGE_CACHE = new Map<string, HTMLImageElement>();

function getLoadedImage(src?: string): HTMLImageElement | null {
  if (!src) return null;
  let img = IMAGE_CACHE.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    IMAGE_CACHE.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function drawPaintedBackdrop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  camera: ArenaCameraMode
) {
  const zoom = camera === 'behind' ? 1.14 : camera === 'tilt' ? 1.06 : 1.02;
  const shiftY = camera === 'behind' ? -h * 0.04 : camera === 'tilt' ? h * 0.015 : 0;
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const canvasAspect = w / h;
  let drawW = w * zoom;
  let drawH = h * zoom;
  if (canvasAspect > imgAspect) {
    drawH = drawW / imgAspect;
  } else {
    drawW = drawH * imgAspect;
  }
  const dx = (w - drawW) / 2;
  const dy = (h - drawH) / 2 + shiftY;
  ctx.drawImage(img, dx, dy, drawW, drawH);

  // Subtle bottom & top cinematic edge vignette so floating HUD pills stay ultra-readable
  const vig = ctx.createLinearGradient(0, 0, 0, h);
  vig.addColorStop(0, 'rgba(8, 14, 18, 0.28)');
  vig.addColorStop(0.18, 'rgba(8, 14, 18, 0)');
  vig.addColorStop(0.78, 'rgba(8, 14, 18, 0)');
  vig.addColorStop(1, 'rgba(8, 14, 18, 0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

interface UnitMotionPose {
  x: number;
  y: number;
  jumpY: number;
  scaleX: number;
  scaleY: number;
  skewX: number;
  rotation: number;
  hitFlash: number;
  shadowScale: number;
  frameIndex: 0 | 1 | 2 | 3; // 0=IDLE, 1=WINDUP, 2=ATTACK_SWING, 3=HIT
  afterimages: Array<{ x: number; y: number; jumpY: number; alpha: number }>;
  dustRings: Array<{ x: number; y: number; progress: number }>;
}

function computeUnitMotion(opts: {
  base: Vec2;
  target: Vec2;
  isEnemy: boolean;
  isActiveAttacker: boolean;
  isRangedAttack: boolean;
  unitAnim: 'idle' | 'lunge' | 'hit' | 'heal' | 'defeated';
  isVictory?: boolean;
  actionProgress: number;
  defeatProgress: number;
  time: number;
}): UnitMotionPose {
  const {
    base,
    target,
    isEnemy,
    isActiveAttacker,
    isRangedAttack,
    unitAnim,
    isVictory,
    actionProgress: t,
    defeatProgress,
    time,
  } = opts;
  const dir = isEnemy ? -1 : 1; // +1 = faces right, -1 = faces left
  const phaseOff = isEnemy ? 1.35 : 0;

  let x = base.x;
  let y = base.y;
  let jumpY = 0;
  let scaleX = 1;
  let scaleY = 1;
  let skewX = 0;
  let rotation = 0;
  let hitFlash = 0;
  let frameIndex: 0 | 1 | 2 | 3 = 0;
  const afterimages: UnitMotionPose['afterimages'] = [];
  const dustRings: UnitMotionPose['dustRings'] = [];

  if (unitAnim === 'defeated') {
    frameIndex = 3;
    const dp = Math.min(1, defeatProgress);
    x += -dir * easeOutCubic(dp) * 26;
    rotation = -dir * dp * 0.48;
    scaleY = 1 - dp * 0.32;
    scaleX = 1 + dp * 0.14;
    hitFlash = dp < 0.25 ? 1 - dp * 4 : 0;
  } else if (isActiveAttacker && unitAnim === 'lunge') {
    if (!isRangedAttack) {
      // MELEE: Anticipation (WINDUP) -> Leap/Dash -> Full Weapon Swing (ATTACK) -> Hop-back (IDLE)
      const stopX = lerp(base.x, target.x, 0.72);
      const stopY = lerp(base.y, target.y, 0.72);

      if (t < 0.15) {
        frameIndex = 1; // WINDUP: raising weapon
        const p = t / 0.15;
        scaleY = lerp(1, 0.86, p);
        scaleX = lerp(1, 1.12, p);
        rotation = -dir * 0.06 * p;
        dustRings.push({ x: base.x, y: base.y + 4, progress: p });
      } else if (t < 0.42) {
        frameIndex = t < 0.32 ? 1 : 2; // WINDUP mid-air -> snap to ATTACK swing right before impact!
        const p = (t - 0.15) / 0.27;
        const ep = easeOutCubic(p);
        x = lerp(base.x, stopX, ep);
        y = lerp(base.y, stopY, ep);
        jumpY = Math.sin(p * Math.PI) * 52;
        scaleY = 1.08;
        scaleX = 0.94;
        rotation = dir * 0.1;
        for (let i = 1; i <= 3; i++) {
          const tp = Math.max(0, p - i * 0.11);
          const tep = easeOutCubic(tp);
          afterimages.push({
            x: lerp(base.x, stopX, tep),
            y: lerp(base.y, stopY, tep),
            jumpY: Math.sin(tp * Math.PI) * 52,
            alpha: 0.32 - i * 0.08,
          });
        }
      } else if (t < 0.68) {
        frameIndex = 2; // ATTACK: full weapon swing follow-through!
        const p = (t - 0.42) / 0.26;
        x = stopX + dir * Math.sin(p * Math.PI) * 8;
        y = stopY;
        jumpY = 0;
        scaleY = lerp(0.9, 1.0, p);
        scaleX = lerp(1.12, 1.0, p);
        rotation = dir * (0.08 * (1 - p));
        dustRings.push({ x: stopX, y: stopY + 4, progress: p });
      } else if (t < 0.92) {
        frameIndex = 0; // Return hop in IDLE stance
        const p = (t - 0.68) / 0.24;
        const ep = easeOutCubic(p);
        x = lerp(stopX, base.x, ep);
        y = lerp(stopY, base.y, ep);
        jumpY = Math.sin(p * Math.PI) * 32;
        scaleY = 1.05;
        scaleX = 0.96;
      } else {
        frameIndex = 0;
        const p = (t - 0.92) / 0.08;
        scaleY = lerp(0.92, 1.0, p);
        scaleX = lerp(1.08, 1.0, p);
        dustRings.push({ x: base.x, y: base.y + 4, progress: p });
      }
    } else {
      // RANGED / MAGIC CAST: WINDUP -> ATTACK release -> IDLE
      if (t < 0.28) {
        frameIndex = 1;
        const p = t / 0.28;
        scaleY = lerp(1, 0.88, p);
        scaleX = lerp(1, 1.1, p);
        dustRings.push({ x: base.x, y: base.y + 4, progress: p });
      } else if (t < 0.74) {
        frameIndex = 2;
        const p = (t - 0.28) / 0.46;
        jumpY = Math.sin(p * Math.PI) * 26;
        scaleY = 1.06;
        scaleX = 0.96;
      } else {
        frameIndex = 0;
        const p = (t - 0.74) / 0.26;
        scaleY = lerp(0.93, 1, p);
        scaleX = lerp(1.06, 1, p);
      }
    }
  } else if (isActiveAttacker && unitAnim === 'heal') {
    frameIndex = t > 0.14 && t < 0.76 ? 1 : 0; // Raise weapon skyward while buffing/healing
    if (t < 0.18) {
      const p = t / 0.18;
      scaleY = lerp(1, 0.88, p);
      scaleX = lerp(1, 1.1, p);
    } else if (t < 0.78) {
      const p = (t - 0.18) / 0.6;
      jumpY = Math.sin(p * Math.PI) * 28;
      scaleY = 1.06;
      scaleX = 0.96;
    } else {
      const p = (t - 0.78) / 0.22;
      scaleY = lerp(0.92, 1, p);
      scaleX = lerp(1.08, 1, p);
      dustRings.push({ x: base.x, y: base.y + 4, progress: p });
    }
  } else if (unitAnim === 'hit' && t > 0.32 && t < 0.94) {
    frameIndex = 3; // HIT recoil pose!
    const ht = (t - 0.32) / 0.62;
    const knock = Math.sin(ht * Math.PI) * 26;
    const vib = Math.sin(ht * Math.PI * 10) * 4 * (1 - ht);
    x += -dir * knock + vib;
    y += dir * knock * 0.16;
    jumpY = Math.sin(ht * Math.PI) * 14;
    rotation = -dir * Math.sin(ht * Math.PI) * 0.14;
    scaleX = 1 - Math.sin(ht * Math.PI) * 0.08;
    scaleY = 1 + Math.sin(ht * Math.PI) * 0.06;
    hitFlash = Math.max(0, 1 - ht * 1.45);
    if (ht < 0.35) {
      dustRings.push({ x: base.x, y: base.y + 4, progress: ht / 0.35 });
    }
  } else if (isVictory) {
    const cycle = (time * 2.2) % 1;
    frameIndex = cycle > 0.25 && cycle < 0.75 ? 1 : 0; // Raise weapon triumphantly on victory!
    jumpY = Math.abs(Math.sin(cycle * Math.PI)) * 18;
    scaleY = cycle < 0.15 ? 0.92 : 1.04;
    scaleX = cycle < 0.15 ? 1.08 : 0.97;
  } else {
    // LIVING IDLE: subtle stance breathing + weight shift
    frameIndex = 0;
    const breath = Math.sin(time * 3.6 + phaseOff);
    scaleY = 1 + breath * 0.025;
    scaleX = 1 - breath * 0.018;
    skewX = Math.sin(time * 2.0 + phaseOff) * 0.032;
    rotation = Math.sin(time * 2.0 + phaseOff) * 0.014;
  }

  const shadowScale = Math.max(0.45, 1 - jumpY / 110);
  return {
    x,
    y,
    jumpY,
    scaleX,
    scaleY,
    skewX,
    rotation,
    hitFlash,
    shadowScale,
    frameIndex,
    afterimages,
    dustRings,
  };
}

function drawDustRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress: number,
  s: number
) {
  if (progress <= 0 || progress >= 1) return;
  ctx.save();
  ctx.globalAlpha = (1 - progress) * 0.58;
  ctx.strokeStyle = 'rgba(245, 240, 220, 0.9)';
  ctx.lineWidth = (1 - progress) * 4 + 1;
  ctx.beginPath();
  ctx.ellipse(x, y, (18 + progress * 38) * s, (7 + progress * 14) * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    const px = x + Math.cos(a) * (16 + progress * 34) * s;
    const py = y + Math.sin(a) * (6 + progress * 12) * s - progress * 8;
    ctx.fillStyle = 'rgba(241, 245, 235, 0.85)';
    ctx.beginPath();
    ctx.arc(px, py, (4.5 - progress * 3) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSpriteImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  pose: UnitMotionPose,
  targetHeight: number,
  frameCount: 1 | 4 = 1
) {
  const frameW = img.naturalWidth / frameCount;
  const frameH = img.naturalHeight;
  const sx = frameCount === 4 ? pose.frameIndex * frameW : 0;
  const aspect = frameW / frameH;
  const dh = targetHeight;
  const dw = dh * aspect;

  // Draw afterimage motion trails behind leaps/dashes
  if (pose.afterimages.length > 0) {
    for (const ghost of pose.afterimages) {
      ctx.save();
      ctx.globalAlpha = ghost.alpha;
      ctx.translate(ghost.x, ghost.y + 6 - ghost.jumpY);
      ctx.rotate(pose.rotation * 0.7);
      ctx.scale(pose.scaleX, pose.scaleY);
      ctx.filter = 'brightness(1.35) saturate(0.6)';
      ctx.drawImage(img, sx, 0, frameW, frameH, -dw / 2, -dh, dw, dh);
      ctx.filter = 'none';
      ctx.restore();
    }
  }

  ctx.save();
  ctx.translate(pose.x, pose.y + 6 - pose.jumpY);
  // Apply bottom-anchored shear (feet stay planted while torso shifts weight!)
  ctx.transform(1, 0, pose.skewX, 1, 0, 0);
  ctx.rotate(pose.rotation);
  ctx.scale(pose.scaleX, pose.scaleY);
  if (pose.hitFlash > 0.05) {
    ctx.filter = `brightness(${1 + pose.hitFlash * 2.1}) saturate(${1 - pose.hitFlash * 0.75})`;
  }
  ctx.drawImage(img, sx, 0, frameW, frameH, -dw / 2, -dh, dw, dh);
  ctx.filter = 'none';
  ctx.restore();
}

export type ArenaCameraMode = 'diagonal' | 'tilt' | 'behind';

export interface ArenaRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number; // seconds
  biome: BiomeType;
  camera: ArenaCameraMode;
  player: PlayerState;
  monster: MonsterTemplate;
  monsterHp: number;
  monsterMaxHp: number;
  monsterShield: number;
  playerShield: number;
  playerStatus?: { poisonTurns: number; burnTurns: number; chillTurns: number };
  anim: BattleAnimationState;
  actionProgress: number; // 0..1 during active phase
  floats: Array<FloatingText & { bornAt: number }>;
  defeatProgress: number; // 0..1 when monster is defeated
  hoverMonster: boolean;
}

interface Vec2 {
  x: number;
  y: number;
}

interface BiomePalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  mountainFar: string;
  mountainNear: string;
  hill: string;
  arenaInner: string;
  arenaOuter: string;
  arenaRingLight: string;
  arenaRingDark: string;
  waterTop: string;
  waterBot: string;
  accent: string;
  particle: string;
  emblemColor: string;
  flowerColors: string[];
}

const BIOME_PALETTES: Record<BiomeType, BiomePalette> = {
  town: {
    skyTop: '#4c94d9',
    skyMid: '#8ec7f0',
    skyHorizon: '#e8f4d8',
    mountainFar: '#6d9ec4',
    mountainNear: '#5e9670',
    hill: '#68a653',
    arenaInner: '#9bd157',
    arenaOuter: '#61993c',
    arenaRingLight: '#d8d0be',
    arenaRingDark: '#8c8370',
    waterTop: '#4ca6d8',
    waterBot: '#1d567c',
    accent: '#fbbf24',
    particle: 'rgba(255, 245, 190, 0.85)',
    emblemColor: 'rgba(248, 255, 215, 0.24)',
    flowerColors: ['#f472b6', '#fde047', '#60a5fa', '#ffffff'],
  },
  plains: {
    skyTop: '#3f8ad4',
    skyMid: '#85c3ee',
    skyHorizon: '#e4f2d0',
    mountainFar: '#6a9ec5',
    mountainNear: '#589468',
    hill: '#67a54f',
    arenaInner: '#98d154',
    arenaOuter: '#5b9639',
    arenaRingLight: '#d9d1bf',
    arenaRingDark: '#8a826f',
    waterTop: '#4da8db',
    waterBot: '#1d5578',
    accent: '#fde047',
    particle: 'rgba(255, 248, 196, 0.85)',
    emblemColor: 'rgba(245, 255, 210, 0.25)',
    flowerColors: ['#f472b6', '#facc15', '#93c5fd', '#ffffff'],
  },
  forest: {
    skyTop: '#1d4d4f',
    skyMid: '#377a6e',
    skyHorizon: '#a7d6a0',
    mountainFar: '#275952',
    mountainNear: '#214d3d',
    hill: '#2d6a42',
    arenaInner: '#5ca350',
    arenaOuter: '#2d5c32',
    arenaRingLight: '#9ca894',
    arenaRingDark: '#4f5d4a',
    waterTop: '#318e8c',
    waterBot: '#133e45',
    accent: '#6ee7b7',
    particle: 'rgba(167, 243, 208, 0.85)',
    emblemColor: 'rgba(209, 250, 229, 0.20)',
    flowerColors: ['#34d399', '#a78bfa', '#fde047', '#f9a8d4'],
  },
  tundra: {
    skyTop: '#1d3560',
    skyMid: '#4c7cb0',
    skyHorizon: '#d7eeff',
    mountainFar: '#6b8eb8',
    mountainNear: '#85acd4',
    hill: '#b9d8ef',
    arenaInner: '#e4f3ff',
    arenaOuter: '#9cc2de',
    arenaRingLight: '#c8e4f8',
    arenaRingDark: '#5b7fa3',
    waterTop: '#5aa6d6',
    waterBot: '#1f456e',
    accent: '#7dd3fc',
    particle: 'rgba(255, 255, 255, 0.92)',
    emblemColor: 'rgba(56, 130, 196, 0.22)',
    flowerColors: ['#bae6fd', '#e0f2fe', '#a5b4fc', '#ffffff'],
  },
  coast: {
    skyTop: '#2477c4',
    skyMid: '#68b9eb',
    skyHorizon: '#fff1cc',
    mountainFar: '#4c94b8',
    mountainNear: '#3b88a8',
    hill: '#d9bf82',
    arenaInner: '#f2d99b',
    arenaOuter: '#c29e5e',
    arenaRingLight: '#d8d2c5',
    arenaRingDark: '#7c7b74',
    waterTop: '#22b8cf',
    waterBot: '#0f5c78',
    accent: '#38bdf8',
    particle: 'rgba(224, 247, 255, 0.82)',
    emblemColor: 'rgba(255, 255, 255, 0.28)',
    flowerColors: ['#fb7185', '#fef08a', '#ffffff', '#67e8f9'],
  },
  desert: {
    skyTop: '#b4532a',
    skyMid: '#e69447',
    skyHorizon: '#fde3a7',
    mountainFar: '#b86d42',
    mountainNear: '#a35d34',
    hill: '#d4944c',
    arenaInner: '#ecc178',
    arenaOuter: '#b87f3c',
    arenaRingLight: '#e3c796',
    arenaRingDark: '#87633b',
    waterTop: '#d99a4e',
    waterBot: '#8f5924',
    accent: '#fbbf24',
    particle: 'rgba(254, 240, 190, 0.78)',
    emblemColor: 'rgba(138, 79, 25, 0.22)',
    flowerColors: ['#fbbf24', '#fb923c', '#f87171', '#fef08a'],
  },
  volcano: {
    skyTop: '#1c0f18',
    skyMid: '#4f1b24',
    skyHorizon: '#c24124',
    mountainFar: '#33151d',
    mountainNear: '#261017',
    hill: '#3b1e22',
    arenaInner: '#4c383a',
    arenaOuter: '#251a1d',
    arenaRingLight: '#735959',
    arenaRingDark: '#2a1c1e',
    waterTop: '#f97316',
    waterBot: '#991b1b',
    accent: '#fb923c',
    particle: 'rgba(255, 160, 72, 0.92)',
    emblemColor: 'rgba(251, 146, 60, 0.25)',
    flowerColors: ['#f97316', '#ef4444', '#facc15', '#fb923c'],
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function isRangedVfx(vfx?: BattleVfxType): boolean {
  return vfx === 'arcane' || vfx === 'arrow';
}

function isRangedClass(classId: ClassId): boolean {
  return (
    classId === 'arcanist' ||
    classId === 'pathfinder' ||
    classId === 'pyromancer' ||
    classId === 'tidecaller' ||
    classId === 'druid' ||
    classId === 'chronomancer' ||
    classId === 'alchemist'
  );
}

export function getArenaLayout(width: number, height: number, camera: ArenaCameraMode) {
  const isNarrow = width < 520;
  const baseScale = isNarrow
    ? Math.min(width / 470, height / 310)
    : Math.min(width, height) / 470;

  if (camera === 'tilt') {
    return {
      cx: width * 0.5,
      cy: height * 0.58,
      rx: width * 0.43,
      ry: height * 0.25,
      horizonY: height * 0.29,
      heroPos: { x: width * (isNarrow ? 0.31 : 0.38), y: height * (isNarrow ? 0.78 : 0.65) },
      monsterPos: { x: width * (isNarrow ? 0.69 : 0.63), y: height * (isNarrow ? 0.61 : 0.47) },
      heroScale: baseScale * 0.98,
      monsterScale: baseScale * 0.95,
    };
  }
  if (camera === 'behind') {
    return {
      cx: width * 0.5,
      cy: height * 0.6,
      rx: width * 0.48,
      ry: height * 0.24,
      horizonY: height * 0.32,
      heroPos: { x: width * (isNarrow ? 0.29 : 0.33), y: height * (isNarrow ? 0.83 : 0.72) },
      monsterPos: { x: width * (isNarrow ? 0.68 : 0.62), y: height * (isNarrow ? 0.58 : 0.45) },
      heroScale: baseScale * 1.12,
      monsterScale: baseScale * 0.92,
    };
  }
  // 'diagonal' — Iconic Eggpact formation (hero lower-left, enemy upper-right)
  return {
    cx: width * 0.5,
    cy: height * 0.58,
    rx: width * 0.44,
    ry: height * 0.26,
    horizonY: height * 0.27,
    heroPos: { x: width * (isNarrow ? 0.27 : 0.29), y: height * (isNarrow ? 0.79 : 0.65) },
    monsterPos: { x: width * (isNarrow ? 0.74 : 0.72), y: height * (isNarrow ? 0.6 : 0.47) },
    heroScale: baseScale,
    monsterScale: baseScale,
  };
}

export function getMonsterHitbox(width: number, height: number, camera: ArenaCameraMode) {
  const layout = getArenaLayout(width, height, camera);
  const r = 68 * layout.monsterScale;
  return {
    x: layout.monsterPos.x,
    y: layout.monsterPos.y - 38 * layout.monsterScale,
    radius: r,
  };
}

export function renderBattleArena(p: ArenaRenderParams): void {
  const { ctx, width, height, time, biome, camera, player, monster, anim, actionProgress } = p;
  const pal = BIOME_PALETTES[biome];
  const layout = getArenaLayout(width, height, camera);

  // Screen shake transform
  let shakeX = 0;
  let shakeY = 0;
  if (anim.shake && actionProgress > 0.15 && actionProgress < 0.75) {
    const mag = anim.shake === 'heavy' ? 8 : 4;
    const decay = 1 - (actionProgress - 0.15) / 0.6;
    shakeX = Math.sin(time * 75) * mag * decay;
    shakeY = Math.cos(time * 92) * mag * 0.7 * decay;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // 1-2. Illustrated 2.5D Arena Backdrop (or procedural biome fallback)
  const backdropImg = getLoadedImage(ARENA_BACKDROP_ART[biome]);
  if (backdropImg) {
    drawPaintedBackdrop(ctx, backdropImg, width, height, camera);
  } else {
    drawSkyAndBackdrop(ctx, width, height, layout.horizonY, biome, pal, time);
    drawArenaFloor(ctx, width, height, layout, biome, pal, time);
  }

  // 3. Compute dynamic battler motion poses (idle, jump, dash, cast, hit, victory, defeat)
  const heroBase = { ...layout.heroPos };
  const monsterBase = { ...layout.monsterPos };
  const playerIsRanged = anim.vfx ? isRangedVfx(anim.vfx.type) : isRangedClass(player.classId);

  const heroPose = computeUnitMotion({
    base: heroBase,
    target: monsterBase,
    isEnemy: false,
    isActiveAttacker: anim.phase === 'player_act',
    isRangedAttack: playerIsRanged,
    unitAnim: anim.playerAnim,
    isVictory: p.monsterHp <= 0 && anim.phase === 'idle',
    actionProgress,
    defeatProgress: 0,
    time,
  });

  const monsterPose = computeUnitMotion({
    base: monsterBase,
    target: heroBase,
    isEnemy: true,
    isActiveAttacker: anim.phase === 'monster_act',
    isRangedAttack: false,
    unitAnim: p.monsterHp <= 0 ? 'defeated' : anim.monsterAnim,
    actionProgress,
    defeatProgress: p.defeatProgress,
    time,
  });

  const heroDrawPos: Vec2 = { x: heroPose.x, y: heroPose.y };
  const monsterDrawPos: Vec2 = { x: monsterPose.x, y: monsterPose.y };

  // 4. Floor Turn / Target Rings (drawn under units)
  const isPlayerTurnIdle = anim.phase === 'idle' && p.monsterHp > 0 && player.hp > 0;
  drawFloorRing(
    ctx,
    heroBase.x,
    heroBase.y + 4,
    46 * layout.heroScale,
    18 * layout.heroScale,
    isPlayerTurnIdle || anim.phase === 'player_act' ? '#fef3c7' : 'rgba(255,255,255,0.28)',
    isPlayerTurnIdle ? 0.85 : 0.45,
    time
  );

  if (p.monsterHp > 0) {
    const bossBoost = monster.isWorldBoss ? 1.4 : monster.isBoss ? 1.2 : 1;
    drawFloorRing(
      ctx,
      monsterBase.x,
      monsterBase.y + 4,
      50 * layout.monsterScale * bossBoost,
      20 * layout.monsterScale * bossBoost,
      p.hoverMonster ? '#fbbf24' : anim.phase === 'monster_act' ? '#f87171' : '#fcd34d',
      p.hoverMonster ? 0.95 : isPlayerTurnIdle ? 0.65 : 0.35,
      time + 1.2
    );
  }

  // 5. Party Companions (if player has party members, render up to 2 behind/beside hero)
  const companions = (player.partyMembers ?? []).slice(0, 2);
  const compOffsets: Vec2[] =
    camera === 'diagonal'
      ? [
          { x: -78 * layout.heroScale, y: -36 * layout.heroScale },
          { x: -46 * layout.heroScale, y: 42 * layout.heroScale },
        ]
      : [
          { x: -95 * layout.heroScale, y: 12 * layout.heroScale },
          { x: 88 * layout.heroScale, y: 20 * layout.heroScale },
        ];

  // Depth sort draw order (upper Y drawn first)
  interface DrawItem {
    y: number;
    draw: () => void;
  }
  const drawables: DrawItem[] = [];

  companions.forEach((ally, idx) => {
    const pos = {
      x: heroBase.x + compOffsets[idx].x,
      y: heroBase.y + compOffsets[idx].y,
    };
    drawables.push({
      y: pos.y,
      draw: () => {
        const allySheet = getLoadedImage(HERO_SPRITE_SHEET[ally.classId]);
        const allyPose = computeUnitMotion({
          base: pos,
          target: monsterBase,
          isEnemy: false,
          isActiveAttacker: false,
          isRangedAttack: isRangedClass(ally.classId),
          unitAnim: 'idle',
          isVictory: p.monsterHp <= 0 && anim.phase === 'idle',
          actionProgress: 0,
          defeatProgress: 0,
          time: time + idx * 1.3,
        });
        drawContactShadow(
          ctx,
          allyPose.x,
          allyPose.y + 4,
          (allySheet ? 38 : 28) * layout.heroScale * allyPose.shadowScale,
          (allySheet ? 13 : 11) * layout.heroScale * allyPose.shadowScale
        );
        if (allySheet) {
          drawSpriteImage(ctx, allySheet, allyPose, 152 * layout.heroScale, 4);
        } else {
          drawHeroSprite(
            ctx,
            pos.x,
            pos.y,
            layout.heroScale * 0.78,
            ally.classId,
            time + idx * 1.3,
            0,
            0,
            0,
            false
          );
        }
      },
    });
  });

  // Monster drawable
  drawables.push({
    y: monsterDrawPos.y,
    draw: () => {
      const bossMult = monster.isWorldBoss ? 1.38 : monster.isBoss ? 1.18 : 1.0;
      const scale = layout.monsterScale * bossMult;
      const aliveAlpha =
        anim.monsterAnim === 'defeated' || p.monsterHp <= 0
          ? Math.max(0, 1 - p.defeatProgress * 1.15)
          : 1;

      const monsterSheet = getLoadedImage(MONSTER_SPRITE_SHEET[monster.id]);
      const monsterImg = monsterSheet ?? getLoadedImage(MONSTER_BATTLE_SPRITE[monster.id]);
      const monsterFrames: 1 | 4 = monsterSheet ? 4 : 1;
      const spriteH = (monsterSheet ? 186 : 158) * scale;

      if (aliveAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = aliveAlpha;
        // Takeoff / landing dust rings
        for (const dr of monsterPose.dustRings) {
          drawDustRing(ctx, dr.x, dr.y, dr.progress, scale);
        }
        drawContactShadow(
          ctx,
          monsterDrawPos.x,
          monsterDrawPos.y + 6,
          (monsterImg ? 56 : 44) * scale * monsterPose.shadowScale,
          (monsterImg ? 18 : 16) * scale * monsterPose.shadowScale
        );
        if (monster.isBoss || monster.isWorldBoss) {
          drawAuraFlames(
            ctx,
            monsterDrawPos.x,
            monsterDrawPos.y,
            48 * scale,
            monster.isWorldBoss ? '#fb923c' : '#c084fc',
            time
          );
        }
        if (monsterImg) {
          drawSpriteImage(ctx, monsterImg, monsterPose, spriteH, monsterFrames);
        } else {
          drawMonsterSprite(
            ctx,
            monsterDrawPos.x,
            monsterDrawPos.y - monsterPose.jumpY,
            scale,
            monster.id,
            time,
            monsterPose.hitFlash,
            monsterPose.frameIndex
          );
        }
        ctx.restore();
      }

      // Dissolution sparkles on defeat (just like Eggpact!)
      if (anim.monsterAnim === 'defeated' || p.monsterHp <= 0) {
        drawDefeatSparkles(ctx, monsterBase.x, monsterBase.y - 36 * scale, scale, p.defeatProgress, time);
      }

      // Monster overhead HP bar
      if (aliveAlpha > 0.15) {
        drawUnitOverheadHud(ctx, {
          x: monsterDrawPos.x,
          y: monsterDrawPos.y - monsterPose.jumpY - (monsterImg ? 156 : 98) * scale,
          level: monster.level,
          name: monster.name,
          hp: p.monsterHp,
          maxHp: p.monsterMaxHp,
          shield: p.monsterShield,
          isEnemy: true,
          isBoss: Boolean(monster.isBoss || monster.isWorldBoss),
          showArrow: isPlayerTurnIdle || p.hoverMonster,
          arrowColor: p.hoverMonster ? '#fbbf24' : '#ffffff',
          time,
        });
      }
    },
  });

  // Hero drawable
  drawables.push({
    y: heroDrawPos.y,
    draw: () => {
      const scale = layout.heroScale;
      const heroSheet = getLoadedImage(HERO_SPRITE_SHEET[player.classId]);
      const heroImg = heroSheet ?? getLoadedImage(HERO_BATTLE_SPRITE[player.classId]);
      const heroFrames: 1 | 4 = heroSheet ? 4 : 1;
      // Takeoff / impact / landing dust rings
      for (const dr of heroPose.dustRings) {
        drawDustRing(ctx, dr.x, dr.y, dr.progress, scale);
      }
      drawContactShadow(
        ctx,
        heroDrawPos.x,
        heroDrawPos.y + 6,
        (heroImg ? 50 : 38) * scale * heroPose.shadowScale,
        (heroImg ? 16 : 14) * scale * heroPose.shadowScale
      );

      // Buff / Shield aura flames
      if (p.playerShield > 0) {
        drawAuraFlames(ctx, heroDrawPos.x, heroDrawPos.y - heroPose.jumpY * 0.4, 44 * scale, '#38bdf8', time);
      } else {
        drawAuraFlames(ctx, heroDrawPos.x, heroDrawPos.y - heroPose.jumpY * 0.4, 36 * scale, '#fbbf24', time, 0.45);
      }

      if (heroImg) {
        drawSpriteImage(ctx, heroImg, heroPose, (heroSheet ? 196 : 164) * scale, heroFrames);
        // Subtle shimmering hexagonal energy aegis around full-body hero sprite
        if (p.playerShield > 0) {
          drawHexShieldAura(
            ctx,
            heroDrawPos.x,
            heroDrawPos.y - heroPose.jumpY - 84 * scale,
            64 * scale,
            time
          );
        }
      } else {
        drawHeroSprite(
          ctx,
          heroDrawPos.x,
          heroDrawPos.y - heroPose.jumpY,
          scale,
          player.classId,
          time,
          heroPose.hitFlash,
          p.playerShield,
          heroPose.frameIndex,
          true
        );
      }

      // Hero overhead HP / MP bar
      drawUnitOverheadHud(ctx, {
        x: heroDrawPos.x,
        y: heroDrawPos.y - heroPose.jumpY - (heroImg ? 166 : 96) * scale,
        level: player.level,
        name: player.name,
        hp: player.hp,
        maxHp: player.maxHp,
        mp: player.mp,
        maxMp: player.maxMp,
        shield: p.playerShield,
        isEnemy: false,
        showArrow: isPlayerTurnIdle,
        arrowColor: '#fb923c',
        status: p.playerStatus,
        time,
      });
    },
  });

  drawables.sort((a, b) => a.y - b.y);
  drawables.forEach((d) => d.draw());

  // 6. Combat Projectiles & Impact VFX (element-matched to caster!)
  if (anim.vfx && anim.phase !== 'idle') {
    const isPlayerCaster = anim.phase === 'player_act';
    const fromPos = isPlayerCaster ? heroBase : monsterBase;
    const toPos = anim.vfx.target === 'monster' ? monsterBase : heroBase;
    const casterElement: ElementType = isPlayerCaster
      ? CLASSES[player.classId].element
      : monster.element;
    drawCombatVfx(
      ctx,
      anim.vfx.type,
      casterElement,
      fromPos,
      toPos,
      actionProgress,
      layout.heroScale,
      time
    );
  }

  // 7. Ambient Biome Motes
  drawAmbientMotes(ctx, width, height, pal.particle, biome, time);

  // 8. Bold Outlined Floating Damage / Heal Numbers (synced to impact!)
  const now = performance.now();
  const rangedImpactDelayMs =
    anim.vfx && (anim.vfx.type === 'arcane' || anim.vfx.type === 'arrow') ? 210 : 90;
  p.floats.forEach((f) => {
    const delay = f.tone === 'damage' || f.tone === 'crit' ? rangedImpactDelayMs : 0;
    const age = (now - f.bornAt - delay) / 920;
    if (age < 0 || age > 1) return;
    const base = f.target === 'monster' ? monsterBase : heroBase;
    const scale = f.target === 'monster' ? layout.monsterScale : layout.heroScale;
    const popScale = age < 0.16 ? lerp(0.5, 1.25, age / 0.16) : age < 0.3 ? lerp(1.25, 1.0, (age - 0.16) / 0.14) : 1.0;
    const rise = easeOutCubic(age) * 54;
    const alpha = age > 0.7 ? 1 - (age - 0.7) / 0.3 : 1;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(base.x, base.y - 82 * scale - rise);
    ctx.scale(popScale, popScale);
    ctx.font =
      f.tone === 'crit'
        ? 'italic 700 34px "Philosopher", "Plus Jakarta Sans", sans-serif'
        : '700 26px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeText(f.text, 0, 0);
    ctx.fillStyle =
      f.tone === 'crit'
        ? '#fde047'
        : f.tone === 'heal'
        ? '#4ade80'
        : f.tone === 'shield'
        ? '#7dd3fc'
        : '#ffffff';
    ctx.fillText(f.text, 0, 0);
    ctx.restore();
  });

  ctx.restore();
}

function drawSkyAndBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizonY: number,
  biome: BiomeType,
  pal: BiomePalette,
  time: number
) {
  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
  skyGrad.addColorStop(0, pal.skyTop);
  skyGrad.addColorStop(0.6, pal.skyMid);
  skyGrad.addColorStop(1, pal.skyHorizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft clouds or volcanic smoke / aurora
  if (biome === 'tundra') {
    ctx.save();
    const aur = ctx.createLinearGradient(0, 15, w, horizonY * 0.8);
    aur.addColorStop(0, 'rgba(56, 189, 248, 0)');
    aur.addColorStop(0.35, 'rgba(110, 231, 183, 0.25)');
    aur.addColorStop(0.65, 'rgba(167, 139, 250, 0.22)');
    aur.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aur;
    ctx.beginPath();
    ctx.moveTo(0, horizonY * 0.55);
    for (let x = 0; x <= w; x += 40) {
      ctx.lineTo(x, horizonY * 0.3 + Math.sin(x * 0.012 + time * 0.6) * 18);
    }
    ctx.lineTo(w, horizonY * 0.7);
    ctx.lineTo(0, horizonY * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = biome === 'volcano' ? 'rgba(90, 35, 35, 0.35)' : 'rgba(255, 255, 255, 0.42)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 230 + time * (6 + i * 1.5)) % (w + 180)) - 90;
      const cy = 32 + (i % 3) * 24;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 56 + (i % 2) * 22, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 28, cy - 8, 36, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Far mountain range
  ctx.fillStyle = pal.mountainFar;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 18);
  const farPeaks = [0.08, 0.22, 0.38, 0.55, 0.72, 0.88, 1.0];
  const farHeights = [0.55, 0.78, 0.48, 0.82, 0.58, 0.84, 0.52];
  farPeaks.forEach((px, i) => {
    ctx.lineTo(w * px, horizonY - 46 * farHeights[i]);
  });
  ctx.lineTo(w, horizonY + 30);
  ctx.lineTo(0, horizonY + 30);
  ctx.closePath();
  ctx.fill();

  // Mid rolling hills
  ctx.fillStyle = pal.hill;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 12);
  ctx.quadraticCurveTo(w * 0.25, horizonY - 26, w * 0.52, horizonY + 4);
  ctx.quadraticCurveTo(w * 0.78, horizonY - 24, w, horizonY + 8);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Biome-specific scenic landmarks along horizon (cottages/windmill, trees, pyramids, caldera)
  drawBiomeLandmarks(ctx, w, horizonY, biome, time);
}

function drawBiomeLandmarks(
  ctx: CanvasRenderingContext2D,
  w: number,
  horizonY: number,
  biome: BiomeType,
  time: number
) {
  ctx.save();
  if (biome === 'plains' || biome === 'town') {
    // Storybook cottages on the left (Eggpact-inspired!)
    drawCottage(ctx, w * 0.09, horizonY + 6, 0.95);
    drawCottage(ctx, w * 0.2, horizonY + 12, 0.75);
    // Rustic windmill near center-left
    drawWindmill(ctx, w * 0.41, horizonY + 6, time);
    // Large gnarled meadow tree on the right
    drawBigTree(ctx, w * 0.89, horizonY + 14, '#2f6d31', '#4d963f');
  } else if (biome === 'forest') {
    [0.08, 0.2, 0.33, 0.72, 0.86, 0.95].forEach((px, i) => {
      drawBigTree(ctx, w * px, horizonY + 12 + (i % 2) * 8, '#173d2b', '#2e7045');
    });
  } else if (biome === 'tundra') {
    [0.1, 0.22, 0.78, 0.9].forEach((px, i) => {
      drawSnowPine(ctx, w * px, horizonY + 12 + (i % 2) * 6, 0.9 + (i % 2) * 0.25);
    });
  } else if (biome === 'desert') {
    // Distant pyramids
    ctx.fillStyle = '#c48646';
    ctx.beginPath();
    ctx.moveTo(w * 0.12, horizonY + 8);
    ctx.lineTo(w * 0.22, horizonY - 52);
    ctx.lineTo(w * 0.32, horizonY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a66b32';
    ctx.beginPath();
    ctx.moveTo(w * 0.22, horizonY - 52);
    ctx.lineTo(w * 0.32, horizonY + 8);
    ctx.lineTo(w * 0.25, horizonY + 8);
    ctx.closePath();
    ctx.fill();
    // Ruined pillars right
    ctx.fillStyle = '#d4a66a';
    [0.78, 0.84, 0.9].forEach((px, i) => {
      ctx.fillRect(w * px, horizonY - 30 + i * 6, 12, 38 - i * 6);
    });
  } else if (biome === 'volcano') {
    // Glowing lava veins on jagged volcanic peaks
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.22, horizonY - 34);
    ctx.lineTo(w * 0.24, horizonY - 12);
    ctx.lineTo(w * 0.21, horizonY + 10);
    ctx.moveTo(w * 0.74, horizonY - 36);
    ctx.lineTo(w * 0.77, horizonY - 8);
    ctx.lineTo(w * 0.75, horizonY + 12);
    ctx.stroke();
  } else if (biome === 'coast') {
    // Shimmering sea band at horizon
    ctx.fillStyle = '#2596be';
    ctx.fillRect(0, horizonY - 12, w, 26);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const sx = ((i * 170 + time * 14) % w);
      ctx.beginPath();
      ctx.moveTo(sx, horizonY - 2 + (i % 2) * 8);
      ctx.lineTo(sx + 28, horizonY - 2 + (i % 2) * 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCottage(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Dome/cottage walls
  ctx.fillStyle = '#efe5cf';
  ctx.beginPath();
  ctx.arc(0, 0, 28, Math.PI, 0);
  ctx.lineTo(28, 14);
  ctx.lineTo(-28, 14);
  ctx.closePath();
  ctx.fill();
  // Thatched roof
  ctx.fillStyle = '#9c6638';
  ctx.beginPath();
  ctx.moveTo(-34, -4);
  ctx.quadraticCurveTo(0, -44, 34, -4);
  ctx.closePath();
  ctx.fill();
  // Door & warm window
  ctx.fillStyle = '#5c7c89';
  ctx.beginPath();
  ctx.roundRect(-8, -2, 16, 16, [8, 8, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(0, -16, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWindmill(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e7dcc5';
  ctx.beginPath();
  ctx.moveTo(-14, 14);
  ctx.lineTo(-9, -36);
  ctx.lineTo(9, -36);
  ctx.lineTo(14, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.arc(0, -36, 10, Math.PI, 0);
  ctx.fill();
  // Rotating sails
  ctx.translate(0, -30);
  ctx.rotate(time * 0.55);
  ctx.strokeStyle = '#6b4226';
  ctx.fillStyle = 'rgba(245, 232, 200, 0.85)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.fillRect(2, -32, 9, 22);
  }
  ctx.restore();
}

function drawBigTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  darkLeaf: string,
  lightLeaf: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5c3c24';
  ctx.beginPath();
  ctx.moveTo(-14, 16);
  ctx.quadraticCurveTo(-8, -16, -12, -38);
  ctx.lineTo(12, -38);
  ctx.quadraticCurveTo(8, -16, 18, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = darkLeaf;
  ctx.beginPath();
  ctx.arc(-22, -46, 26, 0, Math.PI * 2);
  ctx.arc(20, -44, 24, 0, Math.PI * 2);
  ctx.arc(0, -62, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lightLeaf;
  ctx.beginPath();
  ctx.arc(-14, -52, 18, 0, Math.PI * 2);
  ctx.arc(10, -62, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSnowPine(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#47362b';
  ctx.fillRect(-4, 0, 8, 14);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#2d5c66';
    ctx.beginPath();
    ctx.moveTo(0, -52 + i * 14);
    ctx.lineTo(-22 + i * 3, -24 + i * 14);
    ctx.lineTo(22 - i * 3, -24 + i * 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(0, -52 + i * 14);
    ctx.lineTo(-10 + i * 1.5, -39 + i * 14);
    ctx.lineTo(10 - i * 1.5, -39 + i * 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawArenaFloor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layout: ReturnType<typeof getArenaLayout>,
  biome: BiomeType,
  pal: BiomePalette,
  time: number
) {
  const { cx, cy, rx, ry } = layout;

  // Outer meadow/terrain ground below horizon
  const outerGrad = ctx.createLinearGradient(0, layout.horizonY, 0, h);
  outerGrad.addColorStop(0, pal.hill);
  outerGrad.addColorStop(0.55, pal.arenaOuter);
  outerGrad.addColorStop(1, '#1e3222');
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, layout.horizonY + 8, w, h - layout.horizonY);

  // Foreground stream / lava river below the arena ring (Eggpact signature detail!)
  const streamTop = cy + ry * 1.02;
  if (streamTop < h) {
    const waterGrad = ctx.createLinearGradient(0, streamTop, 0, h);
    waterGrad.addColorStop(0, pal.waterTop);
    waterGrad.addColorStop(1, pal.waterBot);
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.moveTo(0, streamTop + 14);
    ctx.quadraticCurveTo(w * 0.5, streamTop - 16, w, streamTop + 14);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Animated water ripples / magma shimmer
    ctx.strokeStyle =
      biome === 'volcano' ? 'rgba(254, 240, 138, 0.5)' : 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const rxPos = ((i * 140 + time * 24) % (w + 80)) - 40;
      const ryPos = streamTop + 18 + (i % 3) * 14;
      ctx.beginPath();
      ctx.moveTo(rxPos, ryPos);
      ctx.quadraticCurveTo(rxPos + 18, ryPos - 3, rxPos + 36, ryPos);
      ctx.stroke();
    }

    // Stepping stones across the stream
    [0.34, 0.48, 0.62].forEach((px, i) => {
      ctx.fillStyle = pal.arenaRingDark;
      ctx.beginPath();
      ctx.ellipse(w * px, streamTop + 20 + (i % 2) * 10, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.arenaRingLight;
      ctx.beginPath();
      ctx.ellipse(w * px, streamTop + 17 + (i % 2) * 10, 23, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Elliptical cobblestone border ring around the arena
  const stoneCount = 34;
  for (let i = 0; i < stoneCount; i++) {
    const angle = (i / stoneCount) * Math.PI * 2;
    const sx = cx + Math.cos(angle) * (rx + 12);
    const sy = cy + Math.sin(angle) * (ry + 10);
    const depthScale = 0.72 + ((Math.sin(angle) + 1) / 2) * 0.48;
    const sw = 24 * depthScale;
    const sh = 12 * depthScale;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.cos(angle) * 0.22);
    ctx.fillStyle = pal.arenaRingDark;
    ctx.beginPath();
    ctx.roundRect(-sw / 2, -sh / 2 + 4, sw, sh, 5);
    ctx.fill();
    ctx.fillStyle = pal.arenaRingLight;
    ctx.beginPath();
    ctx.roundRect(-sw / 2, -sh / 2, sw, sh * 0.85, 5);
    ctx.fill();
    ctx.restore();
  }

  // Inner Arena Battlefield Clearing
  const floorGrad = ctx.createRadialGradient(cx, cy - ry * 0.1, rx * 0.1, cx, cy, rx * 1.05);
  floorGrad.addColorStop(0, pal.arenaInner);
  floorGrad.addColorStop(0.75, pal.arenaOuter);
  floorGrad.addColorStop(1, 'rgba(20, 35, 20, 0.55)');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle translucent AENEAS Arena Emblem Watermark in center (like Eggpact's egg crest!)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.strokeStyle = pal.emblemColor;
  ctx.fillStyle = pal.emblemColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 0.28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 0.22, 0, Math.PI * 2);
  ctx.stroke();
  // Crossed diamond/compass star inside watermark
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * rx * 0.25, Math.sin(a) * rx * 0.25);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -rx * 0.16);
  ctx.lineTo(rx * 0.1, 0);
  ctx.lineTo(0, rx * 0.16);
  ctx.lineTo(-rx * 0.1, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Tiny grass tufts / wildflowers / pebbles scattered around rim
  for (let i = 0; i < 24; i++) {
    const a = i * 2.39996;
    const rad = 0.72 + ((i * 19) % 100) / 380;
    const fx = cx + Math.cos(a) * rx * rad;
    const fy = cy + Math.sin(a) * ry * rad;
    ctx.fillStyle = pal.flowerColors[i % pal.flowerColors.length];
    ctx.beginPath();
    ctx.arc(fx, fy, i % 3 === 0 ? 2.6 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawContactShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number
) {
  const grad = ctx.createRadialGradient(x, y, rx * 0.1, x, y, rx);
  grad.addColorStop(0, 'rgba(10, 18, 12, 0.52)');
  grad.addColorStop(1, 'rgba(10, 18, 12, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFloorRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number,
  time: number
) {
  const pulse = 1 + Math.sin(time * 4.5) * 0.05;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(x, y, rx * pulse, ry * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawHexShieldAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number
) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pulse = 1 + Math.sin(time * 3.5) * 0.03;
  const rx = radius * 0.88 * pulse;
  const ry = radius * 1.12 * pulse;

  // Soft radial inner shimmer
  const grad = ctx.createRadialGradient(x, y, rx * 0.25, x, y, ry);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.02)');
  grad.addColorStop(0.72, 'rgba(56, 189, 248, 0.09)');
  grad.addColorStop(1, 'rgba(186, 230, 253, 0.32)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    const px = x + Math.cos(a) * rx;
    const py = y + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Crisp glowing hexagonal rim
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Rotating subtle highlight arc
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(x, y, rx * 0.96, ry * 0.96, 0, time * 1.6, time * 1.6 + Math.PI * 0.55);
  ctx.stroke();
  ctx.restore();
}

function drawAuraFlames(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  time: number,
  alphaMult = 0.65
) {
  // Soft additive-blended rising light wisps & sparkle motes (replaces flat teardrops!)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) {
    const phase = (time * 1.15 + i * 0.37) % 1;
    const fx = x + Math.sin(i * 2.1 + time * 2.2) * radius * 0.72;
    const fy = y - phase * radius * 1.5;
    const r = (1 - phase) * 4.2 + 1.2;
    const alpha = Math.sin(phase * Math.PI) * alphaMult;
    ctx.globalAlpha = Math.max(0, alpha);
    const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, r * 2.6);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fx, fy, r * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeroSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  classId: ClassId,
  time: number,
  hitFlash: number,
  shield: number,
  frameIndex: 0 | 1 | 2 | 3,
  isMainHero: boolean
) {
  const bob = Math.sin(time * 3.8) * 3.2;
  const isWindup = frameIndex === 1;
  const isAttack = frameIndex === 2;
  const isHit = frameIndex === 3;
  const weaponRot = isWindup ? -1.35 : isAttack ? 1.15 : -0.38;

  const paletteMap: Record<ClassId, { primary: string; trim: string; cloak: string; glow: string }> = {
    vanguard: { primary: '#d97706', trim: '#fef08a', cloak: '#991b1b', glow: '#fbbf24' },
    arcanist: { primary: '#4f46e5', trim: '#c4b5fd', cloak: '#1e1b4b', glow: '#818cf8' },
    pathfinder: { primary: '#15803d', trim: '#bbf7d0', cloak: '#14532d', glow: '#4ade80' },
    runesmith: { primary: '#b45309', trim: '#fde68a', cloak: '#57534e', glow: '#f59e0b' },
    pyromancer: { primary: '#dc2626', trim: '#fed7aa', cloak: '#7f1d1d', glow: '#fb923c' },
    tidecaller: { primary: '#0284c7', trim: '#bae6fd', cloak: '#0c4a6e', glow: '#38bdf8' },
    shadowblade: { primary: '#4c1d95', trim: '#e9d5ff', cloak: '#1f1635', glow: '#a855f7' },
    druid: { primary: '#166534', trim: '#d9f99d', cloak: '#365314', glow: '#84cc16' },
    monk: { primary: '#ea580c', trim: '#fef08a', cloak: '#9a3412', glow: '#facc15' },
    chronomancer: { primary: '#0f766e', trim: '#99f6e4', cloak: '#134e4a', glow: '#2dd4bf' },
    valkyrie: { primary: '#e11d48', trim: '#fef3c7', cloak: '#f8fafc', glow: '#fde047' },
    alchemist: { primary: '#059669', trim: '#a7f3d0', cloak: '#3f3f46', glow: '#34d399' },
  };
  const pal = paletteMap[classId] ?? paletteMap.vanguard;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  if (isHit) ctx.rotate(-0.18);
  else if (isAttack) ctx.rotate(0.14);
  else if (isWindup) ctx.rotate(-0.08);

  // Flowing Cape / Cloak behind hero
  ctx.fillStyle = pal.cloak;
  ctx.beginPath();
  ctx.moveTo(-14, -46);
  ctx.quadraticCurveTo(-30 - Math.sin(time * 4.5) * 5, -18, -24, 2);
  ctx.lineTo(14, 0);
  ctx.quadraticCurveTo(18, -22, 12, -46);
  ctx.closePath();
  ctx.fill();

  // Valkyrie wings / Chronomancer halo
  if (classId === 'valkyrie') {
    ctx.fillStyle = 'rgba(255, 251, 235, 0.92)';
    const flap = Math.sin(time * 5) * 6;
    ctx.beginPath();
    ctx.moveTo(-12, -40);
    ctx.quadraticCurveTo(-48, -68 + flap, -38, -26);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -40);
    ctx.quadraticCurveTo(46, -68 + flap, 36, -26);
    ctx.closePath();
    ctx.fill();
  } else if (classId === 'chronomancer') {
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -56, 20, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Boots / Legs
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-13, -12, 10, 14, 4);
  ctx.roundRect(3, -12, 10, 14, 4);
  ctx.fill();

  // Torso Armor / Tunic
  ctx.fillStyle = pal.primary;
  ctx.beginPath();
  ctx.roundRect(-17, -48, 34, 38, 10);
  ctx.fill();
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Shoulder pauldrons
  ctx.fillStyle = pal.trim;
  ctx.beginPath();
  ctx.arc(-17, -42, 7.5, 0, Math.PI * 2);
  ctx.arc(17, -42, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Head & Hair / Helmet
  ctx.fillStyle = '#fde2c4';
  ctx.beginPath();
  ctx.arc(0, -61, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.cloak;
  ctx.beginPath();
  ctx.arc(0, -64, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();

  // Class Headgear accent
  if (classId === 'druid') {
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -73);
    ctx.lineTo(-16, -86);
    ctx.moveTo(8, -73);
    ctx.lineTo(16, -86);
    ctx.stroke();
  } else if (classId === 'vanguard' || classId === 'valkyrie') {
    ctx.fillStyle = pal.trim;
    ctx.beginPath();
    ctx.moveTo(0, -86);
    ctx.lineTo(-6, -73);
    ctx.lineTo(6, -73);
    ctx.closePath();
    ctx.fill();
  }

  // Weapon in right hand (angled & animated across IDLE / WINDUP / ATTACK / HIT!)
  ctx.save();
  ctx.translate(18, -32);
  ctx.rotate(weaponRot);
  if (classId === 'vanguard' || classId === 'valkyrie') {
    // Greatsword / Spear
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-3, 6);
    ctx.lineTo(-3, -46);
    ctx.lineTo(0, -56);
    ctx.lineTo(3, -46);
    ctx.lineTo(3, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = pal.trim;
    ctx.fillRect(-9, 2, 18, 5);
  } else if (classId === 'runesmith') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-2.5, -36, 5, 44);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.roundRect(-14, -48, 28, 16, 4);
    ctx.fill();
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (classId === 'pathfinder') {
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -14, 24, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(4, -36);
    ctx.lineTo(4, 8);
    ctx.stroke();
  } else if (classId === 'shadowblade' || classId === 'monk') {
    ctx.fillStyle = pal.glow;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(-4, -26);
    ctx.lineTo(4, -26);
    ctx.closePath();
    ctx.fill();
  } else {
    // Magic Staff / Trident / Flask
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-2.5, -42, 5, 50);
    ctx.fillStyle = pal.glow;
    ctx.shadowColor = pal.glow;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, -46, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  // Glowing weapon slash / cast arc on ATTACK frame!
  if (isAttack) {
    ctx.save();
    ctx.strokeStyle = pal.glow;
    ctx.shadowColor = pal.glow;
    ctx.shadowBlur = 16;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(24, -36, 36, -Math.PI * 0.45, Math.PI * 0.35);
    ctx.stroke();
    ctx.restore();
  }

  // Shield on left arm for shield classes or when playerShield > 0
  if (classId === 'vanguard' || classId === 'valkyrie' || shield > 0) {
    ctx.save();
    ctx.translate(-20, -28);
    ctx.fillStyle = shield > 0 ? 'rgba(56, 189, 248, 0.72)' : pal.trim;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(12, -8);
    ctx.lineTo(10, 10);
    ctx.lineTo(0, 18);
    ctx.lineTo(-10, 10);
    ctx.lineTo(-12, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Energy Dome if active shield
  if (shield > 0 && isMainHero) {
    ctx.save();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -34, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // White hit flash overlay
  if (hitFlash > 0.05) {
    ctx.fillStyle = `rgba(255, 255, 255, ${hitFlash * 0.75})`;
    ctx.beginPath();
    ctx.ellipse(0, -36, 26, 44, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  monsterId: string,
  time: number,
  hitFlash: number,
  frameIndex: 0 | 1 | 2 | 3 = 0
) {
  const bob = Math.sin(time * 3.4 + 0.8) * 3.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);

  if (monsterId === 'siren') {
    // Articulated 4-pose Reef Siren matched to avatar-tidecaller.jpg
    const floatY = Math.sin(time * 3.2) * 5;
    const isWindup = frameIndex === 1;
    const isAttack = frameIndex === 2;
    const isHit = frameIndex === 3;
    ctx.translate(0, floatY);
    if (isHit) ctx.rotate(0.18);
    else if (isAttack) ctx.rotate(-0.14);

    // Swirling turquoise water vortex beneath her
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34 + Math.sin(time * 5) * 4, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -10, 24, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Flowing silver-white hair behind shoulders
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.quadraticCurveTo(-34 - Math.sin(time * 4) * 5, -44, -22, -16);
    ctx.lineTo(24, -18);
    ctx.quadraticCurveTo(36 + Math.sin(time * 4) * 5, -48, 14, -76);
    ctx.closePath();
    ctx.fill();

    // Flowing teal-and-gold sorceress robe + aquatic tail silhouette
    const robeGrad = ctx.createLinearGradient(0, -68, 0, 2);
    robeGrad.addColorStop(0, '#0f766e');
    robeGrad.addColorStop(0.55, '#0e7490');
    robeGrad.addColorStop(1, '#164e63');
    ctx.fillStyle = robeGrad;
    ctx.beginPath();
    ctx.moveTo(-16, -64);
    ctx.quadraticCurveTo(-28, -28, -24, 0);
    ctx.quadraticCurveTo(0, 10, 26, -2);
    ctx.quadraticCurveTo(24, -30, 16, -64);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Cream & gold inner gown panel + pearlescent seashell chest clasp
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(-8, -60);
    ctx.lineTo(8, -60);
    ctx.lineTo(12, -10);
    ctx.lineTo(-12, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -56, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointed sea-elf ears & face
    ctx.fillStyle = '#fde2c4';
    ctx.beginPath();
    ctx.moveTo(-12, -80);
    ctx.lineTo(-24, -85);
    ctx.lineTo(-12, -74);
    ctx.moveTo(12, -80);
    ctx.lineTo(24, -85);
    ctx.lineTo(12, -74);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -78, 13.5, 0, Math.PI * 2);
    ctx.fill();

    // Silver-white hair crown & twin braids
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.arc(0, -82, 14.5, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11, -72);
    ctx.quadraticCurveTo(-15, -52, -12, -34);
    ctx.moveTo(11, -72);
    ctx.quadraticCurveTo(15, -52, 12, -34);
    ctx.stroke();

    // Turquoise coral & gold tiara crown
    ctx.fillStyle = '#2dd4bf';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, -88);
    ctx.lineTo(-18, -102);
    ctx.lineTo(-8, -94);
    ctx.lineTo(0, -108);
    ctx.lineTo(8, -94);
    ctx.lineTo(18, -102);
    ctx.lineTo(14, -88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Expressive sea-blue eyes
    drawGlowingEyes(ctx, -5, -78, 4, -78, isHit ? '#ffffff' : '#38bdf8', 2.4);

    // Articulated arms & Glowing Ocean Water Orb (changes per animation frame!)
    const orbX = isAttack ? -44 : isWindup ? -4 : isHit ? 14 : -26;
    const orbY = isAttack ? -52 : isWindup ? -118 : isHit ? -58 : -48 + Math.sin(time * 4.5) * 4;
    const orbR = isAttack ? 18 : isWindup ? 17 : 13;

    // Sleeves/Arms reaching toward orb
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -58);
    ctx.lineTo(orbX + 6, orbY + 8);
    ctx.moveTo(12, -56);
    ctx.lineTo(orbX + 10, orbY + 12);
    ctx.stroke();

    // Glowing swirling water sphere
    ctx.save();
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = isWindup || isAttack ? 24 : 14;
    const orbGrad = ctx.createRadialGradient(orbX - 4, orbY - 4, 2, orbX, orbY, orbR);
    orbGrad.addColorStop(0, '#ecfeff');
    orbGrad.addColorStop(0.5, '#22d3ee');
    orbGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR * 0.65, time * 4, time * 4 + Math.PI * 1.3);
    ctx.stroke();
    ctx.restore();

    // Tidal wave slash arc on ATTACK frame!
    if (isAttack) {
      ctx.save();
      ctx.strokeStyle = '#67e8f9';
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(-44, -52, 30, Math.PI * 0.65, Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    }
  } else if (monsterId === 'slime') {
    const squash = 1 + Math.sin(time * 5) * 0.07;
    ctx.scale(squash, 1 / squash);
    const g = ctx.createRadialGradient(-10, -34, 4, 0, -24, 38);
    g.addColorStop(0, '#7dd3fc');
    g.addColorStop(0.55, '#0284c7');
    g.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.quadraticCurveTo(-36, -46, 0, -54);
    ctx.quadraticCurveTo(36, -46, 34, 0);
    ctx.quadraticCurveTo(0, 8, -34, 0);
    ctx.closePath();
    ctx.fill();
    // Glossy highlight & eyes
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(-12, -34, 10, 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
    drawGlowingEyes(ctx, -10, -22, 8, -22, '#ffffff', 4.5);
  } else if (monsterId === 'yeti') {
    // Dedicated 4-pose Frostmane Yeti: hulking snow-white fur beast, glacial horns, slamming fists
    const isWindup = frameIndex === 1;
    const isAttack = frameIndex === 2;
    const isHit = frameIndex === 3;
    if (isHit) ctx.rotate(0.18);
    else if (isAttack) ctx.rotate(-0.15);

    // Heavy frosty legs
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(-24, -22, 18, 24, 7);
    ctx.roundRect(6, -22, 18, 24, 7);
    ctx.fill();

    // Massive furred snow torso + icy blue chest
    ctx.fillStyle = '#f1f5f9';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -48, 34, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(-4, -46, 18, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fierce horned Yeti head
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(-4, -76, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-16, -84);
    ctx.lineTo(-28, -104);
    ctx.lineTo(-8, -90);
    ctx.moveTo(8, -84);
    ctx.lineTo(20, -104);
    ctx.lineTo(0, -90);
    ctx.fill();
    drawGlowingEyes(ctx, -11, -78, 1, -78, '#0ea5e9', 3.8);

    // Articulated giant clawed arms (raise high on WINDUP, slam forward on ATTACK!)
    const armAngle = isWindup ? -1.4 : isAttack ? 0.9 : 0.15;
    ctx.save();
    ctx.translate(-22, -58);
    ctx.rotate(armAngle);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -6, 20, 44, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-12, 34, 16, 6);
    ctx.restore();

    ctx.save();
    ctx.translate(22, -58);
    ctx.rotate(isWindup ? 1.2 : isAttack ? -0.6 : -0.15);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-6, -6, 20, 42, 9);
    ctx.fill();
    ctx.restore();

    if (isAttack) {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-42, -26, 26, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
    }
  } else if (monsterId === 'golem') {
    const rockMain = '#78716c';
    const rockDark = '#44403c';
    const moss = '#65a30d';
    // Boulder legs
    ctx.fillStyle = rockDark;
    ctx.beginPath();
    ctx.roundRect(-24, -18, 18, 22, 7);
    ctx.roundRect(6, -18, 18, 22, 7);
    ctx.fill();
    // Massive torso boulder
    ctx.fillStyle = rockMain;
    ctx.beginPath();
    ctx.roundRect(-30, -64, 60, 50, 16);
    ctx.fill();
    // Moss / snow patches (just like Eggpact's Mossstone Golem!)
    ctx.fillStyle = moss;
    ctx.beginPath();
    ctx.ellipse(-10, -60, 16, 8, -0.2, 0, Math.PI * 2);
    ctx.ellipse(14, -52, 12, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Heavy stone arms
    ctx.fillStyle = rockMain;
    ctx.beginPath();
    ctx.roundRect(-44, -54, 18, 38, 8);
    ctx.roundRect(26, -54, 18, 38, 8);
    ctx.fill();
    drawGlowingEyes(ctx, -10, -44, 10, -44, '#fde047', 4.5);
  } else if (monsterId === 'treant') {
    ctx.fillStyle = '#5c3c24';
    ctx.beginPath();
    ctx.moveTo(-24, 2);
    ctx.lineTo(-16, -64);
    ctx.lineTo(16, -64);
    ctx.lineTo(24, 2);
    ctx.closePath();
    ctx.fill();
    // Leafy crown
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(-20, -66, 22, 0, Math.PI * 2);
    ctx.arc(20, -66, 22, 0, Math.PI * 2);
    ctx.arc(0, -82, 26, 0, Math.PI * 2);
    ctx.fill();
    drawGlowingEyes(ctx, -8, -42, 8, -42, '#bef264', 4.5);
  } else if (monsterId === 'drake' || monsterId === 'sea_drake' || monsterId === 'ignis_boss') {
    const isSea = monsterId === 'sea_drake';
    const isBoss = monsterId === 'ignis_boss';
    const isWindup = frameIndex === 1;
    const isAttack = frameIndex === 2;
    const isHit = frameIndex === 3;

    const bodyDark = isSea ? '#0c4a6e' : isBoss ? '#271216' : '#450a0a';
    const bodyMain = isSea ? '#0284c7' : isBoss ? '#7f1d1d' : '#991b1b';
    const bellyCol = isSea ? '#67e8f9' : '#fdba74';
    const wingMembrane = isSea ? 'rgba(14, 165, 233, 0.85)' : isBoss ? 'rgba(234, 88, 12, 0.88)' : 'rgba(220, 38, 38, 0.85)';
    const crestCol = isSea ? '#fb7185' : '#facc15'; // Coral spines for Coral Sea Drake!
    const breathCol = isSea ? '#22d3ee' : '#fb923c';

    const flap = isWindup ? -22 : isAttack ? 16 : Math.sin(time * 5.2) * 14;
    const hoverY = Math.sin(time * 3.8) * 5 - (isWindup ? 10 : 0);

    ctx.save();
    ctx.translate(0, hoverY);
    if (isHit) ctx.rotate(0.2);
    else if (isAttack) ctx.rotate(-0.14);

    // Sweeping spined tail behind body
    ctx.strokeStyle = bodyDark;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, -22);
    ctx.quadraticCurveTo(52, -8 + Math.sin(time * 4) * 8, 66, -34 + Math.cos(time * 4) * 6);
    ctx.stroke();
    ctx.strokeStyle = crestCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(56, -24);
    ctx.lineTo(72, -38);
    ctx.stroke();

    // Far (right) articulated dragon wing with bone ribs
    ctx.save();
    ctx.fillStyle = wingMembrane;
    ctx.strokeStyle = bodyDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -52);
    ctx.quadraticCurveTo(46, -108 + flap, 82, -78 + flap);
    ctx.quadraticCurveTo(64, -52 + flap * 0.5, 52, -30);
    ctx.quadraticCurveTo(32, -40, 12, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Wing bone spars
    ctx.beginPath();
    ctx.moveTo(14, -50);
    ctx.lineTo(78, -76 + flap);
    ctx.moveTo(42, -74 + flap * 0.7);
    ctx.lineTo(54, -34);
    ctx.stroke();
    ctx.restore();

    // Muscular scaly torso + glowing chest ribs
    ctx.fillStyle = bodyMain;
    ctx.strokeStyle = bodyDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(2, -36, 28, 30, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing ventral scales (coral-aqua for sea drake, magma veins for fire drake)
    ctx.fillStyle = bellyCol;
    ctx.beginPath();
    ctx.ellipse(-6, -34, 13, 21, -0.18, 0, Math.PI * 2);
    ctx.fill();

    // Clawed hind & front talons
    ctx.fillStyle = bodyDark;
    ctx.beginPath();
    ctx.roundRect(-24, -18, 13, 20, 5);
    ctx.roundRect(6, -18, 13, 20, 5);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.moveTo(-24 + c * 4, 2);
      ctx.lineTo(-27 + c * 4, 8);
      ctx.lineTo(-21 + c * 4, 2);
      ctx.fill();
    }

    // Sinuous dragon neck & coral/obsidian dorsal fin spines
    ctx.strokeStyle = bodyMain;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -54);
    ctx.quadraticCurveTo(-18, -76, -24 - (isAttack ? 12 : 0), -82 + (isAttack ? 8 : 0));
    ctx.stroke();

    // Coral / Spined dorsal crest along neck
    ctx.fillStyle = crestCol;
    for (let i = 0; i < 4; i++) {
      const cx = -2 - i * 5;
      const cy = -58 - i * 7;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 12, cy - 10);
      ctx.lineTo(cx + 4, cy + 5);
      ctx.closePath();
      ctx.fill();
    }

    // Fierce horned dragon head + articulated jaw
    const hx = -26 - (isAttack ? 12 : 0);
    const hy = -84 + (isAttack ? 8 : 0);
    ctx.save();
    ctx.translate(hx, hy);
    // Swept-back coral/bone horns
    ctx.fillStyle = crestCol;
    ctx.beginPath();
    ctx.moveTo(4, -10);
    ctx.lineTo(24, -26);
    ctx.lineTo(10, -2);
    ctx.moveTo(-2, -12);
    ctx.lineTo(14, -30);
    ctx.lineTo(4, -6);
    ctx.fill();

    // Upper skull & snout
    ctx.fillStyle = bodyDark;
    ctx.beginPath();
    ctx.moveTo(12, -10);
    ctx.lineTo(-26, -6);
    ctx.lineTo(-30, 2);
    ctx.lineTo(8, 4);
    ctx.closePath();
    ctx.fill();

    // Lower articulated jaw (opens wide on WINDUP & ATTACK!)
    const jawDrop = isAttack ? 14 : isWindup ? 10 : 3;
    ctx.fillStyle = bodyMain;
    ctx.beginPath();
    ctx.moveTo(6, 4);
    ctx.lineTo(-24, 5 + jawDrop);
    ctx.lineTo(-18, 11 + jawDrop);
    ctx.lineTo(10, 9);
    ctx.closePath();
    ctx.fill();

    // Sharp white fangs
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    ctx.lineTo(-20, 8);
    ctx.lineTo(-17, 2);
    ctx.moveTo(-14, 2);
    ctx.lineTo(-12, 7);
    ctx.lineTo(-9, 2);
    ctx.fill();

    // Glowing predator eye
    drawGlowingEyes(ctx, -8, -4, -8, -4, isSea ? '#fde047' : '#fef08a', 4);

    // Charge glow on WINDUP / Blazing Hydro or Fire Breath on ATTACK!
    if (isWindup) {
      ctx.save();
      ctx.fillStyle = breathCol;
      ctx.shadowColor = breathCol;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(-26, 5, 9 + Math.sin(time * 24) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (isAttack) {
      ctx.save();
      ctx.shadowColor = breathCol;
      ctx.shadowBlur = 22;
      const beam = ctx.createLinearGradient(-24, 6, -98, 22);
      beam.addColorStop(0, '#ffffff');
      beam.addColorStop(0.35, breathCol);
      beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-22, 2);
      ctx.lineTo(-96, -10);
      ctx.lineTo(-92, 34);
      ctx.lineTo(-22, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Near (left) foreground articulated wing
    ctx.save();
    ctx.fillStyle = wingMembrane;
    ctx.strokeStyle = bodyDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -48);
    ctx.quadraticCurveTo(-48, -112 - flap * 0.8, -82, -72 - flap * 0.6);
    ctx.quadraticCurveTo(-56, -46, -46, -24);
    ctx.quadraticCurveTo(-24, -36, -8, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, -46);
    ctx.lineTo(-78, -70 - flap * 0.6);
    ctx.moveTo(-40, -72 - flap * 0.5);
    ctx.lineTo(-46, -28);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  } else if (monsterId === 'spider') {
    // 8 legs
    ctx.strokeStyle = '#312e81';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const ly = -24 + i * 7;
      const wig = Math.sin(time * 7 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(-14, ly);
      ctx.lineTo(-34, ly - 10 + wig);
      ctx.lineTo(-42, 2);
      ctx.moveTo(14, ly);
      ctx.lineTo(34, ly - 10 - wig);
      ctx.lineTo(42, 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(0, -26, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    drawGlowingEyes(ctx, -9, -24, 9, -24, '#f43f5e', 3.8);
    drawGlowingEyes(ctx, -4, -18, 4, -18, '#fb7185', 2.4);
  } else if (monsterId === 'stalker') {
    // Dedicated 4-pose Dune Stalker: Giant Molten Obsidian Desert Scorpion (matches card-stalker.jpg!)
    const isWindup = frameIndex === 1;
    const isAttack = frameIndex === 2;
    const isHit = frameIndex === 3;
    if (isHit) ctx.rotate(0.18);

    // 6 articulated desert legs
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const lx = -12 + i * 14;
      const wig = Math.sin(time * 6 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(lx, -18);
      ctx.lineTo(lx - 10, -6 + wig);
      ctx.lineTo(lx - 14, 4);
      ctx.stroke();
    }

    // Armored carapace body with molten orange cracks
    ctx.fillStyle = '#292524';
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(2, -24, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Segmented arching stinger tail (coils back on WINDUP, whips forward over head on ATTACK!)
    const stingX = isAttack ? -48 : isWindup ? 44 : 10;
    const stingY = isAttack ? -52 : isWindup ? -94 : -84 + Math.sin(time * 4) * 5;
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(28, -28);
    ctx.quadraticCurveTo(56, -68, stingX, stingY);
    ctx.stroke();
    // Glowing molten gold stinger tip
    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(stingX, stingY - 8);
    ctx.lineTo(stingX - 18, stingY + 6);
    ctx.lineTo(stingX + 6, stingY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Giant front pincer claws
    const clawReach = isAttack ? -20 : isWindup ? 8 : 0;
    ctx.fillStyle = '#292524';
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-36 + clawReach, -22, 16, 0.4, Math.PI * 1.75);
    ctx.lineTo(-36 + clawReach, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing molten amber eyes
    drawGlowingEyes(ctx, -22, -26, -14, -26, '#fb923c', 3.4);
  } else if (monsterId === 'kraken_boss') {
    // Dedicated 4-pose Abyssal Kraken Boss: massive cephalopod dome, glowing crown & 6 lashing tentacles
    const isWindup = frameIndex === 1;
    const isAttack = frameIndex === 2;
    const isHit = frameIndex === 3;
    if (isHit) ctx.rotate(0.16);

    // 6 thick writhing suction-cupped tentacles
    for (let i = -2; i <= 3; i++) {
      const wave = Math.sin(time * 4.5 + i * 1.1) * 12;
      const lashX = isAttack && i < 1 ? -62 + i * 8 : i * 24 + wave * 0.5;
      const lashY = isWindup ? -68 - Math.abs(i) * 6 : isAttack && i < 1 ? -28 : 4;
      ctx.strokeStyle = i % 2 === 0 ? '#581c87' : '#7e22ce';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(i * 9, -22);
      ctx.quadraticCurveTo(i * 18 + wave, -44, lashX, lashY);
      ctx.stroke();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Towering Kraken mantle dome
    const domeGrad = ctx.createRadialGradient(-8, -68, 6, 0, -56, 44);
    domeGrad.addColorStop(0, '#9333ea');
    domeGrad.addColorStop(0.65, '#4c1d95');
    domeGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.ellipse(0, -58, 32, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Glowing golden abyssal eyes + bioluminescent spots
    drawGlowingEyes(ctx, -14, -46, 6, -46, '#fde047', 5.2);
    if (isAttack) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-52, -32, 28, Math.PI * 0.65, Math.PI * 1.45);
      ctx.stroke();
    }
  } else if (monsterId === 'goblin') {
    // Dedicated 4-pose Goblin Raider: green skin, huge pointed ears, leather hood & slashing curved blade
    const isWindup = frameIndex === 1;
    const isAttack = frameIndex === 2;
    const isHit = frameIndex === 3;
    if (isHit) ctx.rotate(0.2);
    else if (isAttack) ctx.rotate(-0.18);

    // Legs & leather tunic
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.roundRect(-13, -16, 9, 18, 3);
    ctx.roundRect(4, -16, 9, 18, 3);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-16, -46, 32, 32, 8);
    ctx.fill();

    // Green goblin head + big pointed ears
    ctx.fillStyle = '#65a30d';
    ctx.beginPath();
    ctx.moveTo(-12, -58);
    ctx.lineTo(-32, -66);
    ctx.lineTo(-10, -50);
    ctx.moveTo(12, -58);
    ctx.lineTo(30, -66);
    ctx.lineTo(10, -50);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-2, -56, 14, 0, Math.PI * 2);
    ctx.fill();
    drawGlowingEyes(ctx, -8, -57, 2, -57, '#fde047', 3.2);

    // Articulated jagged scimitar blade!
    ctx.save();
    ctx.translate(-16, -34);
    ctx.rotate(isWindup ? 1.1 : isAttack ? -1.4 : -0.2);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-6, -36);
    ctx.lineTo(4, -42);
    ctx.lineTo(4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (monsterId === 'crypt_lord') {
    // Dedicated 4-pose Warden of Echoes: Dark-steel spectral knight + cyan T-visor + giant glowing runic greatsword (matches card-crypt-lord.jpg!)
    const isWindup = frameIndex === 1;
    const isAttack = frameIndex === 2;
    const isHit = frameIndex === 3;
    if (isHit) ctx.rotate(0.18);
    else if (isAttack) ctx.rotate(-0.15);

    // Tattered ghostly dark cloak
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-22, -68);
    ctx.lineTo(-32, 4);
    ctx.lineTo(32, 2);
    ctx.lineTo(22, -68);
    ctx.closePath();
    ctx.fill();

    // Dark-steel plate torso & pauldrons
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-20, -68, 40, 48, 9);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-22, -62, 10, 0, Math.PI * 2);
    ctx.arc(22, -62, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Knight Greathelm with glowing cyan T-visor!
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-14, -96, 28, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-9, -84);
    ctx.lineTo(5, -84);
    ctx.moveTo(-2, -84);
    ctx.lineTo(-2, -73);
    ctx.stroke();
    ctx.restore();

    // Giant Glowing Cyan Runic Greatsword!
    ctx.save();
    ctx.translate(-22, -44);
    ctx.rotate(isWindup ? 1.15 : isAttack ? -1.45 : -0.35);
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(-4, 6);
    ctx.lineTo(-5, -62);
    ctx.lineTo(0, -76);
    ctx.lineTo(5, -62);
    ctx.lineTo(4, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillRect(-13, 2, 26, 6);
    ctx.restore();
  } else if (monsterId === 'ice_wraith' || monsterId === 'rime_boss') {
    // Dedicated 4-pose Ice Wraith & Rime Sovereign (taller, crowned, wielding glacial halberd!)
    const isBoss = monsterId === 'rime_boss';
    const isWindup = frameIndex === 1;
    const isAttack = frameIndex === 2;
    const isHit = frameIndex === 3;
    const floatY = Math.sin(time * 3.5) * 6;
    ctx.translate(0, floatY);
    if (isHit) ctx.rotate(0.18);
    else if (isAttack) ctx.rotate(-0.14);

    // Floating glacial mist cloak
    const iceGrad = ctx.createLinearGradient(0, -80, 0, 4);
    iceGrad.addColorStop(0, '#e0f2fe');
    iceGrad.addColorStop(0.5, '#0284c7');
    iceGrad.addColorStop(1, 'rgba(12, 74, 110, 0.25)');
    ctx.fillStyle = iceGrad;
    ctx.beginPath();
    ctx.moveTo(-20, -66);
    ctx.quadraticCurveTo(-30, -24, -18, 4);
    ctx.lineTo(0, -8);
    ctx.lineTo(18, 4);
    ctx.quadraticCurveTo(30, -24, 20, -66);
    ctx.closePath();
    ctx.fill();

    // Jagged ice crystal shoulder shards
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(-18, -64);
    ctx.lineTo(-34, -84);
    ctx.lineTo(-10, -70);
    ctx.moveTo(18, -64);
    ctx.lineTo(34, -84);
    ctx.lineTo(10, -70);
    ctx.fill();

    // Hooded glacial face & towering frost crown (for Rime Sovereign)
    ctx.fillStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.arc(0, -78, 15, 0, Math.PI * 2);
    ctx.fill();
    if (isBoss) {
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(-14, -88);
      ctx.lineTo(-16, -110);
      ctx.lineTo(-5, -96);
      ctx.lineTo(0, -118);
      ctx.lineTo(5, -96);
      ctx.lineTo(16, -110);
      ctx.lineTo(14, -88);
      ctx.closePath();
      ctx.fill();
    }
    drawGlowingEyes(ctx, -6, -78, 5, -78, '#7dd3fc', 3.8);

    // Glacial spear/shard casting
    ctx.save();
    ctx.translate(-22, -46);
    ctx.rotate(isWindup ? 0.9 : isAttack ? -1.3 : -0.2);
    ctx.fillStyle = '#e0f2fe';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(-4, -56);
    ctx.lineTo(0, -72);
    ctx.lineTo(4, -56);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Dedicated 4-pose Pharaoh Lich (matches card-pharaoh.jpg!): Golden Nemes headdress, sun halo, bandages, Ankh lightning staff!
    const isWindup = frameIndex === 1;
    const isAttack = frameIndex === 2;
    const isHit = frameIndex === 3;
    const floatY = Math.sin(time * 3.2) * 6;
    ctx.translate(0, floatY);
    if (isHit) ctx.rotate(0.18);
    else if (isAttack) ctx.rotate(-0.14);

    // Blazing golden sun halo behind head
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -86, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Royal blue-and-gold tattered pharaoh skirt & wrapped mummy body
    ctx.fillStyle = '#1e3a8a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -36);
    ctx.lineTo(-26, 2);
    ctx.lineTo(26, 2);
    ctx.lineTo(18, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d6d3d1';
    ctx.beginPath();
    ctx.roundRect(-16, -68, 32, 36, 7);
    ctx.fill();
    // Golden jeweled collar
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(0, -64, 15, 0.1, Math.PI - 0.1);
    ctx.fill();

    // Golden Nemes Headdress + Skull Face + Cyan Lich Eyes
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.moveTo(-18, -68);
    ctx.lineTo(-24, -84);
    ctx.lineTo(0, -104);
    ctx.lineTo(24, -84);
    ctx.lineTo(18, -68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e7e5e4';
    ctx.beginPath();
    ctx.arc(0, -82, 12, 0, Math.PI * 2);
    ctx.fill();
    drawGlowingEyes(ctx, -5, -83, 4, -83, '#22d3ee', 3.4);

    // Golden Ankh Staff crackling with cyan lightning!
    ctx.save();
    ctx.translate(-22, -48);
    ctx.rotate(isWindup ? 0.85 : isAttack ? -1.1 : -0.15);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-2.5, -52, 5, 68);
    ctx.strokeStyle = '#fde047';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = isWindup || isAttack ? 22 : 12;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, -62, 8, 11, 0, 0, Math.PI * 2);
    ctx.moveTo(-12, -50);
    ctx.lineTo(12, -50);
    ctx.stroke();
    ctx.restore();
  }

  if (hitFlash > 0.05) {
    ctx.fillStyle = `rgba(255, 255, 255, ${hitFlash * 0.78})`;
    ctx.beginPath();
    ctx.ellipse(0, -38, 34, 46, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawGlowingEyes(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  r: number
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(x1, y1, r, 0, Math.PI * 2);
  ctx.arc(x2, y2, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDefeatSparkles(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  progress: number,
  time: number
) {
  if (progress <= 0 || progress >= 1) return;
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const angle = i * 2.1;
    const dist = (12 + (i % 5) * 10) * s * (0.4 + progress);
    const px = x + Math.cos(angle + time) * dist;
    const py = y - progress * 70 * s + Math.sin(angle) * 18 * s;
    const alpha = Math.max(0, 1 - progress);
    ctx.fillStyle = i % 2 === 0 ? `rgba(216, 180, 254, ${alpha})` : `rgba(254, 240, 138, ${alpha})`;
    ctx.beginPath();
    ctx.arc(px, py, (3 + (i % 3)) * (1 - progress * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const VFX_ELEMENT_COLORS: Record<
  ElementType,
  { core: string; mid: string; glow: string; spark: string }
> = {
  Frost: { core: '#f0f9ff', mid: '#38bdf8', glow: '#0284c7', spark: '#bae6fd' },
  Flame: { core: '#fff7ed', mid: '#fb923c', glow: '#dc2626', spark: '#fde047' },
  Tide: { core: '#ecfeff', mid: '#22d3ee', glow: '#0284c7', spark: '#67e8f9' },
  Gale: { core: '#f0fdf4', mid: '#4ade80', glow: '#16a34a', spark: '#bbf7d0' },
  Earth: { core: '#fefce8', mid: '#facc15', glow: '#b45309', spark: '#fde68a' },
  Solar: { core: '#fffbeb', mid: '#fbbf24', glow: '#d97706', spark: '#fef08a' },
  Thunder: { core: '#faf5ff', mid: '#c084fc', glow: '#7e22ce', spark: '#e9d5ff' },
  Shadow: { core: '#f5f3ff', mid: '#a855f7', glow: '#581c87', spark: '#d8b4fe' },
};

function drawStarFlare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  points: number,
  rot: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCombatVfx(
  ctx: CanvasRenderingContext2D,
  type: BattleVfxType,
  element: ElementType,
  from: Vec2,
  to: Vec2,
  t: number,
  s: number,
  time: number
) {
  const el = VFX_ELEMENT_COLORS[element] ?? VFX_ELEMENT_COLORS.Solar;
  const dir = to.x >= from.x ? 1 : -1;
  ctx.save();

  if (type === 'arcane' || type === 'arrow') {
    // Launch cleanly from caster's weapon/staff tip to target's chest center!
    const startX = from.x + dir * 56 * s;
    const startY = from.y - 104 * s;
    const endX = to.x;
    const endY = to.y - 74 * s;
    const impactStart = 0.56;

    if (t < impactStart + 0.04) {
      const flyT = Math.min(1, t / impactStart);
      const posAt = (u: number) => ({
        x: lerp(startX, endX, u),
        y: lerp(startY, endY, u) - Math.sin(u * Math.PI) * 28 * s,
      });
      const head = posAt(flyT);
      const prev = posAt(Math.max(0, flyT - 0.04));
      const angle = Math.atan2(head.y - prev.y, head.x - prev.x);

      // Soft moving ground shadow directly beneath the flying spell/arrow
      const shadowY = lerp(from.y + 4, to.y + 4, flyT);
      drawContactShadow(ctx, head.x, shadowY, 18 * s, 6 * s);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Smooth tapered energy comet ribbon (replaces disconnected flat dots!)
      const segs = 12;
      const tailLen = type === 'arrow' ? 0.38 : 0.34;
      for (let i = 0; i < segs; i++) {
        const u0 = Math.max(0, flyT - (i / segs) * tailLen);
        const u1 = Math.max(0, flyT - ((i + 1) / segs) * tailLen);
        const p0 = posAt(u0);
        const p1 = posAt(u1);
        const ratio = 1 - i / segs;

        // Outer elemental glow wake
        ctx.strokeStyle = el.mid;
        ctx.globalAlpha = ratio * 0.55;
        ctx.lineWidth = (type === 'arrow' ? 10 : 18) * ratio * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();

        // White-hot inner core ribbon
        ctx.strokeStyle = el.core;
        ctx.globalAlpha = ratio * 0.85;
        ctx.lineWidth = (type === 'arrow' ? 4 : 7) * ratio * s;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }

      // Trailing elemental sparkles/shards swirling off the ribbon
      for (let i = 0; i < 9; i++) {
        const u = Math.max(0, flyT - (i + 0.5) * 0.036);
        const pt = posAt(u);
        const spread = Math.sin(time * 22 + i * 2.4) * (9 + i * 1.4) * s;
        const px = pt.x - Math.sin(angle) * spread;
        const py = pt.y + Math.cos(angle) * spread;
        const alpha = (1 - i / 9) * 0.9;
        ctx.globalAlpha = alpha;
        if (element === 'Frost') {
          drawStarFlare(ctx, px, py, (6 - i * 0.45) * s, 1.5 * s, 4, time * 5 + i, el.spark);
        } else {
          ctx.fillStyle = i % 2 === 0 ? el.core : el.spark;
          ctx.beginPath();
          ctx.arc(px, py, (3.8 - i * 0.3) * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Main Projectile Head
      ctx.globalAlpha = 1;
      if (type === 'arrow') {
        // Sleek wind-infused energy arrow aligned to velocity
        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.rotate(angle);
        ctx.fillStyle = el.core;
        ctx.shadowColor = el.mid;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(22 * s, 0);
        ctx.lineTo(-10 * s, -6 * s);
        ctx.lineTo(-4 * s, 0);
        ctx.lineTo(-10 * s, 6 * s);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = el.mid;
        ctx.lineWidth = 3 * s;
        ctx.beginPath();
        ctx.moveTo(-26 * s, 0);
        ctx.lineTo(14 * s, 0);
        ctx.stroke();
        ctx.restore();
      } else {
        // Multi-layered glowing elemental comet/crystal head
        const aura = ctx.createRadialGradient(head.x, head.y, 2, head.x, head.y, 34 * s);
        aura.addColorStop(0, el.core);
        aura.addColorStop(0.32, el.mid);
        aura.addColorStop(0.7, el.glow);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 34 * s, 0, Math.PI * 2);
        ctx.fill();

        if (element === 'Frost') {
          // Crystalline ice lance tip + spinning frost star
          ctx.save();
          ctx.translate(head.x, head.y);
          ctx.rotate(angle);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(24 * s, 0);
          ctx.lineTo(0, -10 * s);
          ctx.lineTo(-16 * s, 0);
          ctx.lineTo(0, 10 * s);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          drawStarFlare(ctx, head.x, head.y, 20 * s, 5 * s, 6, time * 7, '#e0f2fe');
        } else {
          // Spinning energy star-core
          drawStarFlare(ctx, head.x, head.y, 20 * s, 6 * s, 4, time * 10, '#ffffff');
          drawStarFlare(ctx, head.x, head.y, 14 * s, 5 * s, 4, -time * 7 + 0.4, el.spark);
        }
      }
      ctx.restore();
    }

    // Explosive Elemental Impact Detonation!
    if (t >= impactStart) {
      const impT = Math.min(1, (t - impactStart) / (1 - impactStart));
      drawElementalExplosion(ctx, endX, endY, impT, el, element, s);
    }
  } else if (type === 'heal' || type === 'shield') {
    const col = type === 'heal' ? '#4ade80' : '#38bdf8';
    const core = type === 'heal' ? '#dcfce7' : '#e0f2fe';
    const fade = Math.max(0, 1 - t);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Soft vertical light pillar
    const pillarGrad = ctx.createLinearGradient(to.x, to.y + 6, to.x, to.y - 170 * s);
    pillarGrad.addColorStop(0, col);
    pillarGrad.addColorStop(0.6, core);
    pillarGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = Math.sin(t * Math.PI) * 0.35;
    ctx.fillStyle = pillarGrad;
    ctx.fillRect(to.x - 42 * s, to.y - 170 * s, 84 * s, 176 * s);

    // Double rotating 2.5D magic rune circle on the arena floor
    ctx.globalAlpha = fade * 0.9;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 4, (36 + t * 42) * s, (13 + t * 15) * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = core;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 4, (24 + t * 28) * s, (9 + t * 10) * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Rising glowing sparkles & healing crosses / hex rings
    for (let i = 0; i < 14; i++) {
      const a = i * 1.45 + time * 3.5;
      const rx = to.x + Math.cos(a) * (34 + (i % 3) * 10) * s;
      const ry = to.y - t * 120 * s - (i % 4) * 18 * s;
      ctx.globalAlpha = fade;
      drawStarFlare(ctx, rx, ry, 7 * s, 2 * s, 4, time * 4 + i, i % 2 === 0 ? core : col);
    }
    ctx.restore();
  } else {
    // MELEE: Multi-layered additive slash / hammer shockwave / triple claw-rend!
    if (t > 0.28 && t < 0.92) {
      const impT = (t - 0.28) / 0.64;
      const cx = to.x;
      const cy = to.y - 74 * s;
      const fade = Math.max(0, 1 - impT);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      if (type === 'claw') {
        // 3 parallel tapered diagonal claw-rend marks!
        const clawCol = '#f43f5e';
        const sweep = Math.min(1, impT * 2.2);
        for (let k = -1; k <= 1; k++) {
          const ox = k * 14 * s;
          const oy = k * 11 * s;
          const x0 = cx + 36 * s + ox;
          const y0 = cy - 38 * s + oy;
          const x1 = lerp(x0, cx - 42 * s + ox, sweep);
          const y1 = lerp(y0, cy + 36 * s + oy, sweep);

          ctx.globalAlpha = fade * 0.85;
          ctx.strokeStyle = clawCol;
          ctx.lineWidth = (10 - Math.abs(k) * 2) * fade * s + 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();

          ctx.strokeStyle = '#fff1f2';
          ctx.lineWidth = 3.5 * fade * s + 1;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        drawElementalExplosion(ctx, cx, cy, impT, VFX_ELEMENT_COLORS.Flame, 'Flame', s * 0.85);
      } else if (type === 'hammer') {
        // Golden Solar Ground-Shatter Shockwave + vertical light burst!
        ctx.globalAlpha = fade * 0.9;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 6 * fade + 1.5;
        ctx.beginPath();
        ctx.ellipse(to.x, to.y + 4, (24 + impT * 74) * s, (10 + impT * 26) * s, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 2.5 * fade + 1;
        ctx.beginPath();
        ctx.ellipse(to.x, to.y + 4, (14 + impT * 52) * s, (6 + impT * 18) * s, 0, 0, Math.PI * 2);
        ctx.stroke();
        drawElementalExplosion(ctx, cx, cy, impT, el, element, s * 1.05);
      } else {
        // Tapered Crescent Energy Blade Slash + Cross-Star Impact!
        const sweep = Math.min(1, impT * 2.1);
        const startA = -Math.PI * 0.85;
        const endA = startA + Math.PI * 1.15 * sweep;

        ctx.globalAlpha = fade * 0.85;
        ctx.strokeStyle = el.mid;
        ctx.lineWidth = 18 * fade * s + 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, 48 * s, startA, endA);
        ctx.stroke();

        ctx.globalAlpha = fade;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6 * fade * s + 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 48 * s, startA, endA);
        ctx.stroke();

        drawElementalExplosion(ctx, cx, cy, impT, el, element, s * 0.9);
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawElementalExplosion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  el: { core: string; mid: string; glow: string; spark: string },
  element: ElementType,
  s: number
) {
  const fade = Math.max(0, 1 - t);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Central radial flash burst
  if (t < 0.45) {
    const flashAlpha = (1 - t / 0.45) * 0.9;
    const r = (24 + t * 68) * s;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, el.mid);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = flashAlpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    drawStarFlare(ctx, x, y, (34 + t * 44) * s, 5 * s, 4, 0.35, '#ffffff');
  }

  // Double expanding shockwave rings
  ctx.globalAlpha = fade * 0.85;
  ctx.strokeStyle = el.mid;
  ctx.lineWidth = (5 * fade + 1) * s;
  ctx.beginPath();
  ctx.arc(x, y, (14 + easeOutCubic(t) * 58) * s, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = fade * 0.65;
  ctx.strokeStyle = el.core;
  ctx.lineWidth = (2.5 * fade + 0.5) * s;
  ctx.beginPath();
  ctx.arc(x, y, (8 + easeOutCubic(t) * 40) * s, 0, Math.PI * 2);
  ctx.stroke();

  // 12 directional flying sparks / crystal shards
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + (i % 2) * 0.22;
    const dist = (14 + easeOutCubic(t) * (54 + (i % 3) * 16)) * s;
    const sx = x + Math.cos(a) * dist;
    const sy = y + Math.sin(a) * dist;
    ctx.globalAlpha = fade;
    if (element === 'Frost') {
      drawStarFlare(ctx, sx, sy, 7 * fade * s, 2 * fade * s, 4, a + t * 4, el.spark);
    } else {
      ctx.strokeStyle = i % 2 === 0 ? el.core : el.spark;
      ctx.lineWidth = 3 * fade * s + 0.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - Math.cos(a) * 12 * fade * s, sy - Math.sin(a) * 12 * fade * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawUnitOverheadHud(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    level: number;
    name: string;
    hp: number;
    maxHp: number;
    mp?: number;
    maxMp?: number;
    shield?: number;
    isEnemy: boolean;
    isBoss?: boolean;
    showArrow: boolean;
    arrowColor: string;
    status?: { poisonTurns: number; burnTurns: number; chillTurns: number };
    time: number;
  }
) {
  const { x, y, level, hp, maxHp, mp, maxMp, shield = 0, isEnemy, isBoss, showArrow, arrowColor, time } = opts;
  const barW = isBoss ? 112 : 84;
  const barH = 9;
  const hpPct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));

  ctx.save();
  ctx.translate(x, y);

  // Bouncing active/target triangle indicator (Eggpact style!)
  if (showArrow) {
    const bounce = Math.sin(time * 6) * 3;
    ctx.fillStyle = arrowColor;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14 + bounce);
    ctx.lineTo(-7, -24 + bounce);
    ctx.lineTo(7, -24 + bounce);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Bar background
  const bx = -barW / 2 + 6;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect(bx - 2, -2, barW + 4, barH + 4, 5);
  ctx.fill();

  // HP Fill
  ctx.fillStyle = isEnemy ? (isBoss ? '#f97316' : '#ef4444') : '#22c55e';
  ctx.beginPath();
  ctx.roundRect(bx, 0, barW * hpPct, barH, 3);
  ctx.fill();

  // Shield overlay bar
  if (shield > 0) {
    const shPct = Math.min(1, shield / Math.max(1, maxHp));
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(bx, 0, barW * shPct, 3);
  }

  // Thin MP bar for hero
  if (typeof mp === 'number' && typeof maxMp === 'number' && maxMp > 0) {
    const mpPct = Math.max(0, Math.min(1, mp / maxMp));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(bx - 1, barH + 3, barW + 2, 5);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(bx, barH + 4, barW * mpPct, 3);
  }

  // Circular Level Badge on left of bar (Eggpact signature!)
  ctx.fillStyle = isEnemy ? '#7f1d1d' : '#1e293b';
  ctx.strokeStyle = isBoss ? '#fbbf24' : '#e2e8f0';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(bx - 6, barH / 2, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(level), bx - 6, barH / 2 + 0.5);

  // Compact HP numeral
  ctx.font = '700 10.5px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.lineWidth = 3;
  const label = `${hp}/${maxHp}`;
  ctx.strokeText(label, bx + barW / 2, -9);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(label, bx + barW / 2, -9);

  ctx.restore();
}

function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  color: string,
  biome: BiomeType,
  time: number
) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < 16; i++) {
    const seed = i * 97.3;
    const x = ((seed * 13 + time * (biome === 'tundra' ? 12 : 18) * (i % 2 === 0 ? 1 : -0.6)) % w + w) % w;
    const y =
      biome === 'tundra'
        ? ((seed * 7 + time * 26) % h)
        : ((seed * 11 - time * (biome === 'volcano' ? 28 : 12)) % h + h) % h;
    const r = 1.6 + (i % 3) * 0.9;
    ctx.globalAlpha = 0.35 + 0.45 * Math.sin(time * 2.5 + i);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

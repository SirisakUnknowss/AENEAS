import React, { useEffect, useRef, useState } from 'react';
import { Compass, Crown } from './GameIcons';
import {
  ArenaCameraMode,
  getMonsterHitbox,
  renderBattleArena,
} from '../engine/battleArenaRenderer';
import { BIOME_META } from '../data/worldData';
import { BiomeType, MonsterTemplate, PlayerState } from '../types/game';

export type BattleVfxType = 'slash' | 'arcane' | 'arrow' | 'hammer' | 'heal' | 'shield' | 'claw';

export interface FloatingText {
  id: number;
  target: 'player' | 'monster';
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'shield';
}

export interface BattleAnimationState {
  phase: 'idle' | 'player_act' | 'monster_act';
  turnLabel: string;
  vfx?: {
    id: number;
    type: BattleVfxType;
    target: 'player' | 'monster';
  };
  playerAnim: 'idle' | 'lunge' | 'hit' | 'heal';
  monsterAnim: 'idle' | 'lunge' | 'hit' | 'defeated';
  floats: FloatingText[];
  shake?: 'light' | 'heavy';
}

interface BattleStageProps {
  biome: BiomeType;
  player: PlayerState;
  monster: MonsterTemplate;
  monsterHp: number;
  monsterMaxHp: number;
  monsterShield?: number;
  playerShield: number;
  playerStatus?: { poisonTurns: number; burnTurns: number; chillTurns: number };
  turn: number;
  anim: BattleAnimationState;
  camera: ArenaCameraMode;
  battleSpeed?: 1 | 2;
  canTapAttack?: boolean;
  onTapMonster?: () => void;
  children?: React.ReactNode;
}

export const BattleStage: React.FC<BattleStageProps> = ({
  biome,
  player,
  monster,
  monsterHp,
  monsterMaxHp,
  monsterShield = 0,
  playerShield,
  playerStatus,
  turn,
  anim,
  camera,
  battleSpeed = 1,
  canTapAttack = false,
  onTapMonster,
  children,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoverMonster, setHoverMonster] = useState(false);

  // Track active floats with birth timestamps so canvas renders smooth pop/rise/fade
  const activeFloatsRef = useRef<Array<FloatingText & { bornAt: number }>>([]);
  const seenFloatIdsRef = useRef<Set<number>>(new Set());

  // Track action start time for smooth 0..1 interpolation of lunges & projectiles
  const actionStartRef = useRef<number>(performance.now());
  const prevVfxIdRef = useRef<number | undefined>(undefined);
  const prevPhaseRef = useRef<string>(anim.phase);
  const defeatStartRef = useRef<number | null>(null);

  useEffect(() => {
    const now = performance.now();
    if (anim.phase !== prevPhaseRef.current || anim.vfx?.id !== prevVfxIdRef.current) {
      actionStartRef.current = now;
      prevPhaseRef.current = anim.phase;
      prevVfxIdRef.current = anim.vfx?.id;
    }
    for (const f of anim.floats) {
      if (!seenFloatIdsRef.current.has(f.id)) {
        seenFloatIdsRef.current.add(f.id);
        activeFloatsRef.current.push({ ...f, bornAt: now });
      }
    }
    // Prune expired floats
    activeFloatsRef.current = activeFloatsRef.current.filter((f) => now - f.bornAt < 1100);
  }, [anim]);

  useEffect(() => {
    if (monsterHp <= 0 || anim.monsterAnim === 'defeated') {
      if (defeatStartRef.current === null) {
        defeatStartRef.current = performance.now();
      }
    } else {
      defeatStartRef.current = null;
    }
  }, [monsterHp, anim.monsterAnim]);

  // Keep latest props in a ref for the 60fps RAF loop
  const stateRef = useRef({
    biome,
    camera,
    player,
    monster,
    monsterHp,
    monsterMaxHp,
    monsterShield,
    playerShield,
    playerStatus,
    anim,
    battleSpeed,
    hoverMonster,
  });
  stateRef.current = {
    biome,
    camera,
    player,
    monster,
    monsterHp,
    monsterMaxHp,
    monsterShield,
    playerShield,
    playerStatus,
    anim,
    battleSpeed,
    hoverMonster,
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(280, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let rafId = 0;
    const renderLoop = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const s = stateRef.current;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.width / dpr;
        const h = canvas.height / dpr;
        const durationMs = Math.round(620 / s.battleSpeed);
        const actionProgress =
          s.anim.phase === 'idle'
            ? 0
            : Math.max(0, Math.min(1, (now - actionStartRef.current) / durationMs));
        const defeatProgress =
          defeatStartRef.current !== null
            ? Math.max(0, Math.min(1, (now - defeatStartRef.current) / 900))
            : 0;

        renderBattleArena({
          ctx,
          width: w,
          height: h,
          time: now / 1000,
          biome: s.biome,
          camera: s.camera,
          player: s.player,
          monster: s.monster,
          monsterHp: s.monsterHp,
          monsterMaxHp: s.monsterMaxHp,
          monsterShield: s.monsterShield,
          playerShield: s.playerShield,
          playerStatus: s.playerStatus,
          anim: s.anim,
          actionProgress,
          floats: activeFloatsRef.current,
          defeatProgress,
          hoverMonster: s.hoverMonster,
        });
      }
      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const hitTestMonster = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hb = getMonsterHitbox(rect.width, rect.height, camera);
    const dx = mx - hb.x;
    const dy = my - hb.y;
    return dx * dx + dy * dy <= hb.radius * hb.radius;
  };

  const biomeMeta = BIOME_META[biome];
  const isCasting = anim.phase !== 'idle';

  return (
    <div ref={wrapRef} className={`battle-arena-canvas-stage biome-${biome}`}>
      <canvas
        ref={canvasRef}
        className={`arena-canvas ${hoverMonster && canTapAttack ? 'clickable-target' : ''}`}
        onMouseMove={(e) => {
          if (!canTapAttack || monsterHp <= 0) {
            if (hoverMonster) setHoverMonster(false);
            return;
          }
          setHoverMonster(hitTestMonster(e));
        }}
        onMouseLeave={() => setHoverMonster(false)}
        onClick={(e) => {
          if (!canTapAttack || !onTapMonster || monsterHp <= 0) return;
          if (hitTestMonster(e)) {
            onTapMonster();
          }
        }}
      />

      {/* Responsive Top HUD Bar — Never overlaps on mobile! */}
      <div className="arena-hud-top-bar">
        <div className="arena-hud-top-left">
          <span className="arena-pill stage-info inline-ic" title={`${biomeMeta.name} • Turn ${turn}`}>
            <Compass size={13} />
            <span className="stage-info-text">{biomeMeta.name} • T{turn}</span>
          </span>
          {(monster.isBoss || monster.isWorldBoss) && (
            <span className="arena-pill boss-tag inline-ic">
              <Crown size={12} color="#fbbf24" /> {monster.isWorldBoss ? 'LAST BOSS' : 'BOSS'}
            </span>
          )}
        </div>

        <div className={`arena-hud-top-center ${isCasting ? 'casting' : ''}`}>
          <span className={`arena-cast-pill phase-${anim.phase}`}>
            {anim.turnLabel || `${monster.name} (Lv.${monster.level})`}
          </span>
        </div>
      </div>

      {/* Optional overlaid HUD slots (desktop floating HUD / outcome overlay) */}
      {children}
    </div>
  );
};

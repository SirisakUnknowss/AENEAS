import React from 'react';
import { Compass, Crown, Shield, Swords } from './GameIcons';
import { CLASS_AVATAR, MONSTER_ART } from '../data/artAssets';
import { BIOME_META, CLASSES } from '../data/worldData';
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
  playerShield: number;
  turn: number;
  anim: BattleAnimationState;
}

export const BattleStage: React.FC<BattleStageProps> = ({
  biome,
  player,
  monster,
  monsterHp,
  monsterMaxHp,
  playerShield,
  turn,
  anim,
}) => {
  const cls = CLASSES[player.classId];
  const biomeMeta = BIOME_META[biome];
  const pHpPct = Math.max(0, Math.min(100, Math.round((player.hp / player.maxHp) * 100)));
  const pMpPct = Math.max(0, Math.min(100, Math.round((player.mp / player.maxMp) * 100)));
  const mHpPct = Math.max(0, Math.min(100, Math.round((monsterHp / monsterMaxHp) * 100)));

  return (
    <div className={`battle-stage biome-${biome} ${anim.shake ? `stage-shake-${anim.shake}` : ''}`}>
      <div className="stage-sky" />
      <div className="stage-horizon" />
      <div className="stage-ground" />
      <div className="stage-particles" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Top Stage Header: Biome + Turn Indicator */}
      <div className="stage-hud-top">
        <span className="stage-biome-pill inline-ic">
          <Compass size={13} /> {biomeMeta.name} • Turn {turn}
        </span>
        <span className={`stage-turn-pill phase-${anim.phase}`}>
          {anim.turnLabel}
        </span>
      </div>

      {/* Arena Floor with Facing Battlers */}
      <div className="stage-arena">
        {/* LEFT: PLAYER BATTLER */}
        <div className={`battler player-battler anim-${anim.playerAnim}`}>
          <div className="battler-overhead">
            <div className="battler-name">
              {player.name} <span className="lvl-pill">Lv.{player.level}</span>
            </div>
            <div className="mini-bar">
              <div className="bar-fill hp" style={{ width: `${pHpPct}%` }} />
              <span>
                {player.hp}/{player.maxHp}
                {playerShield > 0 ? ` (+${playerShield} SHD)` : ''}
              </span>
            </div>
            <div className="mini-bar mp-mini">
              <div className="bar-fill mp" style={{ width: `${pMpPct}%` }} />
              <span>MP {player.mp}/{player.maxMp}</span>
            </div>
          </div>

          <div className="battler-sprite-wrap">
            {playerShield > 0 && <div className="shield-aura-ring" />}
            <div className="hero-standee" style={{ borderColor: cls.color }}>
              <img src={CLASS_AVATAR[player.classId]} alt={cls.name} className="hero-standee-img" />
              <span className="weapon-crest">
                <Shield size={12} color={cls.color} />
              </span>
            </div>
            <div className="ground-shadow" />

            {anim.vfx && anim.vfx.target === 'player' && (
              <div key={anim.vfx.id} className={`vfx-burst vfx-${anim.vfx.type}`} />
            )}

            <div className="float-layer">
              {anim.floats
                .filter((f) => f.target === 'player')
                .map((f) => (
                  <span key={f.id} className={`float-num tone-${f.tone}`}>
                    {f.text}
                  </span>
                ))}
            </div>
          </div>
        </div>

        {/* CENTER CLASH DIVIDER */}
        <div className="stage-vs-emblem">
          <Swords size={22} />
        </div>

        {/* RIGHT: MONSTER BATTLER */}
        <div
          className={`battler monster-battler anim-${anim.monsterAnim} ${
            monster.isWorldBoss ? 'world-boss' : monster.isBoss ? 'boss' : ''
          }`}
        >
          <div className="battler-overhead">
            <div className="battler-name">
              {monster.name} <span className="lvl-pill danger">Lv.{monster.level}</span>
            </div>
            <div className="mini-bar">
              <div className="bar-fill monster" style={{ width: `${mHpPct}%` }} />
              <span>
                HP {monsterHp}/{monsterMaxHp}
              </span>
            </div>
            <div className="monster-sub-stat inline-ic center">
              ATK {monster.atk} • DEF {monster.def}
              {monster.isWorldBoss ? (
                <>
                  {' '}• <Crown size={11} color="#fbbf24" /> LAST BOSS
                </>
              ) : monster.isBoss ? (
                <>
                  {' '}• <Crown size={11} color="#e6c278" /> BOSS
                </>
              ) : null}
            </div>
          </div>

          <div className="battler-sprite-wrap">
            {(monster.isBoss || monster.isWorldBoss) && <div className="boss-aura-ring" />}
            <div className="monster-standee">
              {MONSTER_ART[monster.id] && (
                <img
                  src={MONSTER_ART[monster.id]}
                  alt={monster.name}
                  className="monster-standee-img"
                />
              )}
            </div>
            <div className="ground-shadow monster-shadow" />

            {anim.vfx && anim.vfx.target === 'monster' && (
              <div key={anim.vfx.id} className={`vfx-burst vfx-${anim.vfx.type}`} />
            )}

            <div className="float-layer">
              {anim.floats
                .filter((f) => f.target === 'monster')
                .map((f) => (
                  <span key={f.id} className={`float-num tone-${f.tone}`}>
                    {f.text}
                  </span>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

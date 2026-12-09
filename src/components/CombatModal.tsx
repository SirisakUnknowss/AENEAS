import React, { useEffect, useState } from 'react';
import { Camera, FastForward } from 'lucide-react';
import {
  Bot,
  Droplet,
  FlaskConical,
  Footprints,
  Gift,
  Layers,
  Skull,
  Sparkles,
  Swords,
  Trophy,
} from './GameIcons';
import { CLASS_AVATAR, getItemImage } from '../data/artAssets';
import { CARD_TIER_META } from '../data/cardData';
import { CLASSES, RARITY_META } from '../data/worldData';
import { ArenaCameraMode } from '../engine/battleArenaRenderer';
import { getActiveSkillRank, getScaledSkill } from '../engine/gameLogic';
import { CombatState, PlayerState, Skill } from '../types/game';
import { BattleAnimationState, BattleStage } from './BattleStage';
import { ModalDialog } from './ModalDialog';

interface CombatModalProps {
  combat: CombatState | null;
  player: PlayerState;
  anim: BattleAnimationState;
  isAnimating: boolean;
  battleSpeed?: 1 | 2;
  onToggleSpeed?: () => void;
  onAction: (
    action: { type: 'attack' } | { type: 'skill'; skill: Skill } | { type: 'potion'; kind: 'hp' | 'mp' }
  ) => void;
  onToggleAuto: () => void;
  onFlee: () => void;
  onClose: () => void;
  isDungeon?: boolean;
  onOpenStorage?: () => void;
}

const CAMERA_MODES: ArenaCameraMode[] = ['diagonal', 'tilt', 'behind'];
const CAMERA_LABELS: Record<ArenaCameraMode, string> = {
  diagonal: 'Diagonal',
  tilt: 'Tilt',
  behind: 'Behind',
};

export const CombatModal: React.FC<CombatModalProps> = ({
  combat,
  player,
  anim,
  isAnimating,
  battleSpeed = 1,
  onToggleSpeed,
  onAction,
  onToggleAuto,
  onFlee,
  onClose,
  isDungeon = false,
  onOpenStorage,
}) => {
  const [showFullLog, setShowFullLog] = useState(false);
  const [camera, setCamera] = useState<ArenaCameraMode>('diagonal');
  const cls = CLASSES[player.classId];
  const showBossIntro = false;

  const cycleCamera = () => {
    setCamera((prev) => {
      const idx = CAMERA_MODES.indexOf(prev);
      return CAMERA_MODES[(idx + 1) % CAMERA_MODES.length];
    });
  };

  useEffect(() => {
    if (!combat || !combat.autoBattle || combat.outcome !== 'ongoing' || isAnimating || showBossIntro) return;
    const timer = window.setTimeout(() => {
      if (player.hp < player.maxHp * 0.35 && player.potions.hp > 0) {
        onAction({ type: 'potion', kind: 'hp' });
        return;
      }
      const readySkill = cls.skills
        .filter(
          (sk) =>
            player.level >= sk.unlockLevel &&
            player.mp >= sk.mpCost &&
            !combat.skillCooldowns[sk.id]
        )
        .sort((a, b) => b.multiplier - a.multiplier)[0];

      if (readySkill) {
        onAction({ type: 'skill', skill: readySkill });
      } else {
        onAction({ type: 'attack' });
      }
    }, Math.round(320 / battleSpeed));

    return () => window.clearTimeout(timer);
  }, [combat, isAnimating, battleSpeed, showBossIntro, player.hp, player.mp, player.level, player.potions.hp, cls.skills, onAction]);

  if (!combat) return null;

  const latestLog = combat.log[combat.log.length - 1] ?? 'Tap enemy or choose an action!';

  return (
    <ModalDialog
      open={Boolean(combat)}
      title={`Arena Battle — ${combat.monster.name} (Lv.${combat.monster.level})`}
      onClose={onClose}
      preventDismiss={combat.outcome === 'ongoing'}
      maxWidth="940px"
    >
      <div className="combat-arena eggpact-arena">
        <BattleStage
          biome={combat.monster.biome}
          player={player}
          monster={combat.monster}
          monsterHp={combat.monsterHp}
          monsterMaxHp={combat.monsterMaxHp}
          monsterShield={combat.monsterShield}
          playerShield={combat.playerShield}
          playerStatus={combat.playerStatus}
          turn={combat.turn}
          anim={anim}
          camera={camera}
          battleSpeed={battleSpeed}
          canTapAttack={combat.outcome === 'ongoing' && !isAnimating}
          onTapMonster={() => onAction({ type: 'attack' })}
        >
          {/* Expandable Combat Log Drawer (top-right floating) */}
          {showFullLog && (
            <div className="arena-floating-log">
              <div className="arena-floating-log-head">
                <span>Battle Log</span>
                <button type="button" className="link-btn" onClick={() => setShowFullLog(false)}>
                  Close
                </button>
              </div>
              {combat.log.slice(-7).map((line, i) => (
                <div key={i} className="combat-log-line">
                  {line}
                </div>
              ))}
            </div>
          )}

          {combat.outcome !== 'ongoing' && (
            /* Victory / Defeat Floating Modal Card over Arena */
            <div className="arena-outcome-overlay">
              <div className="combat-outcome arena-outcome-card">
                {combat.outcome === 'victory' && combat.rewards && (
                  <div className="reward-box">
                    <div className="reward-title inline-ic">
                      <Trophy size={18} color="#fbbf24" /> Victory!
                    </div>
                    <div className="reward-stats">
                      <span>+{combat.rewards.exp} EXP</span>
                      <span>+{combat.rewards.gold}G</span>
                      {(combat.rewards.enhanceCores ?? 0) > 0 && (
                        <span style={{ color: '#fbbf24' }}>+{combat.rewards.enhanceCores} Core</span>
                      )}
                      {combat.rewards.leveledUp && <span className="lvl-up-tag">LEVEL UP!</span>}
                    </div>
                    {combat.rewards.liberatedTownName && (
                      <div
                        className="reward-item"
                        style={{ borderColor: '#eab308', background: 'rgba(20, 83, 45, 0.35)' }}
                      >
                        <span className="reward-item-left">
                          <Sparkles size={15} color="#fde047" />
                          <strong>{combat.rewards.liberatedTownName} Liberated!</strong>
                        </span>
                        <span style={{ color: '#fde047', fontWeight: 700 }}>RADIANT</span>
                      </div>
                    )}
                    {combat.rewards.item && (
                      <div
                        className="reward-item"
                        style={{
                          borderColor: RARITY_META[combat.rewards.item.rarity].color,
                          background: RARITY_META[combat.rewards.item.rarity].bg,
                        }}
                      >
                        <span className="reward-item-left">
                          <img
                            src={getItemImage(combat.rewards.item)}
                            alt={combat.rewards.item.name}
                            className="reward-item-img"
                          />
                          <strong>{combat.rewards.item.name}</strong>
                        </span>
                        <span style={{ color: RARITY_META[combat.rewards.item.rarity].color }}>
                          {RARITY_META[combat.rewards.item.rarity].label}
                        </span>
                      </div>
                    )}
                    {combat.rewards.card && (
                      <div
                        className="reward-item card-drop-banner"
                        style={{
                          borderColor: CARD_TIER_META[combat.rewards.card.tier].color,
                          background: CARD_TIER_META[combat.rewards.card.tier].bg,
                        }}
                      >
                        <span className="reward-item-left">
                          {combat.rewards.card.art && (
                            <img
                              src={combat.rewards.card.art}
                              alt={combat.rewards.card.name}
                              className="reward-item-img"
                            />
                          )}
                          <strong className="inline-ic">
                            <Layers size={14} /> {combat.rewards.card.name}
                            {combat.rewards.cardIsNew ? ' (NEW)' : ' (+★)'}
                          </strong>
                        </span>
                        <span
                          style={{
                            color: CARD_TIER_META[combat.rewards.card.tier].color,
                            fontWeight: 800,
                          }}
                        >
                          {combat.rewards.card.tier}
                        </span>
                      </div>
                    )}
                  </div>
                )}
                {combat.outcome === 'defeat' && (
                  <div className="reward-box defeat">
                    <div className="reward-title inline-ic">
                      <Skull size={18} color="#f87171" /> Defeated — Respawned at Solhaven
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: '0.82rem' }}>
                      -1% EXP • HP &amp; MP Restored
                    </p>
                  </div>
                )}
                <button type="button" className="btn primary full" onClick={onClose} autoFocus>
                  Continue
                </button>
              </div>
            </div>
          )}
        </BattleStage>

        {combat.outcome === 'ongoing' && (
          <div className={`arena-hud-bottom ${isAnimating ? 'is-animating' : ''}`}>
            {/* BOTTOM-LEFT: Eggpact-style Compact Translucent Utility Pills */}
            <div className="arena-utility-dock">
              <div className="arena-pill-row">
                <button
                  type="button"
                  className={`arena-ctrl-pill ${combat.autoBattle ? 'active' : ''}`}
                  onClick={onToggleAuto}
                >
                  <Bot size={13} /> {combat.autoBattle ? 'AUTO ON' : 'AUTO'}
                </button>
                {onToggleSpeed && (
                  <button
                    type="button"
                    className={`arena-ctrl-pill ${battleSpeed === 2 ? 'active' : ''}`}
                    onClick={onToggleSpeed}
                    title="Toggle Battle Speed"
                  >
                    <FastForward size={13} /> x{battleSpeed}
                  </button>
                )}
                <button
                  type="button"
                  className="arena-ctrl-pill"
                  onClick={cycleCamera}
                  title="Switch Arena Camera Angle (Diagonal / Tilt / Behind)"
                >
                  <Camera size={13} /> {CAMERA_LABELS[camera]}
                </button>
              </div>

              <div className="arena-pill-row">
                <button
                  type="button"
                  className="arena-ctrl-pill"
                  disabled={isAnimating || player.potions.hp <= 0}
                  onClick={() => onAction({ type: 'potion', kind: 'hp' })}
                >
                  <FlaskConical size={13} color="#f87171" /> HP ({player.potions.hp})
                </button>
                <button
                  type="button"
                  className="arena-ctrl-pill"
                  disabled={isAnimating || player.potions.mp <= 0}
                  onClick={() => onAction({ type: 'potion', kind: 'mp' })}
                >
                  <Droplet size={13} color="#60a5fa" /> MP ({player.potions.mp})
                </button>
                {onOpenStorage && !isDungeon && (
                  <button type="button" className="arena-ctrl-pill" onClick={onOpenStorage}>
                    <Gift size={13} /> Bag
                  </button>
                )}
                <button
                  type="button"
                  className={`arena-ctrl-pill ${showFullLog ? 'active' : ''}`}
                  onClick={() => setShowFullLog((v) => !v)}
                >
                  Log
                </button>
                <button
                  type="button"
                  className="arena-ctrl-pill danger"
                  disabled={isAnimating}
                  onClick={onFlee}
                >
                  <Footprints size={13} /> Flee
                </button>
              </div>
            </div>

            {/* BOTTOM-RIGHT: Tactical Ticker + Hero Portrait & Ornate Skill Orbs */}
            <div className="arena-action-dock">
              <div className="arena-prompt-pill">{latestLog}</div>

              <div className="arena-skill-strip">
                <div
                  className="arena-hero-medallion"
                  style={{ borderColor: cls.color }}
                  title={`${player.name} — ${cls.name} Lv.${player.level}`}
                >
                  <img src={CLASS_AVATAR[player.classId]} alt={cls.name} />
                  <span className="medallion-lvl">{player.level}</span>
                </div>

                <button
                  type="button"
                  className="arena-skill-orb primary-attack"
                  disabled={isAnimating}
                  onClick={() => onAction({ type: 'attack' })}
                  title="Basic Attack (or click directly on the enemy!)"
                >
                  <span className="orb-icon">
                    <Swords size={18} />
                  </span>
                  <span className="orb-name">Attack</span>
                  <span className="orb-cost">Basic</span>
                </button>

                {cls.skills.map((sk) => {
                  const locked = player.level < sk.unlockLevel;
                  const cd = combat.skillCooldowns[sk.id] ?? 0;
                  const rank = getActiveSkillRank(player, sk.id);
                  const scaled = getScaledSkill(sk, rank);
                  const noMp = player.mp < scaled.mpCost;
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      className={`arena-skill-orb ${locked || cd > 0 || noMp ? 'unavailable' : ''}`}
                      disabled={isAnimating || locked || cd > 0 || noMp}
                      title={`${sk.description} (Lv.${rank} • ${Math.round(scaled.multiplier * 100)}% PWR)`}
                      onClick={() => onAction({ type: 'skill', skill: sk })}
                    >
                      <span className="orb-icon">
                        <Sparkles size={16} />
                      </span>
                      <span className="orb-name">{sk.name}</span>
                      <span className="orb-cost">
                        {locked
                          ? `Lv.${sk.unlockLevel}`
                          : cd > 0
                          ? `CD ${cd}`
                          : `${scaled.mpCost} MP`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </ModalDialog>
  );
};

import React, { useEffect, useState } from 'react';
import { FastForward } from 'lucide-react';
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
import { getItemImage } from '../data/artAssets';
import { CARD_TIER_META } from '../data/cardData';
import { CLASSES, RARITY_META } from '../data/worldData';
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
  const cls = CLASSES[player.classId];
  const showBossIntro = false;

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

  return (
    <ModalDialog
      open={Boolean(combat)}
      title={`Battle — ${combat.monster.name} (Lv.${combat.monster.level})`}
      onClose={onClose}
      preventDismiss={combat.outcome === 'ongoing'}
      maxWidth="760px"
    >
      <div className="combat-arena">
        <BattleStage
              biome={combat.monster.biome}
              player={player}
              monster={combat.monster}
              monsterHp={combat.monsterHp}
              monsterMaxHp={combat.monsterMaxHp}
              playerShield={combat.playerShield}
              turn={combat.turn}
              anim={anim}
            />

        {/* Single-line Battle Ticker (expandable on demand — zero text wall!) */}
        <div className="combat-ticker-bar">
          <div className="combat-ticker-text">
            {combat.log[combat.log.length - 1] ?? 'Choose your action!'}
          </div>
          {combat.log.length > 1 && (
            <button
              type="button"
              className="link-btn"
              onClick={() => setShowFullLog((v) => !v)}
            >
              {showFullLog ? 'Hide' : 'Log'}
            </button>
          )}
        </div>
        {showFullLog && (
          <div className="combat-log compact">
            {combat.log.slice(-6).map((line, i) => (
              <div key={i} className="combat-log-line">
                {line}
              </div>
            ))}
          </div>
        )}

        {combat.outcome === 'ongoing' ? (
          <div className="combat-controls">
            <div className="combat-action-row">
              <button
                type="button"
                className="btn primary"
                disabled={isAnimating}
                onClick={() => onAction({ type: 'attack' })}
              >
                <Swords size={15} /> Attack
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
                    className="btn skill"
                    disabled={isAnimating || locked || cd > 0 || noMp}
                    title={`${sk.description} (Lv.${rank} • ${Math.round(scaled.multiplier * 100)}% PWR)`}
                    onClick={() => onAction({ type: 'skill', skill: sk })}
                  >
                    <span className="inline-ic">
                      <Sparkles size={13} /> {sk.name}
                    </span>
                    <small>
                      {locked
                        ? `Lv.${sk.unlockLevel}`
                        : cd > 0
                        ? `CD ${cd}`
                        : `${scaled.mpCost} MP`}
                    </small>
                  </button>
                );
              })}
            </div>

            <div className="combat-utility-row">
              <button
                type="button"
                className="btn subtle"
                disabled={isAnimating || player.potions.hp <= 0}
                onClick={() => onAction({ type: 'potion', kind: 'hp' })}
              >
                <FlaskConical size={14} color="#f87171" /> HP ({player.potions.hp})
              </button>
              <button
                type="button"
                className="btn subtle"
                disabled={isAnimating || player.potions.mp <= 0}
                onClick={() => onAction({ type: 'potion', kind: 'mp' })}
              >
                <Droplet size={14} color="#60a5fa" /> MP ({player.potions.mp})
              </button>
              <button
                type="button"
                className={`btn ${combat.autoBattle ? 'accent' : 'subtle'}`}
                onClick={onToggleAuto}
              >
                <Bot size={14} /> {combat.autoBattle ? 'Auto ON' : 'Auto'}
              </button>
              {onToggleSpeed && (
                <button
                  type="button"
                  className={`btn ${battleSpeed === 2 ? 'accent' : 'subtle'}`}
                  onClick={onToggleSpeed}
                  title="Toggle Battle Speed"
                >
                  <FastForward size={14} /> {battleSpeed}x
                </button>
              )}
              {onOpenStorage && !isDungeon && (
                <button
                  type="button"
                  className="btn subtle"
                  onClick={onOpenStorage}
                >
                  <Gift size={14} /> Bag
                </button>
              )}
              <button
                type="button"
                className="btn danger-outline"
                disabled={isAnimating}
                onClick={onFlee}
              >
                <Footprints size={14} /> Flee
              </button>
            </div>
          </div>
        ) : (
          <div className="combat-outcome">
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
                  <div className="reward-item" style={{ borderColor: '#eab308', background: 'rgba(20, 83, 45, 0.35)' }}>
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
                    <span style={{ color: CARD_TIER_META[combat.rewards.card.tier].color, fontWeight: 800 }}>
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
        )}
      </div>
    </ModalDialog>
  );
};

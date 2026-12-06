import React, { useEffect, useState } from 'react';
import {
  Bot,
  Crown,
  Droplet,
  FlaskConical,
  Footprints,
  Gift,
  Layers,
  Lock,
  Skull,
  Sparkles,
  Swords,
  Trophy,
} from './GameIcons';
import { getItemImage, MONSTER_ART } from '../data/artAssets';
import { CARD_TIER_META } from '../data/cardData';
import { getBossIntro } from '../data/loreData';
import { SETTLEMENT_BY_ID } from '../data/settlementData';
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
  onAction,
  onToggleAuto,
  onFlee,
  onClose,
  isDungeon = false,
  onOpenStorage,
}) => {
  const cls = CLASSES[player.classId];
  const settlementIntro = combat?.liberationSettlementId
    ? SETTLEMENT_BY_ID[combat.liberationSettlementId]
    : null;
  const bossIntro = combat
    ? settlementIntro
      ? {
          epithet: `${settlementIntro.guardianTitle} — ${settlementIntro.name}`,
          quote: settlementIntro.guardianQuote,
        }
      : getBossIntro(combat.monster.id, player.classId, player.currentZone)
    : null;
  const [introDismissedKey, setIntroDismissedKey] = useState<string | null>(null);
  const showBossIntro = Boolean(
    combat &&
      bossIntro &&
      combat.turn === 1 &&
      combat.outcome === 'ongoing' &&
      introDismissedKey !== `${combat.tileKey}_${combat.monster.id}_${combat.monsterMaxHp}`
  );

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
    }, 320);

    return () => window.clearTimeout(timer);
  }, [combat, isAnimating, player.hp, player.mp, player.level, player.potions.hp, cls.skills, onAction]);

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
        {/* CINEMATIC BOSS INTRO CUTSCENE (RACE-REACTIVE DIALOGUE) */}
        {showBossIntro && bossIntro ? (
          <div className="boss-cutscene-panel">
            <div className="boss-cutscene-art-wrap">
              {MONSTER_ART[combat.monster.id] && (
                <img
                  src={MONSTER_ART[combat.monster.id]}
                  alt={combat.monster.name}
                  className="boss-cutscene-img"
                />
              )}
            </div>
            <div className="boss-cutscene-body">
              <div className="boss-cutscene-tag inline-ic">
                <Crown size={14} color="#e6c278" /> {bossIntro.epithet}
              </div>
              <h2 className="boss-cutscene-name">
                {combat.monster.name} <span className="lvl-pill danger">Lv.{combat.monster.level}</span>
              </h2>
              <blockquote className="boss-cutscene-quote">“{bossIntro.quote}”</blockquote>
              <div className="muted small" style={{ marginBottom: 10 }}>
                Addressing {player.name} ({cls.race} • {cls.element})
              </div>
              <button
                type="button"
                className="fantasy-btn gold-primary"
                onClick={() =>
                  setIntroDismissedKey(`${combat.tileKey}_${combat.monster.id}_${combat.monsterMaxHp}`)
                }
                autoFocus
              >
                <Swords size={16} /> DRAW WEAPON — BEGIN BATTLE
              </button>
            </div>
          </div>
        ) : (
          <>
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

        <div className="combat-log compact">
          {combat.log.slice(-5).map((line, i) => (
            <div key={i} className="combat-log-line">
              {line}
            </div>
          ))}
        </div>

        {combat.outcome === 'ongoing' ? (
          <div className="combat-controls">
            <div className="combat-action-row">
              <button
                type="button"
                className="btn primary"
                disabled={isAnimating}
                onClick={() => onAction({ type: 'attack' })}
              >
                <Swords size={15} /> Basic Attack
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
                      {!locked && rank > 1 ? ` Lv.${rank}` : ''}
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
                <FlaskConical size={14} color="#f87171" /> HP Potion ({player.potions.hp})
              </button>
              <button
                type="button"
                className="btn subtle"
                disabled={isAnimating || player.potions.mp <= 0}
                onClick={() => onAction({ type: 'potion', kind: 'mp' })}
              >
                <Droplet size={14} color="#60a5fa" /> MP Potion ({player.potions.mp})
              </button>
              <button
                type="button"
                className={`btn ${combat.autoBattle ? 'accent' : 'subtle'}`}
                onClick={onToggleAuto}
              >
                <Bot size={14} /> Auto-Battle: {combat.autoBattle ? 'ON' : 'OFF'}
              </button>
              {onOpenStorage && (
                <button
                  type="button"
                  className="btn subtle"
                  disabled={isDungeon}
                  title={
                    isDungeon
                      ? 'Personal Storage cannot be opened inside Dungeons'
                      : 'Open Personal Storage (allowed during normal map combat)'
                  }
                  onClick={onOpenStorage}
                >
                  {isDungeon ? <Lock size={14} /> : <Gift size={14} />}{' '}
                  {isDungeon ? 'Storage (Locked)' : 'Storage'}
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
                  <span>+{combat.rewards.gold} Gold</span>
                  {(combat.rewards.enhanceCores ?? 0) > 0 && (
                    <span style={{ color: '#fbbf24' }}>+{combat.rewards.enhanceCores} Enhancement Core</span>
                  )}
                  {combat.rewards.leveledUp && <span className="lvl-up-tag">LEVEL UP!</span>}
                </div>
                {combat.rewards.liberatedTownName && (
                  <div className="reward-item" style={{ borderColor: '#eab308', background: 'rgba(20, 83, 45, 0.35)' }}>
                    <span className="reward-item-left">
                      <Sparkles size={15} color="#fde047" />
                      <strong>TOWN LIBERATED: {combat.rewards.liberatedTownName} shines in morning light!</strong>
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
                      [{RARITY_META[combat.rewards.item.rarity].label}]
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
                        <Layers size={14} /> Card Drop: {combat.rewards.card.name}
                        {combat.rewards.cardIsNew ? ' (NEW!)' : ' (Star Up!)'}
                      </strong>
                    </span>
                    <span style={{ color: CARD_TIER_META[combat.rewards.card.tier].color, fontWeight: 800 }}>
                      [{combat.rewards.card.tier}]
                    </span>
                  </div>
                )}
              </div>
            )}
            {combat.outcome === 'defeat' && (
              <div className="reward-box defeat">
                <div className="reward-title inline-ic">
                  <Skull size={18} color="#f87171" /> Defeated — Auto-Respawned at Solhaven Sanctuary
                </div>
                <p>
                  Lost 1% EXP of current level (no de-level, no gold or item loss). Respawned immediately with 100% HP &amp; MP (no invulnerability window).
                </p>
              </div>
            )}
            <button type="button" className="btn primary full" onClick={onClose} autoFocus>
              Return to World Map
            </button>
          </div>
        )}
          </>
        )}
      </div>
    </ModalDialog>
  );
};

import React from 'react';
import {
  BedDouble,
  CheckCircle2,
  CloudFog,
  Coins,
  Compass,
  Crown,
  Gift,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Ticket,
  Zap,
} from './GameIcons';
import { MAP_FEATURE_ART, MONSTER_ART } from '../data/artAssets';
import {
  ANCIENT_SETTLEMENTS,
  computeSettlementBonuses,
  SettlementDefinition,
  SettlementShopItem,
} from '../data/settlementData';
import { BIOME_META, RARITY_META } from '../data/worldData';
import { PlayerState } from '../types/game';
import { ModalDialog } from './ModalDialog';

interface SettlementModalProps {
  open: boolean;
  settlement: SettlementDefinition | null;
  player: PlayerState;
  todayKey: string;
  onClose: () => void;
  onChallengeLiberation: (settlement: SettlementDefinition) => void;
  onRestAtTown: (settlement: SettlementDefinition) => void;
  onBuySettlementItem: (settlement: SettlementDefinition, item: SettlementShopItem) => void;
  onOpenMarket?: () => void;
}

export const SettlementModal: React.FC<SettlementModalProps> = ({
  open,
  settlement,
  player,
  todayKey,
  onClose,
  onChallengeLiberation,
  onRestAtTown,
  onBuySettlementItem,
  onOpenMarket,
}) => {
  if (!settlement) return null;

  const zoneLiberated = player.liberatedSettlements?.[player.currentZone] ?? [];
  const isLiberated = zoneLiberated.includes(settlement.id);
  const totalBonus = computeSettlementBonuses(zoneLiberated);
  const biome = BIOME_META[settlement.biome];
  const reqStamina = 10;
  const scaledLevel = settlement.level + (player.currentZone - 1) * 25;

  return (
    <ModalDialog
      open={open}
      title={`${settlement.name} — ${settlement.category}`}
      onClose={onClose}
      maxWidth="760px"
    >
      <div className="settlement-modal-wrap">
        {/* HERO BANNER: SHROUDED IN CREEPING DUSK vs LIBERATED & RADIANT */}
        <div className={`settlement-hero-card ${isLiberated ? 'radiant' : 'shrouded'}`}>
          <div className="settlement-art-wrap">
            <img
              src={isLiberated ? MAP_FEATURE_ART.settlementRadiant : MAP_FEATURE_ART.settlementShrouded}
              alt={settlement.name}
              className="settlement-hero-img"
            />
            <span className={`settlement-state-pill ${isLiberated ? 'radiant' : 'shrouded'}`}>
              {isLiberated ? (
                <span className="inline-ic"><Sun size={12} /> LIBERATED &amp; RADIANT</span>
              ) : (
                <span className="inline-ic"><CloudFog size={12} /> SHROUDED IN DUSK</span>
              )}
            </span>
          </div>

          <div className="settlement-hero-info">
            <div className="lore-tags-row">
              <span className="lore-chip inline-ic"><Compass size={12} /> {biome.name}</span>
              <span className="lore-chip inline-ic"><Crown size={12} /> {settlement.category}</span>
              <span className="lore-chip">Lv.{scaledLevel}</span>
            </div>

            <div className="settlement-npc-line">
              <strong>{settlement.npcName}</strong>{' '}
              <span className="muted small">({settlement.npcRole})</span>
            </div>

            <p className="settlement-story-text">
              {isLiberated ? settlement.liberatedStory : settlement.shroudedStory}
            </p>

            <div className={`settlement-blessing-box ${isLiberated ? 'active' : ''}`}>
              <div className="inline-ic" style={{ justifyContent: 'space-between', width: '100%' }}>
                <span className="inline-ic">
                  <Sparkles size={13} /> <strong>{settlement.blessingName}</strong>
                </span>
                <span className={`status-pill ${isLiberated ? 'done' : ''}`}>
                  {isLiberated ? 'ACTIVE BLESSING' : 'UNLOCKS ON LIBERATION'}
                </span>
              </div>
              <div className="muted small" style={{ marginTop: 3 }}>
                {settlement.blessingDesc}
              </div>
            </div>
          </div>
        </div>

        {/* BODY: LIBERATION CHALLENGE OR PROSPEROUS TOWN SERVICES */}
        {!isLiberated ? (
          <div className="settlement-liberation-panel">
            <div className="settlement-guardian-row">
              <img
                src={MONSTER_ART[settlement.guardianMonsterId] ?? MONSTER_ART.goblin}
                alt={settlement.guardianName}
                className="settlement-guardian-img"
              />
              <div style={{ flex: 1 }}>
                <div className="inline-ic">
                  <span className="skill-type-tag active">DUSK WARDEN</span>
                  <strong>{settlement.guardianName}</strong>
                  <span className="skill-rank-pill">Lv.{scaledLevel}</span>
                </div>
                <div className="muted small" style={{ marginTop: 2 }}>{settlement.guardianTitle}</div>
                <blockquote className="settlement-quote">“{settlement.guardianQuote}”</blockquote>
              </div>
            </div>

            <div className="settlement-reward-strip">
              <span className="inline-ic">
                <Gift size={13} /> <strong>Liberation Rewards:</strong>
              </span>
              <span>+{settlement.liberationReward.exp * player.currentZone} EXP</span>
              <span className="gold-text">+{settlement.liberationReward.gold * player.currentZone}G</span>
              <span>+{settlement.liberationReward.tickets} Summon Ticket(s)</span>
              <span>Permanent Blessing + Town Market + Fast Travel</span>
            </div>

            <div className="settlement-action-foot">
              <span className="muted small inline-ic">
                <Zap size={13} /> Cost: {reqStamina} Stamina (You have {player.stamina}/{player.maxStamina} STA)
              </span>
              <button
                type="button"
                className="fantasy-btn gold-primary"
                disabled={player.stamina < reqStamina}
                onClick={() => onChallengeLiberation(settlement)}
              >
                <Swords size={16} />
                <span>LIBERATE {settlement.shortName} ({reqStamina} STA)</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="settlement-services-wrap">
            <div className="settlement-service-bar">
              <div>
                <h3 className="inline-ic" style={{ margin: '0 0 2px' }}>
                  <BedDouble size={15} /> Town Hearth &amp; Waypoint Active
                </h3>
                <p className="muted small" style={{ margin: 0 }}>
                  You can now fast-travel to {settlement.name} anytime and rest for free beneath its sunlit lantern.
                </p>
              </div>
              <button
                type="button"
                className="btn primary"
                onClick={() => onRestAtTown(settlement)}
              >
                <Sparkles size={14} /> Rest &amp; Restore HP/MP (Free)
              </button>
            </div>

            <h4 className="inline-ic" style={{ margin: '12px 0 8px' }}>
              <Coins size={14} /> {settlement.name} Specialty Market{' '}
              {onOpenMarket && (
                <button
                  type="button"
                  className="btn xs primary"
                  style={{ marginLeft: 8 }}
                  onClick={onOpenMarket}
                >
                  Central Market (ตลาดกลาง)
                </button>
              )}
              <span className="gold-text" style={{ marginLeft: 'auto' }}>{player.gold}G</span>
            </h4>
            <div className="forge-recipe-list">
              {settlement.shopItems.map((item) => {
                const dailyKey = `${settlement.id}:${item.id}`;
                const usedToday =
                  item.kind === 'daily_stamina' && player.settlementDailyUsed?.[dailyKey] === todayKey;
                const cantAfford = player.gold < item.price;
                const fullSta = item.kind === 'daily_stamina' && player.stamina >= player.maxStamina;
                const disabled = usedToday || cantAfford || fullSta;

                return (
                  <div key={item.id} className="forge-recipe-card">
                    <div>
                      <div className="inline-ic">
                        {item.kind === 'ticket' ? (
                          <Ticket size={14} />
                        ) : item.kind === 'daily_stamina' ? (
                          <Zap size={14} />
                        ) : (
                          <Shield size={14} />
                        )}
                        <strong
                          style={
                            item.gearRarity ? { color: RARITY_META[item.gearRarity].color } : undefined
                          }
                        >
                          {item.label}
                        </strong>
                      </div>
                      <div className="muted small" style={{ marginTop: 2 }}>{item.desc}</div>
                    </div>
                    <button
                      type="button"
                      className={`btn xs ${disabled ? 'subtle' : 'accent'}`}
                      disabled={disabled}
                      onClick={() => onBuySettlementItem(settlement, item)}
                    >
                      {usedToday ? (
                        <span className="inline-ic"><CheckCircle2 size={12} /> Used Today</span>
                      ) : fullSta ? (
                        'STA Full'
                      ) : item.price === 0 ? (
                        'Claim Free'
                      ) : (
                        `Buy (${item.price}G)`
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* REALM PROSPERITY SUMMARY BAR (X / 12 TOWNS) */}
        <div className="settlement-progress-footer">
          <div className="inline-ic">
            <Sun size={15} />
            <strong>
              Ilyria Dawn Progress: {totalBonus.liberatedCount} / {ANCIENT_SETTLEMENTS.length} Ancient Towns Liberated
            </strong>
          </div>
          <div className="sets-active-totals">
            {totalBonus.atkPct > 0 && <span className="set-bonus-pill active">+{totalBonus.atkPct}% ATK</span>}
            {totalBonus.defPct > 0 && <span className="set-bonus-pill active">+{totalBonus.defPct}% DEF</span>}
            {totalBonus.hp > 0 && <span className="set-bonus-pill active">+{totalBonus.hp} HP</span>}
            {totalBonus.crit > 0 && <span className="set-bonus-pill active">+{totalBonus.crit}% CRIT</span>}
            {totalBonus.expPct > 0 && <span className="set-bonus-pill active">+{totalBonus.expPct}% EXP</span>}
            {totalBonus.goldPct > 0 && <span className="set-bonus-pill active">+{totalBonus.goldPct}% Gold</span>}
            {totalBonus.skillDmgPct > 0 && (
              <span className="set-bonus-pill active">+{totalBonus.skillDmgPct}% Skill</span>
            )}
            {totalBonus.liberatedCount === 0 && (
              <span className="muted small">Liberate towns to stack permanent realm-wide blessings</span>
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
};

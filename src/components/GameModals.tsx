import React, { useState } from 'react';
import {
  BedDouble,
  BookOpen,
  Castle,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Dices,
  Dna,
  Droplet,
  Flag,
  FlaskConical,
  Gem,
  Gift,
  Hammer,
  Heart,
  Lock,
  MapPin,
  ScrollText,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Zap,
} from './GameIcons';
import { CLASS_AVATAR, getItemImage, MONSTER_ART } from '../data/artAssets';
import {
  CLASSES,
  ELEMENTAL_STONE_META,
  ForgeRecipe,
  getZoneMeta,
  MONSTERS,
  QUESTS,
  RARITY_META,
  REQUIRED_ZONE_BOSS_IDS,
  RESOURCE_TEMPLATES,
} from '../data/worldData';
import {
  computeDerivedStats,
  enhanceCost,
  enhanceMaterialCost,
  enhanceSuccessRate,
  getActiveSkillRank,
  getEnhancedValue,
  getPassiveRank,
  getScaledSkill,
  getZoneRequirements,
  MAX_ENHANCE_LEVEL,
  MAX_SKILL_RANK,
} from '../engine/gameLogic';
import { ClassId, EquipSlot, Item, PlayerState, Stats } from '../types/game';
import { ModalDialog } from './ModalDialog';

/* ================= INVENTORY & EQUIPMENT MODAL (VISUAL RPG GRID) ================= */
interface InventoryModalProps {
  open: boolean;
  player: PlayerState;
  inTown: boolean;
  onClose: () => void;
  onEquip: (item: Item) => void;
  onUnequip: (slot: EquipSlot) => void;
  onSell: (item: Item) => void;
  onEnhance: (slot: EquipSlot) => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  open,
  player,
  inTown,
  onClose,
  onEquip,
  onUnequip,
  onSell,
  onEnhance,
}) => {
  const derived = computeDerivedStats(player);
  const cls = CLASSES[player.classId];
  const [selected, setSelected] = useState<{ source: 'equipped' | 'bag'; item: Item } | null>(null);

  const activeSelection = (() => {
    if (!selected) {
      const firstEq =
        player.equipment.weapon ??
        player.equipment.armor ??
        player.equipment.ring ??
        player.equipment.necklace;
      if (firstEq) return { source: 'equipped' as const, item: firstEq };
      if (player.inventory[0]) return { source: 'bag' as const, item: player.inventory[0] };
      return null;
    }
    if (selected.source === 'equipped') {
      const found = player.equipment[selected.item.slot];
      if (found && found.id === selected.item.id) return { source: 'equipped' as const, item: found };
      return null;
    }
    const inBag = player.inventory.find((i) => i.id === selected.item.id);
    return inBag ? { source: 'bag' as const, item: inBag } : null;
  })();

  const slotMeta: Array<{ slot: EquipSlot; label: string; icon: React.ReactNode }> = [
    { slot: 'weapon', label: 'Weapon', icon: <Swords size={22} /> },
    { slot: 'armor', label: 'Armor', icon: <Shield size={22} /> },
    { slot: 'ring', label: 'Ring', icon: <Gem size={22} /> },
    { slot: 'necklace', label: 'Necklace', icon: <Sparkles size={22} /> },
  ];

  const totalSlots = Math.max(12, Math.ceil(player.inventory.length / 4) * 4);
  const bagSlots = Array.from({ length: totalSlots }, (_, idx) => player.inventory[idx] ?? null);

  return (
    <ModalDialog open={open} title="Inventory & Equipment" onClose={onClose} maxWidth="820px">
      <div className="rpg-inv-grid">
        <div className="paperdoll-panel">
          <div className="paperdoll-hero">
            <img
              src={CLASS_AVATAR[player.classId]}
              alt={cls.name}
              className="paperdoll-avatar"
              style={{ borderColor: cls.color }}
            />
            <div className="paperdoll-caption">
              <strong>{player.name}</strong>
              <span className="lvl-pill">Lv.{player.level}</span>
            </div>
            <div className="muted small">{cls.race}</div>
          </div>

          <div className="equip-slot-row">
            {slotMeta.map(({ slot, label, icon }) => {
              const item = player.equipment[slot];
              const rar = item ? RARITY_META[item.rarity] : null;
              const isSelected = activeSelection?.source === 'equipped' && activeSelection.item.slot === slot;
              const stoneMeta =
                item?.slot === 'weapon' && item.imbuedStone
                  ? ELEMENTAL_STONE_META[item.imbuedStone.element]
                  : null;
              return (
                <button
                  key={slot}
                  type="button"
                  className={`item-tile equip-tile ${isSelected ? 'selected' : ''} ${!item ? 'empty' : ''}`}
                  style={
                    stoneMeta
                      ? {
                          borderColor: stoneMeta.color,
                          boxShadow: isSelected
                            ? `0 0 0 2px #fff, 0 0 18px ${stoneMeta.glow}`
                            : `0 0 14px ${stoneMeta.glow}`,
                        }
                      : rar
                      ? {
                          borderColor: rar.color,
                          boxShadow: isSelected ? `0 0 0 2px #fff, 0 0 18px ${rar.color}88` : `0 0 12px ${rar.color}44`,
                        }
                      : undefined
                  }
                  onClick={() => item && setSelected({ source: 'equipped', item })}
                  title={item ? item.name : `${label} (Empty)`}
                >
                  {item ? (
                    <>
                      <img src={getItemImage(item)} alt={item.name} className="item-tile-img" />
                      {item.enhanceLevel > 0 && <span className="enhance-tag">+{item.enhanceLevel}</span>}
                      <span className="slot-mini-tag">{label}</span>
                    </>
                  ) : (
                    <>
                      <span className="empty-slot-icon">{icon}</span>
                      <span className="slot-mini-tag">{label}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div className="compact-stat-pills">
            <span className="inline-ic"><Swords size={12} color="#f87171" /> {derived.atk}</span>
            <span className="inline-ic"><Shield size={12} color="#60a5fa" /> {derived.def}</span>
            <span className="inline-ic"><Heart size={12} color="#4ade80" /> {derived.maxHp}</span>
            <span className="inline-ic"><Zap size={12} color="#fbbf24" /> {derived.critChance}%</span>
            <span className="gold-text inline-ic"><Coins size={12} /> {player.gold}</span>
            <span className="inline-ic" title="Enhancement Cores (Drops from Bosses & Dungeons only)">
              <Hammer size={12} color="#fbbf24" /> Cores: {player.materials['enhance_core'] ?? 0}
            </span>
          </div>
        </div>

        <div className="backpack-panel">
          <div className="panel-subhead">
            <span>Backpack ({player.inventory.length})</span>
            <span className="muted small">Click any item to inspect</span>
          </div>

          <div className="bag-icon-grid">
            {bagSlots.map((item, idx) => {
              if (!item) {
                return <div key={`empty_${idx}`} className="item-tile empty" />;
              }
              const rar = RARITY_META[item.rarity];
              const isSelected = activeSelection?.source === 'bag' && activeSelection.item.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`item-tile ${isSelected ? 'selected' : ''}`}
                  style={{
                    borderColor: rar.color,
                    boxShadow: isSelected ? `0 0 0 2px #fff, 0 0 16px ${rar.color}88` : `inset 0 0 12px ${rar.color}33`,
                  }}
                  onClick={() => setSelected({ source: 'bag', item })}
                  title={item.name}
                >
                  <img src={getItemImage(item)} alt={item.name} className="item-tile-img" />
                  {item.enhanceLevel > 0 && <span className="enhance-tag">+{item.enhanceLevel}</span>}
                  <span className="lvl-mini-tag">Lv.{item.levelReq}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {activeSelection && (() => {
        const { item, source } = activeSelection;
        const rar = RARITY_META[item.rarity];
        const cost = enhanceCost(item);
        const matCost = enhanceMaterialCost(item.enhanceLevel);
        const coresOwned = player.materials['enhance_core'] ?? 0;
        const rate = enhanceSuccessRate(item.enhanceLevel);
        const canEquip = player.level >= item.levelReq;

        return (
          <div
            className="item-inspector-bar"
            style={{ borderColor: rar.color, background: `linear-gradient(90deg, ${rar.bg}, rgba(15,23,42,0.92))` }}
          >
            <img src={getItemImage(item)} alt={item.name} className="inspector-thumb" style={{ borderColor: rar.color }} />
            <div className="inspector-meta">
              <div className="inspector-title-row">
                <strong style={{ color: rar.color }}>
                  {item.name}
                  {item.enhanceLevel > 0 ? ` +${item.enhanceLevel}` : ''}
                </strong>
                <span className="rarity-pill" style={{ color: rar.color, borderColor: rar.color }}>
                  {rar.label}
                </span>
                <span className="muted small">Req Lv.{item.levelReq}</span>
              </div>
              <div className="inspector-stat-row">
                {item.atkBonus > 0 && (
                  <span className="stat-chip inline-ic">
                    <Swords size={11} color="#f87171" /> ATK +{getEnhancedValue(item.atkBonus, item.enhanceLevel)}
                  </span>
                )}
                {item.defBonus > 0 && (
                  <span className="stat-chip inline-ic">
                    <Shield size={11} color="#60a5fa" /> DEF +{getEnhancedValue(item.defBonus, item.enhanceLevel)}
                  </span>
                )}
                {item.hpBonus > 0 && (
                  <span className="stat-chip inline-ic">
                    <Heart size={11} color="#4ade80" /> HP +{item.hpBonus}
                  </span>
                )}
                {item.critBonus > 0 && (
                  <span className="stat-chip inline-ic">
                    <Zap size={11} color="#fbbf24" /> CRIT +{item.critBonus}%
                  </span>
                )}
                {item.fixedStats &&
                  Object.entries(item.fixedStats).map(([k, v]) => (
                    <span key={`fix_${k}`} className="stat-chip">
                      {k.toUpperCase()} +{v}
                    </span>
                  ))}
                {item.randomStats &&
                  Object.entries(item.randomStats).map(([k, v]) => (
                    <span key={`rnd_${k}`} className="stat-chip" style={{ borderColor: '#38bdf8' }}>
                      {k.toUpperCase()} +{v} (Rnd)
                    </span>
                  ))}
                {item.imbuedStone && (
                  <span
                    className="stat-chip"
                    style={{
                      borderColor: ELEMENTAL_STONE_META[item.imbuedStone.element].color,
                      color: ELEMENTAL_STONE_META[item.imbuedStone.element].color,
                    }}
                  >
                    {ELEMENTAL_STONE_META[item.imbuedStone.element].nameTh} ({item.imbuedStone.usesLeft}/
                    {item.imbuedStone.maxUses})
                  </span>
                )}
              </div>
            </div>
            <div className="inspector-actions">
              {source === 'equipped' ? (
                <>
                  <button
                    type="button"
                    className="btn xs accent"
                    disabled={
                      !inTown ||
                      item.enhanceLevel >= MAX_ENHANCE_LEVEL ||
                      player.gold < cost ||
                      coresOwned < matCost
                    }
                    title={
                      inTown
                        ? `Max +${MAX_ENHANCE_LEVEL} • Rate: ${rate}% • Fail: -1 Lv (No break) • Needs ${matCost} Enhancement Core (Have ${coresOwned})`
                        : 'Return to Solhaven Sanctuary to enhance'
                    }
                    onClick={() => onEnhance(item.slot)}
                  >
                    <Hammer size={12} />{' '}
                    {item.enhanceLevel >= MAX_ENHANCE_LEVEL
                      ? `MAX (+${MAX_ENHANCE_LEVEL})`
                      : `+${item.enhanceLevel + 1} (${cost}G • ${matCost} Core • ${rate}%)`}
                  </button>
                  <button type="button" className="btn xs subtle" onClick={() => onUnequip(item.slot)}>
                    Unequip
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn xs primary"
                    disabled={!canEquip}
                    onClick={() => {
                      onEquip(item);
                      setSelected({ source: 'equipped', item });
                    }}
                  >
                    Equip
                  </button>
                  <button
                    type="button"
                    className="btn xs subtle"
                    disabled={!inTown}
                    title={inTown ? `Sell for ${item.value} Gold` : 'Return to Solhaven Sanctuary to sell'}
                    onClick={() => {
                      onSell(item);
                      setSelected(null);
                    }}
                  >
                    <Coins size={12} /> Sell ({item.value}G)
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })()}
    </ModalDialog>
  );
};

/* ================= TOWN SHOP, DAILY SUPPLY & KHAZ-AETHER FORGE MODAL ================= */
interface TownModalProps {
  open: boolean;
  player: PlayerState;
  dailyAvailable: boolean;
  elixirsLeftToday: number;
  recipes: ForgeRecipe[];
  onClose: () => void;
  onRest: () => void;
  onClaimDaily: () => void;
  onBuyPotion: (kind: 'hp' | 'mp') => void;
  onBuyStaminaElixir: () => void;
  onBuyMysteryBox: () => void;
  onCraftRecipe: (recipe: ForgeRecipe) => void;
  onOpenInventory: () => void;
  onOpenQuests: () => void;
  onOpenMarket?: () => void;
  onOpenMine?: () => void;
}

export const TownModal: React.FC<TownModalProps> = ({
  open,
  player,
  dailyAvailable,
  elixirsLeftToday,
  recipes,
  onClose,
  onRest,
  onClaimDaily,
  onBuyPotion,
  onBuyStaminaElixir,
  onBuyMysteryBox,
  onCraftRecipe,
  onOpenInventory,
  onOpenQuests,
  onOpenMarket,
  onOpenMine,
}) => {
  const [townTab, setTownTab] = useState<'services' | 'forge'>('services');
  const boxCost = Math.round(90 + player.level * 35);

  return (
    <ModalDialog open={open} title="Solhaven Sanctuary — Citadel & Khaz-Aether Forge" onClose={onClose} maxWidth="720px">
      <div className="card-modal-top" style={{ marginBottom: 12 }}>
        <div className="tab-switcher">
          <button
            type="button"
            className={`tab-btn inline-ic ${townTab === 'services' ? 'active' : ''}`}
            onClick={() => setTownTab('services')}
          >
            <Castle size={14} /> Citadel Services
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${townTab === 'forge' ? 'active' : ''}`}
            onClick={() => setTownTab('forge')}
          >
            <Hammer size={14} /> Regional Relic Forge ({recipes.length})
          </button>
        </div>
        <span className="gold-text inline-ic">
          <Coins size={14} /> {player.gold}G • STA {player.stamina}/{player.maxStamina} • Keys: {player.bossSealKeys ?? 0}
        </span>
      </div>

      {townTab === 'services' ? (
        <div className="town-grid">
          <div className="town-card" style={{ borderColor: dailyAvailable ? '#e6c278' : undefined }}>
            <h3 className="inline-ic"><Gift size={16} color="#e6c278" /> Daily Aether Supply</h3>
            <p>Claim once per day: <strong>+1 Boss Seal Key</strong> (unlocks Regional Dungeons), Full STA, +2 Tickets, +{500 * player.currentZone}G &amp; +14% EXP!</p>
            <button
              type="button"
              className={`btn full ${dailyAvailable ? 'accent' : 'subtle'}`}
              disabled={!dailyAvailable}
              onClick={onClaimDaily}
            >
              <Sparkles size={15} /> {dailyAvailable ? 'Claim Daily Supply (+1 Key)' : 'Claimed Today — Return Tomorrow'}
            </button>
          </div>

          <div className="town-card">
            <h3 className="inline-ic"><BedDouble size={16} color="#60a5fa" /> Dawnlight Inn</h3>
            <p>Rest beneath the Aether spire to restore 100% HP and MP free of charge.</p>
            <button type="button" className="btn primary full" onClick={onRest}>
              <Sparkles size={15} /> Rest & Full Restore (Free)
            </button>
          </div>

          <div className="town-card">
            <h3 className="inline-ic"><FlaskConical size={16} color="#f87171" /> Mira’s Apothecary</h3>
            <p>Stock up on restoration elixirs and Stamina draughts for deep expeditions.</p>
            <div className="town-btn-col">
              <button
                type="button"
                className="btn subtle full"
                disabled={player.gold < 25}
                onClick={() => onBuyPotion('hp')}
              >
                <FlaskConical size={14} color="#f87171" /> Buy HP Potion (+1) — 25G (Owned: {player.potions.hp})
              </button>
              <button
                type="button"
                className="btn subtle full"
                disabled={player.gold < 20}
                onClick={() => onBuyPotion('mp')}
              >
                <Droplet size={14} color="#60a5fa" /> Buy MP Potion (+1) — 20G (Owned: {player.potions.mp})
              </button>
              <button
                type="button"
                className="btn subtle full"
                disabled={elixirsLeftToday <= 0 || player.gold < 60 || player.stamina >= player.maxStamina}
                onClick={onBuyStaminaElixir}
              >
                <Zap size={14} color="#4ade80" /> Stamina Elixir (+35 STA) — 60G ({elixirsLeftToday}/2 left today)
              </button>
            </div>
          </div>

          <div className="town-card">
            <h3 className="inline-ic"><Dices size={16} color="#fbbf24" /> Relic Chest & Quests</h3>
            <p>Roll random gear, enhance items, or check the Solhaven Quest Board.</p>
            <div className="town-btn-col">
              <button
                type="button"
                className="btn accent full"
                disabled={player.gold < boxCost}
                onClick={onBuyMysteryBox}
              >
                <Dices size={14} /> Open Relic Chest ({boxCost}G)
              </button>
              <button type="button" className="btn subtle full" onClick={onOpenInventory}>
                <Hammer size={14} /> Enhance (+5 Max) &amp; Sell Gear
              </button>
              {onOpenMine && (
                <button type="button" className="btn subtle full" onClick={onOpenMine}>
                  <Gem size={14} /> Blacksmith Elemental Imbue &amp; Mine
                </button>
              )}
              {onOpenMarket && (
                <button type="button" className="btn subtle full" onClick={onOpenMarket}>
                  <Coins size={14} /> Merchant NPC — Central Market
                </button>
              )}
              <button type="button" className="btn subtle full" onClick={onOpenQuests}>
                <ScrollText size={14} /> Open Quest Board
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="forge-recipe-list">
          {recipes.map((rec) => {
            const rar = RARITY_META[rec.rarity];
            const hasGold = player.gold >= rec.goldCost;
            const hasMats = Object.entries(rec.materials).every(
              ([matId, req]) => (player.materials?.[matId] ?? 0) >= req
            );
            const canCraft = hasGold && hasMats;
            return (
              <div key={rec.id} className="forge-recipe-card" style={{ borderLeft: `3px solid ${rar.color}` }}>
                <div className="forge-recipe-info">
                  <div className="inline-ic">
                    <strong style={{ color: rar.color }}>{rec.name}</strong>
                    <span className="rarity-pill" style={{ color: rar.color, borderColor: rar.color }}>
                      {rar.label}
                    </span>
                    <span className="muted small">Req Lv.{rec.levelReq}</span>
                  </div>
                  <div className="item-stats" style={{ marginTop: 4 }}>
                    {rec.atkBonus > 0 && <span>ATK +{rec.atkBonus}</span>}
                    {rec.defBonus > 0 && <span>DEF +{rec.defBonus}</span>}
                    {rec.hpBonus > 0 && <span>HP +{rec.hpBonus}</span>}
                    {rec.critBonus > 0 && <span>CRIT +{rec.critBonus}%</span>}
                  </div>
                  <div className="forge-mat-row">
                    {Object.entries(rec.materials).map(([matId, req]) => {
                      const have = player.materials?.[matId] ?? 0;
                      const matName = RESOURCE_TEMPLATES[matId]?.name ?? matId;
                      return (
                        <span key={matId} className={`mat-pill ${have >= req ? 'ok' : 'missing'}`}>
                          {matName}: {have}/{req}
                        </span>
                      );
                    })}
                    <span className={`mat-pill ${hasGold ? 'ok' : 'missing'}`}>
                      Gold: {rec.goldCost}G
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn xs primary"
                  disabled={!canCraft}
                  onClick={() => onCraftRecipe(rec)}
                >
                  <Hammer size={13} /> Forge
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ModalDialog>
  );
};

/* ================= QUESTS MODAL ================= */
interface QuestModalProps {
  open: boolean;
  player: PlayerState;
  onClose: () => void;
  onAcceptQuest: (questId: string) => void;
  onTurnInQuest: (questId: string) => void;
}

export const QuestModal: React.FC<QuestModalProps> = ({
  open,
  player,
  onClose,
  onAcceptQuest,
  onTurnInQuest,
}) => {
  return (
    <ModalDialog open={open} title="Solhaven Quest Board" onClose={onClose} maxWidth="680px">
      <div className="quest-list">
        {QUESTS.filter((q) => !q.classReq || q.classReq === player.classId).map((q) => {
          const active = player.quests.find((aq) => aq.questId === q.id);
          const locked = player.level < q.levelReq;

          return (
            <div key={q.id} className={`quest-card ${active?.turnedIn ? 'done' : ''}`}>
              <div className="quest-head">
                <div>
                  <span className={`quest-tag ${q.classReq ? 'lineage' : q.isMain ? 'main' : 'side'}`}>
                    {q.classReq ? 'LINEAGE' : q.isMain ? 'MAIN' : 'SIDE'}
                  </span>{' '}
                  <strong>{q.title}</strong>
                </div>
                <span className="quest-lvl">Req Lv.{q.levelReq}</span>
              </div>
              <p className="quest-desc">{q.description}</p>
              <div className="quest-meta">
                <span>Issuer: {q.giver}</span>
                <span>
                  Rewards: +{q.rewardExp} EXP • +{q.rewardGold}G
                  {q.rewardItemRarity ? ` • ${q.rewardItemRarity.toUpperCase()} Gear` : ''}
                </span>
              </div>
              <div className="quest-foot">
                {active?.turnedIn ? (
                  <span className="status-pill done inline-ic">
                    <CheckCircle2 size={14} /> Completed & Claimed
                  </span>
                ) : active ? (
                  <>
                    <span className="status-pill active">
                      Progress: {active.progress} / {q.targetCount}
                    </span>
                    {active.completed && (
                      <button
                        type="button"
                        className="btn xs accent"
                        onClick={() => onTurnInQuest(q.id)}
                      >
                        <Gift size={13} /> Claim Reward
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn xs primary"
                    disabled={locked}
                    onClick={() => onAcceptQuest(q.id)}
                  >
                    {locked ? (
                      <span className="inline-ic"><Lock size={12} /> Requires Lv.{q.levelReq}</span>
                    ) : (
                      'Accept Quest'
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ModalDialog>
  );
};

/* ================= CHARACTER STATS, RACE & LORE MODAL ================= */
interface CharacterModalProps {
  open: boolean;
  player: PlayerState;
  onClose: () => void;
  onAllocateStat: (stat: keyof Stats) => void;
  onResetStats?: () => void;
  onUpgradeSkill: (skillKey: string) => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({
  open,
  player,
  onClose,
  onAllocateStat,
  onResetStats,
  onUpgradeSkill,
}) => {
  const cls = CLASSES[player.classId];
  const derived = computeDerivedStats(player);
  const skillPoints = player.skillPoints ?? 2;
  const passiveRank = getPassiveRank(player);
  const passivePowerPct = Math.round((1 + (passiveRank - 1) * 0.25) * 100);

  return (
    <ModalDialog open={open} title={`Hero Profile — ${player.name}`} onClose={onClose} maxWidth="780px">
      <div className="char-visual-layout">
        <div className="hero-portrait-card">
          <div className="hero-portrait-frame" style={{ borderColor: cls.color }}>
            <img src={CLASS_AVATAR[player.classId]} alt={cls.name} className="hero-portrait-img" />
            <span className="hero-lvl-badge">Lv.{player.level}</span>
          </div>
          <div className="hero-identity">
            <h2>{player.name}</h2>
            <div className="hero-class-tag" style={{ color: cls.color }}>
              {cls.name} • {cls.race}
            </div>
            <div className="muted small">{cls.faction}</div>
          </div>

          <div className="hero-combat-pills">
            <div className="hero-pill">
              <span className="muted small">ATK</span>
              <strong className="inline-ic center"><Swords size={13} color="#f87171" /> {derived.atk}</strong>
            </div>
            <div className="hero-pill">
              <span className="muted small">DEF</span>
              <strong className="inline-ic center"><Shield size={13} color="#60a5fa" /> {derived.def}</strong>
            </div>
            <div className="hero-pill">
              <span className="muted small">CRIT</span>
              <strong className="inline-ic center"><Zap size={13} color="#fbbf24" /> {derived.critChance}%</strong>
            </div>
            <div className="hero-pill">
              <span className="muted small">KILLS</span>
              <strong className="inline-ic center"><Skull size={13} color="#cbd5e1" /> {player.killsTotal}</strong>
            </div>
          </div>
        </div>

        <div className="hero-details-col">
          <div className="stat-panel">
            <h3>
              Attributes (Job Lv.{player.jobLevel ?? 1})
              {player.statPoints > 0 && (
                <span className="points-badge">+{player.statPoints} pts</span>
              )}
              {onResetStats && (
                <button
                  type="button"
                  className="btn xs subtle"
                  style={{ marginLeft: 'auto' }}
                  disabled={(player.materials['stat_reset_scroll'] ?? 0) < 1}
                  onClick={onResetStats}
                  title="Use Stat Reset Scroll to refund all allocated Status Points"
                >
                  Reset Stats ({player.materials['stat_reset_scroll'] ?? 0})
                </button>
              )}
            </h3>
            <div className="stat-tile-grid">
              {(
                [
                  ['str', 'STR', <Swords key="s" size={13} color="#f87171" />, '#f87171'],
                  ['agi', 'AGI', <Zap key="a" size={13} color="#4ade80" />, '#4ade80'],
                  ['vit', 'VIT', <Heart key="v" size={13} color="#fbbf24" />, '#fbbf24'],
                  ['int', 'INT', <Sparkles key="i" size={13} color="#38bdf8" />, '#38bdf8'],
                  ['dex', 'DEX', <Compass key="d" size={13} color="#a78bfa" />, '#a78bfa'],
                  ['luk', 'LUK', <Dices key="l" size={13} color="#f472b6" />, '#f472b6'],
                ] as Array<[keyof Stats, string, React.ReactNode, string]>
              ).map(([key, label, icon, color]) => (
                <div key={key} className="stat-tile">
                  <div className="stat-tile-top">
                    <span className="inline-ic">
                      {icon} <strong>{label}</strong>
                    </span>
                    <span className="stat-num" style={{ color }}>
                      {player.stats[key] ?? 5}
                    </span>
                  </div>
                  <div className="stat-mini-bar">
                    <div
                      className="stat-mini-fill"
                      style={{ width: `${Math.min(100, (player.stats[key] ?? 5) * 3)}%`, background: color }}
                    />
                  </div>
                  {player.statPoints > 0 && (
                    <button
                      type="button"
                      className="btn xs primary full"
                      onClick={() => onAllocateStat(key)}
                    >
                      + Upgrade {label}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="stat-panel lore-panel">
            <h3 className="inline-ic"><BookOpen size={15} color="#e6c278" /> Origin, Element & Latent Power</h3>
            <div className="lore-tags-row">
              <span className="lore-chip inline-ic"><Dna size={12} /> Race: {cls.race}</span>
              <span className="lore-chip inline-ic"><Sparkles size={12} /> Element: {cls.element}</span>
              <span className="lore-chip inline-ic"><Flag size={12} /> {cls.homeland}</span>
            </div>
            <div className="hero-latent-pill" style={{ borderColor: cls.color }}>
              <strong>{cls.passiveName}:</strong> {cls.passiveDesc}
            </div>
            <p className="lore-text">{cls.backstory}</p>
            <p className="lore-link-text">
              <strong>World Tie:</strong> {cls.worldConnection}
            </p>
          </div>

          <div className="stat-panel">
            <h3>
              Passive &amp; Active Skills
              <span className="points-badge">
                {skillPoints > 0 ? `${skillPoints} Skill Point${skillPoints > 1 ? 's' : ''} (SP)` : '0 SP (+1 per Lv)'}
              </span>
            </h3>

            <div className="skill-badge-list">
              {/* INNATE PASSIVE SKILL (UPGRADEABLE LV.1 -> LV.5) */}
              <div className="skill-badge-row passive-upgrade-row">
                <div className="skill-orb" style={{ borderColor: cls.color }}>
                  <Shield size={16} color={cls.color} />
                </div>
                <div className="skill-badge-info">
                  <div className="skill-top">
                    <span className="inline-ic">
                      <span className="skill-type-tag passive">PASSIVE</span>
                      <strong>{cls.passiveName}</strong>
                      <span className="skill-rank-pill">Lv.{passiveRank}/{MAX_SKILL_RANK}</span>
                    </span>
                    <span className="skill-cost-pill">Potency {passivePowerPct}%</span>
                  </div>
                  <div className="muted small">{cls.passiveDesc}</div>
                  <div className="skill-upgrade-foot">
                    <span className="muted small">
                      {passiveRank < MAX_SKILL_RANK
                        ? `Next Rank: Potency ${passivePowerPct + 25}%`
                        : 'Max Passive Mastery Reached'}
                    </span>
                    <button
                      type="button"
                      className="btn xs primary"
                      disabled={skillPoints <= 0 || passiveRank >= MAX_SKILL_RANK}
                      onClick={() => onUpgradeSkill('__passive__')}
                    >
                      {passiveRank >= MAX_SKILL_RANK ? 'MAX' : 'Upgrade Passive (1 SP)'}
                    </button>
                  </div>
                </div>
              </div>

              {/* 3 ACTIVE SKILLS (UPGRADEABLE LV.1 -> LV.5) */}
              {cls.skills.map((sk) => {
                const unlocked = player.level >= sk.unlockLevel;
                const rank = getActiveSkillRank(player, sk.id);
                const scaled = getScaledSkill(sk, rank);
                const nextScaled = rank < MAX_SKILL_RANK ? getScaledSkill(sk, rank + 1) : null;
                return (
                  <div key={sk.id} className={`skill-badge-row ${unlocked ? '' : 'locked'}`}>
                    <div className="skill-orb" style={{ borderColor: unlocked ? cls.color : undefined }}>
                      {unlocked ? <Sparkles size={16} color={cls.color} /> : <Lock size={15} color="#64748b" />}
                    </div>
                    <div className="skill-badge-info">
                      <div className="skill-top">
                        <span className="inline-ic">
                          <span className="skill-type-tag active">ACTIVE</span>
                          <strong>{sk.name}</strong>
                          {unlocked && <span className="skill-rank-pill">Lv.{rank}/{MAX_SKILL_RANK}</span>}
                        </span>
                        <span className="skill-cost-pill">
                          {unlocked
                            ? `${Math.round(scaled.multiplier * 100)}% PWR • ${scaled.mpCost} MP • CD ${scaled.cooldown}`
                            : `Unlocks Lv.${sk.unlockLevel}`}
                        </span>
                      </div>
                      <div className="muted small">{sk.description}</div>
                      {unlocked && (
                        <div className="skill-upgrade-foot">
                          <span className="muted small">
                            {nextScaled
                              ? `Next Lv.${rank + 1}: ${Math.round(nextScaled.multiplier * 100)}% PWR • ${nextScaled.mpCost} MP • CD ${nextScaled.cooldown}`
                              : 'Max Active Mastery Reached'}
                          </span>
                          <button
                            type="button"
                            className="btn xs primary"
                            disabled={skillPoints <= 0 || rank >= MAX_SKILL_RANK}
                            onClick={() => onUpgradeSkill(sk.id)}
                          >
                            {rank >= MAX_SKILL_RANK ? 'MAX' : 'Upgrade Skill (1 SP)'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
};

/* ================= CHARACTER CREATION MODAL (VISUAL PORTRAIT GALLERY + LORE) ================= */
interface CreateCharacterModalProps {
  open: boolean;
  canCancel: boolean;
  onClose: () => void;
  onCreate: (name: string, classId: ClassId) => void;
}

export const CreateCharacterModal: React.FC<CreateCharacterModalProps> = ({
  open,
  canCancel,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('Aeneas');
  const [selectedClass, setSelectedClass] = useState<ClassId>('vanguard');
  const picked = CLASSES[selectedClass];

  return (
    <ModalDialog
      open={open}
      title="Choose Your Hero — AENEAS: Beyond the Creeping Dusk"
      onClose={onClose}
      preventDismiss={!canCancel}
      maxWidth="780px"
    >
      <div className="create-char">
        <label className="field-label">
          Adventurer Name
          <input
            type="text"
            className="text-input"
            maxLength={18}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter hero name..."
            autoFocus
          />
        </label>

        <div className="class-portrait-grid">
          {Object.values(CLASSES).map((cls) => (
            <button
              key={cls.id}
              type="button"
              className={`class-portrait-card ${selectedClass === cls.id ? 'selected' : ''}`}
              style={{
                borderColor: selectedClass === cls.id ? cls.color : undefined,
                boxShadow: selectedClass === cls.id ? `0 0 20px ${cls.color}55` : undefined,
              }}
              onClick={() => setSelectedClass(cls.id)}
            >
              <img src={CLASS_AVATAR[cls.id]} alt={cls.name} className="class-portrait-img" />
              <div className="class-portrait-overlay">
                <div className="class-name">{cls.name}</div>
                <div className="class-th" style={{ color: cls.color }}>{cls.race}</div>
                <div className="class-stats">
                  STR {cls.baseStats.str} • INT {cls.baseStats.int} • AGI {cls.baseStats.agi} • VIT {cls.baseStats.vit}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="create-lore-preview" style={{ borderColor: picked.color }}>
          <div className="lore-tags-row">
            <span className="lore-chip inline-ic"><Dna size={12} /> {picked.race}</span>
            <span className="lore-chip inline-ic"><Castle size={12} /> {picked.faction}</span>
            <span className="lore-chip inline-ic"><Compass size={12} /> {picked.homeland}</span>
          </div>
          <p className="lore-text">{picked.backstory}</p>
          <p className="lore-link-text">
            <strong>Destiny:</strong> {picked.worldConnection}
          </p>
        </div>

        <div className="create-actions">
          {canCancel && (
            <button type="button" className="btn subtle" onClick={onClose}>
              Cancel
            </button>
          )}
          <button
            type="button"
            className="btn primary"
            onClick={() => onCreate(name.trim() || 'Aeneas', selectedClass)}
          >
            <Swords size={15} /> Enter Ilyria
          </button>
        </div>
      </div>
    </ModalDialog>
  );
};

/* ================= ENDLESS ZONE PORTAL MODAL ================= */
interface ZonePortalModalProps {
  open: boolean;
  player: PlayerState;
  explorePct: number;
  onClose: () => void;
  onTravelZone: (zoneTier: number) => void;
}

export const ZonePortalModal: React.FC<ZonePortalModalProps> = ({
  open,
  player,
  explorePct,
  onClose,
  onTravelZone,
}) => {
  const currentMeta = getZoneMeta(player.currentZone);
  const zoneReq = getZoneRequirements(player.currentZone);
  const currentCleared = player.clearedZones.includes(player.currentZone);
  const brokenSeals = player.zoneBossSeals?.[player.currentZone] ?? [];
  const expDays = player.expeditionDays ?? 1;
  const daysReady = expDays >= zoneReq.minDays;
  const levelReady = player.level >= zoneReq.minLevel;
  const exploreReady = explorePct >= zoneReq.minExplorePct;
  const sealsReady = brokenSeals.length >= REQUIRED_ZONE_BOSS_IDS.length;
  const allReady = daysReady && levelReady && exploreReady && sealsReady;
  const zoneList = Array.from({ length: player.highestUnlockedZone + 1 }, (_, i) => i + 1);

  return (
    <ModalDialog
      open={open}
      title={`Endless Rift Portal — Zone ${player.currentZone} (${zoneReq.estimatedDays})`}
      onClose={onClose}
      maxWidth="720px"
    >
      <div className="zone-portal-wrap">
        <div className={`lastboss-status-banner ${currentCleared ? 'cleared' : 'locked'}`}>
          <div className="lb-icon">
            <img src={MONSTER_ART.ignis_boss} alt={currentMeta.lastBossName} className="lb-boss-img" />
          </div>
          <div className="lb-info">
            <div className="lb-title">
              {currentMeta.nameTh} (Lv.{currentMeta.levelMin}–{currentMeta.levelMax}) • Keys: {player.bossSealKeys ?? 0}
            </div>
            <div className="muted small inline-ic">
              {currentCleared ? (
                <>
                  <CheckCircle2 size={13} color="#4ade80" /> Defeated {currentMeta.lastBossName}! The Rift to Zone {player.currentZone + 1} is open.
                </>
              ) : !allReady ? (
                <>
                  <Lock size={13} color="#f87171" /> Complete all 4 Ascension Gates below (each Dungeon takes {zoneReq.keysPerDungeon} Daily Boss Seal Key) to challenge {currentMeta.lastBossName}.
                </>
              ) : (
                <>
                  <Sparkles size={13} color="#e6c278" /> All Gates Cleared! Challenge {currentMeta.lastBossName} at (0, 8) to unlock Zone {player.currentZone + 1}.
                </>
              )}
            </div>
            <div className="seal-checklist">
              <span className={`seal-chip ${daysReady ? 'broken' : ''}`}>
                {daysReady ? <CheckCircle2 size={11} /> : <Lock size={11} />} Day {expDays}/{zoneReq.minDays} Min
              </span>
              <span className={`seal-chip ${sealsReady ? 'broken' : ''}`}>
                {sealsReady ? <CheckCircle2 size={11} /> : <Lock size={11} />} Seals {brokenSeals.length}/4 ({zoneReq.totalKeysNeeded} Keys)
              </span>
              <span className={`seal-chip ${levelReady ? 'broken' : ''}`}>
                {levelReady ? <CheckCircle2 size={11} /> : <Lock size={11} />} Level {player.level}/{zoneReq.minLevel}
              </span>
              <span className={`seal-chip ${exploreReady ? 'broken' : ''}`}>
                {exploreReady ? <CheckCircle2 size={11} /> : <Lock size={11} />} Map {explorePct}%/{zoneReq.minExplorePct}%
              </span>
              {REQUIRED_ZONE_BOSS_IDS.map((bossId) => {
                const broken = brokenSeals.includes(bossId);
                return (
                  <span key={bossId} className={`seal-chip ${broken ? 'broken' : ''}`}>
                    {broken ? <CheckCircle2 size={11} /> : <Lock size={11} />} {MONSTERS[bossId]?.name}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="zone-card-list">
          {zoneList.map((tier) => {
            const meta = getZoneMeta(tier);
            const isUnlocked = tier <= player.highestUnlockedZone;
            const isCurrent = tier === player.currentZone;
            const isCleared = player.clearedZones.includes(tier);

            return (
              <div
                key={tier}
                className={`zone-card ${isCurrent ? 'current' : ''} ${!isUnlocked ? 'locked' : ''}`}
              >
                <div className="zone-card-left">
                  <div className="zone-boss-orb">
                    {isUnlocked ? <Crown size={18} color="#fbbf24" /> : <Lock size={16} color="#64748b" />}
                  </div>
                  <div>
                    <div className="zone-card-title">
                      <strong>{meta.nameTh}</strong>{' '}
                      <span className="lvl-pill">
                        Lv.{meta.levelMin}–{meta.levelMax}
                      </span>
                      {isCleared && (
                        <span className="status-pill done inline-ic" style={{ marginLeft: 6 }}>
                          <CheckCircle2 size={12} /> Cleared
                        </span>
                      )}
                    </div>
                    <div className="muted small">
                      {meta.lastBossNameTh} (Lv.{meta.levelMax}) • Endless Procedural Hex Map
                    </div>
                  </div>
                </div>

                <div>
                  {isCurrent ? (
                    <span className="status-pill active inline-ic">
                      <MapPin size={13} /> Current Zone
                    </span>
                  ) : isUnlocked ? (
                    <button
                      type="button"
                      className="btn xs primary"
                      onClick={() => onTravelZone(tier)}
                    >
                      <Sparkles size={13} /> Travel to Zone {tier}
                    </button>
                  ) : (
                    <span className="muted small inline-ic">
                      <Lock size={12} /> Beat Z{tier - 1} Last Boss
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ModalDialog>
  );
};

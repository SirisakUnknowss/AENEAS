import React, { useState } from 'react';
import {
  Backpack,
  CheckCircle2,
  Coins,
  Crown,
  Flag,
  Gift,
  Heart,
  MessageSquare,
  Shield,
  Sparkles,
  Swords,
  Ticket,
  Users,
} from './GameIcons';
import { CLASS_AVATAR, getItemImage } from '../data/artAssets';
import { CLASSES, RARITY_META } from '../data/worldData';
import { computeSocialBonuses } from '../engine/gameLogic';
import { ClassId, Item, PlayerState } from '../types/game';
import { ModalDialog } from './ModalDialog';

export interface PartyCandidate {
  id: string;
  name: string;
  classId: ClassId;
  level: number;
  role: string;
  greeting: string;
}

export const SOLHAVEN_LFP_POOL: PartyCandidate[] = [
  { id: 'ally_aldric', name: 'SirAldric', classId: 'vanguard', level: 8, role: 'Tank / Aura', greeting: 'LF party for Whispering Mire!' },
  { id: 'ally_lyra', name: 'LyraFrost', classId: 'arcanist', level: 10, role: 'Frost DPS', greeting: 'Full INT Archmage ready to AoE!' },
  { id: 'ally_aerin', name: 'AerinWind', classId: 'pathfinder', level: 7, role: 'Crit Archer', greeting: 'LFP — fast clear Emerald Plains!' },
  { id: 'ally_borin', name: 'ThaneBorin', classId: 'runesmith', level: 12, role: 'Forge Tank', greeting: 'Bringing mithril hammers & loot luck!' },
  { id: 'ally_seraph', name: 'Seraphina', classId: 'pyromancer', level: 14, role: 'Holy Burn', greeting: 'LF Boss Seal party — Dawn Seraph!' },
  { id: 'ally_nerissa', name: 'Nerissa', classId: 'tidecaller', level: 9, role: 'Tide Healer', greeting: 'Healer LFP! Free Blessings & Heals!' },
];

export interface VendingListing {
  id: string;
  seller: string;
  stallTitle: string;
  kind: 'ticket' | 'material' | 'gear';
  label: string;
  desc: string;
  price: number;
  materialId?: string;
  materialQty?: number;
  gearLevel?: number;
  gearRarity?: 'rare' | 'epic';
}

export const PLAYER_VENDING_STALLS: VendingListing[] = [
  {
    id: 'vend_ticket',
    seller: 'MerchantHelena',
    stallTitle: '++CHEAP SUMMON TICKETS!!',
    kind: 'ticket',
    label: 'Gacha Summon Ticket x1',
    desc: 'Pull a random Card from the 1,000-Card Dawnlight Codex.',
    price: 110,
  },
  {
    id: 'vend_ore',
    seller: 'IronpeakSmith',
    stallTitle: 'S> Copper Veins & Plains Ore',
    kind: 'material',
    label: 'Copper Vein x4',
    desc: 'Used in the Solhaven Regional Relic Forge.',
    price: 140,
    materialId: 'copper',
    materialQty: 4,
  },
  {
    id: 'vend_frost',
    seller: 'SnowWalker99',
    stallTitle: 'S> Frostspire Shards',
    kind: 'material',
    label: 'Glacial Shard x3',
    desc: 'Northern glacier reagent for Rare & Epic relics.',
    price: 190,
    materialId: 'frost_crystal',
    materialQty: 3,
  },
  {
    id: 'vend_rare_gear',
    seller: 'SolhavenKnight',
    stallTitle: 'S> Rare Radiant Gear!!',
    kind: 'gear',
    label: 'Rare Adventurer Relic',
    desc: 'Scaled to your current Hero Level (Guaranteed Rare).',
    price: 260,
    gearRarity: 'rare',
  },
  {
    id: 'vend_epic_gear',
    seller: 'GoldenValkyrie',
    stallTitle: 'S> EPIC BOSS RELIC [HOT]',
    kind: 'gear',
    label: 'Epic Radiant Relic',
    desc: 'High-stat Epic equipment forged by veteran travelers.',
    price: 580,
    gearRarity: 'epic',
  },
];

const FEATURED_GUILDS = [
  { name: 'Lanterns of Aeneas', motto: 'Ordinary travelers relighting every town across Ilyria together.', members: 48, level: 3 },
  { name: 'Knights of the Golden Dawn', motto: 'Radiant boss hunters clearing Horizon 1–3 together.', members: 36, level: 2 },
  { name: 'Starlight Archive Scholars', motto: 'Card collectors, crafters & relaxed daily explorers.', members: 29, level: 2 },
];

interface CommunityModalProps {
  open: boolean;
  player: PlayerState;
  todayKey: string;
  onClose: () => void;
  onRecruitAlly: (ally: PartyCandidate) => void;
  onKickAlly: (allyId: string) => void;
  onJoinGuild: (name: string, startLevel: number, membersCount: number) => void;
  onCreateGuild: (name: string) => void;
  onGuildCheckIn: () => void;
  onGuildDonate: () => void;
  onBuyVending: (listing: VendingListing) => void;
  onVendInventoryItem: (item: Item) => void;
  onPlazaShout: (text: string) => void;
}

export const CommunityModal: React.FC<CommunityModalProps> = ({
  open,
  player,
  todayKey,
  onClose,
  onRecruitAlly,
  onKickAlly,
  onJoinGuild,
  onCreateGuild,
  onGuildCheckIn,
  onGuildDonate,
  onBuyVending,
  onVendInventoryItem,
  onPlazaShout,
}) => {
  const [tab, setTab] = useState<'party' | 'guild' | 'vending'>('party');
  const [newGuildName, setNewGuildName] = useState('');

  const party = player.partyMembers ?? [];
  const social = computeSocialBonuses(player);
  const guild = player.guild ?? null;
  const guildCheckedToday = guild?.lastCheckInDate === todayKey;

  return (
    <ModalDialog
      open={open}
      title="Solhaven Plaza — Party, Guild & Player Vending"
      onClose={onClose}
      maxWidth="840px"
    >
      <div className="town-top-bar">
        <div className="tab-switcher">
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'party' ? 'active' : ''}`}
            onClick={() => setTab('party')}
          >
            <Users size={14} /> Party ({party.length + 1}/4)
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'guild' ? 'active' : ''}`}
            onClick={() => setTab('guild')}
          >
            <Flag size={14} /> Guild {guild ? `[Lv.${guild.level}]` : ''}
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'vending' ? 'active' : ''}`}
            onClick={() => setTab('vending')}
          >
            <Coins size={14} /> Vending Market
          </button>
        </div>

        <div className="compact-stat-pills">
          <span className="set-bonus-pill active">+{social.atkDefPct}% ATK/DEF</span>
          <span className="set-bonus-pill active">+{social.expPct}% EXP</span>
          <span className="gold-text inline-ic">
            <Coins size={13} /> {player.gold}G
          </span>
        </div>
      </div>

      {/* RO-STYLE PLAZA SHOUT BAR */}
      <div className="plaza-shout-bar">
        <span className="muted small inline-ic">
          <MessageSquare size={12} /> Plaza Shout:
        </span>
        {[
          `LFP! Zone ${player.currentZone} Exp Party (${party.length + 1}/4)!`,
          'LF Buffs & Heals @ Solhaven Square!',
          'S> Fresh Relics & Cards — Check Vending!',
          'Any friendly Guild recruiting?',
        ].map((msg) => (
          <button
            key={msg}
            type="button"
            className="filter-pill"
            onClick={() => onPlazaShout(msg)}
          >
            {msg}
          </button>
        ))}
      </div>

      {tab === 'party' && (
        <div className="community-section">
          <div className="sets-summary-banner">
            <div>
              <h3 className="inline-ic" style={{ margin: '0 0 3px' }}>
                <Users size={16} /> Active Party Roster ({party.length + 1} / 4 Heroes)
              </h3>
              <p className="muted small" style={{ margin: 0 }}>
                Classic Ragnarok Even-Share Bonus: Each recruited party member grants <strong>+8% EXP</strong> and{' '}
                <strong>+6% ATK/DEF</strong> in every battle!
              </p>
            </div>
            <div className="sets-active-totals">
              <span className="set-bonus-pill active">Party ATK/DEF +{party.length * 6}%</span>
              <span className="set-bonus-pill active">Party EXP +{party.length * 8}%</span>
            </div>
          </div>

          <div className="party-roster-grid">
            {/* Player Leader Slot */}
            <div className="party-slot-card leader">
              <img src={CLASS_AVATAR[player.classId]} alt={player.name} className="party-avatar" />
              <div className="party-meta">
                <div className="inline-ic">
                  <Crown size={12} /> <strong>{player.name}</strong>
                </div>
                <div className="muted small">
                  Lv.{player.level} {CLASSES[player.classId].name} (Leader)
                </div>
              </div>
            </div>

            {/* Recruited Party Slots */}
            {party.map((ally) => (
              <div key={ally.id} className="party-slot-card">
                <img src={CLASS_AVATAR[ally.classId]} alt={ally.name} className="party-avatar" />
                <div className="party-meta">
                  <strong>{ally.name}</strong>
                  <div className="muted small">
                    Lv.{ally.level} {CLASSES[ally.classId].name} • {ally.role}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn xs subtle"
                  onClick={() => onKickAlly(ally.id)}
                >
                  Leave
                </button>
              </div>
            ))}
          </div>

          <h4 className="inline-ic" style={{ margin: '12px 0 8px' }}>
            <Sparkles size={14} /> Adventurers Looking For Party (Solhaven Square)
          </h4>
          <div className="lfp-board-grid">
            {SOLHAVEN_LFP_POOL.map((cand) => {
              const inParty = party.some((m) => m.id === cand.id);
              const full = party.length >= 3;
              return (
                <div key={cand.id} className="lfp-card">
                  <img src={CLASS_AVATAR[cand.classId]} alt={cand.name} className="party-avatar" />
                  <div className="party-meta">
                    <div className="inline-ic">
                      <strong>{cand.name}</strong>
                      <span className="skill-rank-pill">Lv.{cand.level}</span>
                    </div>
                    <div className="muted small">
                      {CLASSES[cand.classId].name} • {cand.role}
                    </div>
                    <div className="lfp-quote">“{cand.greeting}”</div>
                  </div>
                  <button
                    type="button"
                    className={`btn xs ${inParty ? 'subtle' : 'primary'}`}
                    disabled={inParty || full}
                    onClick={() => onRecruitAlly(cand)}
                  >
                    {inParty ? 'In Party' : full ? 'Full' : 'Invite'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'guild' && (
        <div className="community-section">
          {guild ? (
            <div className="guild-hall-panel">
              <div className="sets-summary-banner">
                <div>
                  <h3 className="inline-ic" style={{ margin: '0 0 4px' }}>
                    <Flag size={16} /> [{guild.name}] — Guild Lv.{guild.level}
                  </h3>
                  <p className="muted small" style={{ margin: 0 }}>
                    Members: <strong>{guild.membersCount}</strong> • Guild EXP: <strong>{guild.exp}/{guild.level * 100}</strong> • Active Guild Buffs apply to every fight!
                  </p>
                </div>
                <div className="sets-active-totals">
                  <span className="set-bonus-pill active">+{guild.level * 3}% ATK/DEF</span>
                  <span className="set-bonus-pill active">+{guild.level * 5}% EXP</span>
                  <span className="set-bonus-pill active">+{guild.level * 5}% Gold</span>
                </div>
              </div>

              <div className="town-grid">
                <div className="town-card">
                  <h3 className="inline-ic"><Gift size={15} /> Daily Guild Check-In</h3>
                  <p>Sign the Solhaven Guild Ledger once per day for +250G &amp; +35 Guild EXP!</p>
                  <button
                    type="button"
                    className={`btn full ${guildCheckedToday ? 'subtle' : 'primary'}`}
                    disabled={guildCheckedToday}
                    onClick={onGuildCheckIn}
                  >
                    {guildCheckedToday ? (
                      <span className="inline-ic"><CheckCircle2 size={14} /> Checked In Today</span>
                    ) : (
                      'Daily Guild Check-In (+250G)'
                    )}
                  </button>
                </div>

                <div className="town-card">
                  <h3 className="inline-ic"><Heart size={15} /> Contribute to Guild Hall</h3>
                  <p>Donate 150G to upgrade your Guild Banner (+30 Guild EXP) and boost permanent buffs for all members.</p>
                  <button
                    type="button"
                    className="btn accent full"
                    disabled={player.gold < 150}
                    onClick={onGuildDonate}
                  >
                    <Coins size={14} /> Donate 150G (+30 Guild EXP)
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="guild-join-wrap">
              <div className="sets-summary-banner">
                <div>
                  <h3 className="inline-ic" style={{ margin: '0 0 4px' }}>
                    <Flag size={16} /> Join or Found a Solhaven Guild
                  </h3>
                  <p className="muted small" style={{ margin: 0 }}>
                    Guilds grant permanent <strong>+ATK/DEF%, +EXP%, and +Gold%</strong> buffs plus Daily Check-In rewards!
                  </p>
                </div>
              </div>

              <div className="guild-create-bar">
                <input
                  type="text"
                  className="codex-search-input"
                  placeholder="Enter new Guild Name (e.g. Solhaven Wayfarers)..."
                  value={newGuildName}
                  maxLength={24}
                  onChange={(e) => setNewGuildName(e.target.value)}
                />
                <button
                  type="button"
                  className="btn primary"
                  disabled={!newGuildName.trim() || player.gold < 200}
                  onClick={() => {
                    onCreateGuild(newGuildName.trim());
                    setNewGuildName('');
                  }}
                >
                  Found Guild (200G)
                </button>
              </div>

              <div className="forge-recipe-list" style={{ marginTop: 10 }}>
                {FEATURED_GUILDS.map((g) => (
                  <div key={g.name} className="forge-recipe-card">
                    <div>
                      <div className="inline-ic">
                        <Shield size={14} /> <strong>{g.name}</strong>
                        <span className="skill-rank-pill">Lv.{g.level}</span>
                        <span className="muted small">• {g.members} Members</span>
                      </div>
                      <div className="muted small" style={{ marginTop: 3 }}>{g.motto}</div>
                    </div>
                    <button
                      type="button"
                      className="btn xs accent"
                      onClick={() => onJoinGuild(g.name, g.level, g.members + 1)}
                    >
                      Join Guild
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'vending' && (
        <div className="community-section">
          <div className="sets-summary-banner">
            <div>
              <h3 className="inline-ic" style={{ margin: '0 0 3px' }}>
                <Coins size={16} /> Solhaven Player Vending Stalls (Open Market)
              </h3>
              <p className="muted small" style={{ margin: 0 }}>
                Browse classic Ragnarok-style merchant carts for Summon Tickets, Forge Reagents, and Relics — or vend your own bag gear for <strong>+35% extra Gold</strong>!
              </p>
            </div>
          </div>

          <div className="forge-recipe-list">
            {PLAYER_VENDING_STALLS.map((st) => (
              <div key={st.id} className="forge-recipe-card">
                <div>
                  <div className="inline-ic">
                    <span className="vending-sign">{st.stallTitle}</span>
                    <span className="muted small">by {st.seller}</span>
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <strong className="inline-ic">
                      {st.kind === 'ticket' ? <Ticket size={13} /> : <Swords size={13} />} {st.label}
                    </strong>
                    <span className="muted small"> — {st.desc}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn xs primary"
                  disabled={player.gold < st.price}
                  onClick={() => onBuyVending(st)}
                >
                  Buy ({st.price}G)
                </button>
              </div>
            ))}
          </div>

          <h4 className="inline-ic" style={{ margin: '14px 0 8px' }}>
            <Backpack size={14} /> Your Vending Cart — Sell Bag Gear (+35% Market Value)
          </h4>
          {player.inventory.length === 0 ? (
            <p className="muted small">Your bag has no spare gear to vend. Hunt monsters or open Relic Chests to stock your cart!</p>
          ) : (
            <div className="forge-recipe-list">
              {player.inventory.slice(0, 6).map((item) => {
                const rar = RARITY_META[item.rarity];
                const marketPrice = Math.round(item.value * 1.35);
                return (
                  <div key={item.id} className="forge-recipe-card">
                    <div className="inline-ic" style={{ gap: 10 }}>
                      <img src={getItemImage(item)} alt={item.name} className="party-avatar" />
                      <div>
                        <strong style={{ color: rar.color }}>{item.name}</strong>
                        <div className="muted small">
                          {rar.label} • Lv.{item.levelReq} • ATK+{item.atkBonus} DEF+{item.defBonus} HP+{item.hpBonus}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn xs accent"
                      onClick={() => onVendInventoryItem(item)}
                    >
                      Vend for {marketPrice}G
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </ModalDialog>
  );
};

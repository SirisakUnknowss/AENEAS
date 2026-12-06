import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Castle,
  CheckCircle2,
  CloudFog,
  Compass,
  Crown,
  Flame,
  Hammer,
  Layers,
  Map,
  Search,
  Shield,
  Skull,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Users,
  Zap,
} from './GameIcons';
import { CLASS_AVATAR, MAP_FEATURE_ART, MONSTER_ART } from '../data/artAssets';
import { CARD_COLLECTION_SETS, CARD_TIER_META } from '../data/cardData';
import { ANCIENT_SETTLEMENTS } from '../data/settlementData';
import {
  BIOME_META,
  CLASSES,
  FORGE_RECIPES,
  MONSTERS,
  RARITY_META,
  RESOURCE_TEMPLATES,
} from '../data/worldData';
import { getZoneRequirements } from '../engine/gameLogic';
import { ModalDialog } from './ModalDialog';

type WikiTab = 'guide' | 'towns' | 'heroes' | 'bestiary' | 'cards' | 'forge' | 'social';

interface WikiModalProps {
  open: boolean;
  currentZone?: number;
  liberatedSettlementIds?: string[];
  onClose: () => void;
}

export const WikiModal: React.FC<WikiModalProps> = ({
  open,
  currentZone = 1,
  liberatedSettlementIds = [],
  onClose,
}) => {
  const [tab, setTab] = useState<WikiTab>('guide');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const z1 = getZoneRequirements(1);
  const z2 = getZoneRequirements(2);
  const z3 = getZoneRequirements(3);

  const filteredTowns = useMemo(() => {
    if (!q) return ANCIENT_SETTLEMENTS;
    return ANCIENT_SETTLEMENTS.filter((s) =>
      `${s.name} ${s.category} ${s.biome} ${s.npcName} ${s.blessingName} ${s.blessingDesc}`
        .toLowerCase()
        .includes(q)
    );
  }, [q]);

  const filteredHeroes = useMemo(() => {
    const list = Object.values(CLASSES);
    if (!q) return list;
    return list.filter((c) =>
      `${c.name} ${c.race} ${c.element} ${c.role} ${c.passiveName} ${c.passiveDesc} ${c.skills.map((s) => s.name).join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [q]);

  const filteredMonsters = useMemo(() => {
    const list = Object.values(MONSTERS).sort((a, b) => a.level - b.level);
    if (!q) return list;
    return list.filter((m) =>
      `${m.name} ${m.biome} ${m.element} ${m.signatureSkill.name} ${m.signatureSkill.effect}`
        .toLowerCase()
        .includes(q)
    );
  }, [q]);

  const filteredSets = useMemo(() => {
    if (!q) return CARD_COLLECTION_SETS;
    return CARD_COLLECTION_SETS.filter((s) =>
      `${s.name} ${s.category} ${s.description} ${s.claimReward.title}`.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredRecipes = useMemo(() => {
    if (!q) return FORGE_RECIPES;
    return FORGE_RECIPES.filter((r) =>
      `${r.name} ${r.rarity} ${r.slot} ${Object.keys(r.materials).join(' ')}`.toLowerCase().includes(q)
    );
  }, [q]);

  return (
    <ModalDialog
      open={open}
      title="Adventurer's Wiki & Field Guide"
      onClose={onClose}
      maxWidth="920px"
    >
      {/* WIKI NAVIGATION & SEARCH */}
      <div className="wiki-top-bar">
        <div className="tab-switcher wiki-tabs">
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'guide' ? 'active' : ''}`}
            onClick={() => setTab('guide')}
          >
            <Compass size={14} /> Guide &amp; Horizons
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'towns' ? 'active' : ''}`}
            onClick={() => setTab('towns')}
          >
            <Castle size={14} /> 12 Ancient Towns
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'heroes' ? 'active' : ''}`}
            onClick={() => setTab('heroes')}
          >
            <Shield size={14} /> 12 Heroes
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'bestiary' ? 'active' : ''}`}
            onClick={() => setTab('bestiary')}
          >
            <Skull size={14} /> Regions &amp; Bestiary
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'cards' ? 'active' : ''}`}
            onClick={() => setTab('cards')}
          >
            <Layers size={14} /> Cards &amp; Sets
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'forge' ? 'active' : ''}`}
            onClick={() => setTab('forge')}
          >
            <Hammer size={14} /> Forge &amp; Gear
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'social' ? 'active' : ''}`}
            onClick={() => setTab('social')}
          >
            <Users size={14} /> Plaza &amp; Guilds
          </button>
        </div>

        <div className="codex-search-wrap wiki-search">
          <Search size={14} className="search-ic" />
          <input
            type="text"
            className="codex-search-input"
            placeholder="Search heroes, bosses, skills, recipes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* TAB 1: GUIDE & ZONE ASCENSION */}
      {tab === 'guide' && (
        <div className="wiki-section">
          <div className="wiki-grid-2">
            <div className="wiki-card">
              <h3 className="inline-ic"><Map size={16} /> 3-Stage Jigsaw World Map</h3>
              <ul className="wiki-list">
                <li><strong>Undiscovered (3D Parchment Fog)</strong>: Unexplored territory. Move nearby to scout it.</li>
                <li><strong>Discovered (Muted Grayscale)</strong>: Scouted jigsaw pieces showing terrain, roads, and rivers ahead.</li>
                <li><strong>Visited (Full Vibrant Color)</strong>: Hexes you have personally stepped onto! Increases your <strong>Map Exploration %</strong> toward Zone Ascension.</li>
                <li><strong>Movement</strong>: Click any tile within <strong>2 hexes</strong> to walk, or click an unlocked <strong>Waypoint Obelisk</strong> to fast-travel across the continent.</li>
              </ul>
            </div>

            <div className="wiki-card">
              <h3 className="inline-ic"><Zap size={16} /> Aether Stamina &amp; Daily Routine</h3>
              <ul className="wiki-list">
                <li><strong>Stamina Pool</strong>: 120 Max STA, regenerating <strong>+1 STA every 5 minutes</strong> (288 STA/day).</li>
                <li><strong>Action Costs</strong>: Normal Battle <code>6 STA</code> • Dungeon Boss <code>18 STA</code> • World Boss <code>25 STA</code>.</li>
                <li><strong>Daily Aether Supply</strong> (Solhaven Citadel): Claim once per calendar day for <strong>+1 Boss Seal Key</strong>, Full Stamina Refill, +2 Summon Tickets, Gold &amp; +14% EXP.</li>
                <li><strong>Stamina Elixirs</strong>: Up to <strong>2 Elixirs/day</strong> (+35 STA each) from Mira&apos;s Apothecary.</li>
              </ul>
            </div>
          </div>

          <div className="wiki-card" style={{ marginTop: 12 }}>
            <h3 className="inline-ic"><Crown size={16} /> Endless Rift — Zone Ascension Roadmap (Current: Zone {currentZone})</h3>
            <p className="muted small" style={{ margin: '0 0 10px' }}>
              Each Zone is designed as a multi-day MMO expedition. Complete all <strong>4 Ascension Gates</strong> to unseal the Last Boss at <code>(0, 8)</code> and unlock the next Realm:
            </p>
            <div className="wiki-table-wrap">
              <table className="wiki-table">
                <thead>
                  <tr>
                    <th>Realm</th>
                    <th>Est. Pacing</th>
                    <th>Min Days</th>
                    <th>Boss Seal Keys</th>
                    <th>Min Hero Lv</th>
                    <th>Map Explored</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Zone 1: Sunlit Ilyria</strong></td>
                    <td>{z1.estimatedDays}</td>
                    <td>{z1.minDays} Days</td>
                    <td>{z1.totalKeysNeeded} Keys ({z1.keysPerDungeon}/Dungeon)</td>
                    <td>Lv.{z1.minLevel}</td>
                    <td>{z1.minExplorePct}%</td>
                  </tr>
                  <tr>
                    <td><strong>Zone 2: Duskbound Frontier</strong></td>
                    <td>{z2.estimatedDays}</td>
                    <td>{z2.minDays} Days</td>
                    <td>{z2.totalKeysNeeded} Keys ({z2.keysPerDungeon}/Dungeon)</td>
                    <td>Lv.{z2.minLevel}</td>
                    <td>{z2.minExplorePct}%</td>
                  </tr>
                  <tr>
                    <td><strong>Zone 3: Starlight Horizon</strong></td>
                    <td>{z3.estimatedDays}</td>
                    <td>{z3.minDays} Days</td>
                    <td>{z3.totalKeysNeeded} Keys ({z3.keysPerDungeon}/Dungeon)</td>
                    <td>Lv.{z3.minLevel}</td>
                    <td>{z3.minExplorePct}%</td>
                  </tr>
                  <tr>
                    <td><strong>Zone 4+ (Endless)</strong></td>
                    <td>Scales +5–6d/Zone</td>
                    <td>+5 Days/Zone</td>
                    <td>+4 Keys/Zone</td>
                    <td>+25 Lv/Zone</td>
                    <td>Up to 80%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="wiki-card" style={{ marginTop: 12 }}>
            <h3 className="inline-ic"><Sparkles size={16} /> Hero Stats &amp; Skill Upgrades</h3>
            <ul className="wiki-list">
              <li><strong>Level Up Rewards</strong>: Every Level Up grants <strong>+4 Attribute Points</strong> (STR/INT/AGI/VIT) and <strong>+1 Skill Point (SP)</strong> (new heroes start with 2 SP).</li>
              <li><strong>Innate Passive (Lv.1 → Lv.5)</strong>: Each rank boosts your hero&apos;s Passive Potency by <strong>+25%</strong> (up to 200% at Lv.5).</li>
              <li><strong>Active Skills (Lv.1 → Lv.5)</strong>: Each rank boosts Skill Power by <strong>+18%</strong>, lowers MP Cost at Lv.2 &amp; Lv.4, and reduces Cooldown by 1 turn at Lv.5.</li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB 1.5: 12 ANCIENT TOWNS OF ILYRIA */}
      {tab === 'towns' && (
        <div className="wiki-section">
          <div className="sets-summary-banner" style={{ marginBottom: 10 }}>
            <div>
              <h3 className="inline-ic" style={{ margin: '0 0 3px' }}>
                <Sun size={16} /> The 12 Ancient Towns of Ilyria ({liberatedSettlementIds.length}/12 Liberated)
              </h3>
              <p className="muted small" style={{ margin: 0 }}>
                Travel across all six regions to drive out the Creeping Dusk. Every liberated town lights up on the map, unlocks Fast Travel, opens its specialty market, and grants a permanent stacking Blessing!
              </p>
            </div>
          </div>

          <div className="wiki-hero-grid">
            {filteredTowns.map((st) => {
              const liberated = liberatedSettlementIds.includes(st.id);
              const b = BIOME_META[st.biome];
              return (
                <div
                  key={st.id}
                  className="wiki-hero-card"
                  style={{ borderLeft: `3px solid ${liberated ? '#eab308' : b.accent}` }}
                >
                  <div className="wiki-hero-head">
                    <img
                      src={liberated ? MAP_FEATURE_ART.settlementRadiant : MAP_FEATURE_ART.settlementShrouded}
                      alt={st.name}
                      className="wiki-portrait"
                    />
                    <div style={{ flex: 1 }}>
                      <div className="inline-ic" style={{ justifyContent: 'space-between', width: '100%' }}>
                        <strong>{st.name}</strong>
                        <span className={`status-pill ${liberated ? 'done' : ''}`}>
                          {liberated ? (
                            <span className="inline-ic"><CheckCircle2 size={11} /> Radiant</span>
                          ) : (
                            <span className="inline-ic"><CloudFog size={11} /> Shrouded</span>
                          )}
                        </span>
                      </div>
                      <div className="muted small">
                        {st.category} • {b.name} • ({st.coord.q}, {st.coord.r}) • Lv.{st.level}
                      </div>
                      <div className="muted small">Steward: {st.npcName} ({st.npcRole})</div>
                    </div>
                  </div>
                  <div className="wiki-passive-box">
                    <span className="skill-type-tag passive">BLESSING</span>{' '}
                    <strong>{st.blessingName}:</strong>{' '}
                    <span className="muted small">{st.blessingDesc}</span>
                  </div>
                  <div className="muted small" style={{ marginTop: 4 }}>
                    Market: {st.shopItems.map((it) => it.label).join(' • ')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: 12 RADIANT HEROES */}
      {tab === 'heroes' && (
        <div className="wiki-section">
          <div className="wiki-hero-grid">
            {filteredHeroes.map((cls) => (
              <div key={cls.id} className="wiki-hero-card">
                <div className="wiki-hero-head">
                  <img src={CLASS_AVATAR[cls.id]} alt={cls.name} className="wiki-portrait" />
                  <div>
                    <div className="inline-ic">
                      <strong style={{ fontSize: '0.96rem' }}>{cls.name}</strong>
                      <span className="set-bonus-pill active">{cls.element}</span>
                    </div>
                    <div className="muted small">{cls.race} • {cls.role}</div>
                    <div className="muted small">
                      STR {cls.baseStats.str} • INT {cls.baseStats.int} • AGI {cls.baseStats.agi} • VIT {cls.baseStats.vit}
                    </div>
                  </div>
                </div>
                <div className="wiki-passive-box">
                  <span className="skill-type-tag passive">PASSIVE</span>{' '}
                  <strong>{cls.passiveName}:</strong> <span className="muted small">{cls.passiveDesc}</span>
                </div>
                <div className="wiki-skills-mini">
                  {cls.skills.map((sk) => (
                    <div key={sk.id} className="wiki-skill-line">
                      <span className="skill-type-tag active">Lv.{sk.unlockLevel}</span>
                      <strong>{sk.name}</strong>
                      <span className="muted small">
                        ({Math.round(sk.multiplier * 100)}% • {sk.mpCost}MP • CD {sk.cooldown})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: REGIONS & BESTIARY */}
      {tab === 'bestiary' && (
        <div className="wiki-section">
          <h3 className="inline-ic" style={{ margin: '0 0 8px' }}>
            <Compass size={15} /> The 6 Sunlit Regions of Ilyria
          </h3>
          <div className="wiki-biome-grid">
            {Object.entries(BIOME_META)
              .filter(([k]) => k !== 'town')
              .map(([key, b]) => (
                <div key={key} className="wiki-card compact" style={{ borderLeft: `3px solid ${b.accent}` }}>
                  <div className="inline-ic" style={{ justifyContent: 'space-between', width: '100%' }}>
                    <strong>{b.name}</strong>
                    <span className="set-progress-badge">{b.levelRange}</span>
                  </div>
                  <p className="muted small" style={{ margin: '4px 0 0' }}>{b.description}</p>
                </div>
              ))}
          </div>

          <h3 className="inline-ic" style={{ margin: '14px 0 8px' }}>
            <Skull size={15} /> Monster &amp; Regional Boss Bestiary ({filteredMonsters.length})
          </h3>
          <div className="wiki-bestiary-grid">
            {filteredMonsters.map((m) => (
              <div key={m.id} className={`wiki-monster-card ${m.isBoss ? 'boss' : ''}`}>
                <img src={MONSTER_ART[m.id] ?? MONSTER_ART.slime} alt={m.name} className="wiki-portrait sm" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="inline-ic">
                    <strong>{m.name}</strong>
                    <span className="skill-rank-pill">Lv.{m.level}</span>
                    {m.isWorldBoss ? (
                      <span className="skill-type-tag passive">LAST BOSS</span>
                    ) : m.isBoss ? (
                      <span className="skill-type-tag active">SEAL BOSS</span>
                    ) : null}
                  </div>
                  <div className="muted small">
                    {BIOME_META[m.biome]?.name} • {m.element} • HP {m.maxHp} / ATK {m.atk} / DEF {m.def}
                  </div>
                  <div className="muted small inline-ic" style={{ marginTop: 2 }}>
                    <Flame size={11} /> Skill: <strong>{m.signatureSkill.name}</strong> ({m.signatureSkill.effect.toUpperCase()}) • +{m.expReward} EXP / +{m.goldReward}G
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CARDS & COLLECTION SETS */}
      {tab === 'cards' && (
        <div className="wiki-section">
          <div className="wiki-grid-2">
            <div className="wiki-card">
              <h3 className="inline-ic"><Sparkles size={15} /> Gacha Drop Rates (1,000-Card Codex)</h3>
              <div className="wiki-table-wrap">
                <table className="wiki-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Frame Style</th>
                      <th>Base Rate</th>
                      <th>10x Guaranteed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['UR', 'SSR', 'SR', 'R'] as const).map((tier) => (
                      <tr key={tier}>
                        <td><strong style={{ color: CARD_TIER_META[tier].color }}>{tier}</strong></td>
                        <td>
                          {tier === 'UR'
                            ? 'Crimson-Gold Dragon'
                            : tier === 'SSR'
                            ? 'Baroque Antique Gold'
                            : tier === 'SR'
                            ? 'Sapphire Steel'
                            : 'Burnished Silver'}
                        </td>
                        <td>{Math.round(CARD_TIER_META[tier].rate * 100)}%</td>
                        <td>{tier === 'R' ? '—' : tier === 'SR' ? '58%' : tier === 'SSR' ? '30%' : '12%'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="wiki-card">
              <h3 className="inline-ic"><Trophy size={15} /> Star Rank Ascension (Duplicates)</h3>
              <ul className="wiki-list">
                <li><strong>Rank 1 (1 Star)</strong>: 1 Copy (100% Passive Stats)</li>
                <li><strong>Rank 2 (2 Stars)</strong>: 2 Copies (<strong>145%</strong> Stats, +25% Crit Bonus)</li>
                <li><strong>Rank 3 (3 Stars)</strong>: 3 Copies (<strong>190%</strong> Stats, +50% Crit Bonus)</li>
                <li><strong>Rank 4 (4 Stars)</strong>: 6 Copies (<strong>235%</strong> Stats, +75% Crit Bonus)</li>
                <li><strong>Rank 5 (MAX)</strong>: 10 Copies (<strong>280%</strong> Stats, +100% Crit Bonus)</li>
              </ul>
            </div>
          </div>

          <h3 className="inline-ic" style={{ margin: '14px 0 8px' }}>
            <BookOpen size={15} /> Collection Set Categories &amp; Permanent Bonuses ({filteredSets.length})
          </h3>
          <div className="wiki-table-wrap">
            <table className="wiki-table">
              <thead>
                <tr>
                  <th>Set Name</th>
                  <th>Category</th>
                  <th>Permanent Stats</th>
                  <th>Claim Reward</th>
                </tr>
              </thead>
              <tbody>
                {filteredSets.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.category}</td>
                    <td>
                      +{s.bonus.atk} ATK, +{s.bonus.def} DEF, +{s.bonus.hp} HP, +{s.bonus.crit}% CRIT
                      {s.bonus.goldPct ? `, +${s.bonus.goldPct}% Gold` : ''}
                      {s.bonus.expPct ? `, +${s.bonus.expPct}% EXP` : ''}
                      {s.bonus.skillDmgPct ? `, +${s.bonus.skillDmgPct}% Skill` : ''}
                    </td>
                    <td>{s.claimReward.gold}G + {s.claimReward.tickets} Ticket(s)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: FORGE & GEAR */}
      {tab === 'forge' && (
        <div className="wiki-section">
          <div className="wiki-grid-2">
            <div className="wiki-card">
              <h3 className="inline-ic"><Swords size={15} /> Gear Rarity &amp; Enhancement</h3>
              <ul className="wiki-list">
                {Object.entries(RARITY_META).map(([k, r]) => (
                  <li key={k}>
                    <strong style={{ color: r.color }}>{r.label}</strong>: <code>{r.multiplier}x</code> Base Stat Multiplier
                  </li>
                ))}
                <li><strong>Blacksmith Enhance (+1 → +10)</strong>: Adds <strong>+16% gear stats per level</strong> (available inside Solhaven Sanctuary).</li>
              </ul>
            </div>

            <div className="wiki-card">
              <h3 className="inline-ic"><Map size={15} /> Biome Gathering Materials</h3>
              <ul className="wiki-list">
                {Object.entries(RESOURCE_TEMPLATES).map(([matKey, res]) => (
                  <li key={matKey}>
                    <strong>{res.name}</strong> — Gathered in <em>{BIOME_META[res.biome]?.name ?? res.biome}</em> (+{res.gold}G, +{res.exp} EXP)
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h3 className="inline-ic" style={{ margin: '14px 0 8px' }}>
            <Hammer size={15} /> Regional Relic Forge Recipes ({filteredRecipes.length})
          </h3>
          <div className="wiki-table-wrap">
            <table className="wiki-table">
              <thead>
                <tr>
                  <th>Relic</th>
                  <th>Slot / Lv</th>
                  <th>Stats</th>
                  <th>Cost &amp; Materials</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecipes.map((r) => (
                  <tr key={r.id}>
                    <td><strong style={{ color: RARITY_META[r.rarity].color }}>{r.name}</strong></td>
                    <td>{r.slot.toUpperCase()} • Lv.{r.levelReq}</td>
                    <td>ATK+{r.atkBonus} DEF+{r.defBonus} HP+{r.hpBonus}{r.critBonus > 0 ? ` CRIT+${r.critBonus}%` : ''}</td>
                    <td>
                      {r.goldCost}G • {Object.entries(r.materials).map(([k, v]) => `${RESOURCE_TEMPLATES[k]?.name ?? k} x${v}`).join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: PLAZA & COMMUNITY */}
      {tab === 'social' && (
        <div className="wiki-section">
          <div className="wiki-grid-2">
            <div className="wiki-card">
              <h3 className="inline-ic"><Users size={15} /> Party System (Ragnarok Even-Share)</h3>
              <ul className="wiki-list">
                <li>Open <strong>Plaza</strong> in the Top HUD to recruit up to <strong>3 Radiant Allies</strong> (4-Hero Party).</li>
                <li>Each recruited party member grants <strong>+8% EXP</strong> and <strong>+6% ATK/DEF</strong> in every battle.</li>
                <li>Full 4-Hero Party Total: <strong>+24% EXP</strong> &amp; <strong>+18% ATK/DEF</strong>!</li>
              </ul>
            </div>

            <div className="wiki-card">
              <h3 className="inline-ic"><Shield size={15} /> Guild Hall &amp; Vending Market</h3>
              <ul className="wiki-list">
                <li><strong>Guild Buffs</strong>: Join a Guild or found your own (200G). Each Guild Level (Lv.1–10) grants <strong>+3% ATK/DEF, +5% EXP, and +5% Gold</strong> — stacks with Party buffs!</li>
                <li><strong>Daily Guild Check-In</strong>: +250G &amp; +35 Guild EXP every day.</li>
                <li><strong>Player Vending Stalls</strong>: Buy Summon Tickets, Forge Reagents, and Rare/Epic Relics from Solhaven merchants, or vend your own bag gear for <strong>+35% extra Gold</strong>!</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </ModalDialog>
  );
};

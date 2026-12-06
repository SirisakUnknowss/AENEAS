import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coins,
  Dna,
  Flag,
  Gift,
  Heart,
  Layers,
  Lock,
  MapPin,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  StarEmpty,
  StarFilled,
  Swords,
  Ticket,
  Trophy,
  Zap,
} from './GameIcons';
import {
  CARD_BY_ID,
  CARD_SETS,
  CARD_TIER_META,
  computeCardCollectionBonus,
  evaluateCardSets,
  GACHA_CARDS,
} from '../data/cardData';
import { CardTier, GachaCard, PlayerState } from '../types/game';
import { ModalDialog } from './ModalDialog';

export interface GachaPullResult {
  card: GachaCard;
  isNew: boolean;
  leveledStar: boolean;
  stars: number;
}

interface CardCollectionModalProps {
  open: boolean;
  player: PlayerState;
  lastPull: GachaPullResult[];
  onClose: () => void;
  onSummon: (count: 1 | 10, useTicket: boolean) => void;
  onClaimSetReward: (setId: string) => void;
}

const PAGE_SIZE = 24;

function nextStarTarget(count: number): number | null {
  if (count < 2) return 2;
  if (count < 3) return 3;
  if (count < 6) return 6;
  if (count < 10) return 10;
  return null;
}

const StarRow: React.FC<{ stars: number; size?: number }> = ({ stars, size = 12 }) => (
  <span className="painted-star-row" aria-label={`${stars} of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) =>
      i < stars ? <StarFilled key={i} size={size} /> : <StarEmpty key={i} size={size} />,
    )}
  </span>
);

export const CardCollectionModal: React.FC<CardCollectionModalProps> = ({
  open,
  player,
  lastPull,
  onClose,
  onSummon,
  onClaimSetReward,
}) => {
  const [tab, setTab] = useState<'album' | 'sets' | 'gacha'>('album');
  const [setCategory, setSetCategory] = useState<string>('ALL');
  const [inspectCard, setInspectCard] = useState<GachaCard | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  // Filters & Pagination for 1,000-card Codex
  const [search, setSearch] = useState('');
  const [setFilter, setSetFilter] = useState<number>(0); // 0 = All Sets
  const [tierFilter, setTierFilter] = useState<CardTier | 'ALL'>('ALL');
  const [ownedFilter, setOwnedFilter] = useState<'ALL' | 'OWNED' | 'LOCKED'>('ALL');
  const [page, setPage] = useState(1);

  const cardsMap = player.cards ?? {};
  const ownedCount = Object.keys(cardsMap).length;
  const bonus = computeCardCollectionBonus(cardsMap);
  const setProgressList = useMemo(() => evaluateCardSets(cardsMap), [cardsMap]);
  const claimedSets = player.claimedCardSets ?? [];
  const unclaimedReadyCount = setProgressList.filter(
    (p) => p.completed && !claimedSets.includes(p.set.id)
  ).length;
  const tickets = player.gachaTickets ?? 0;

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GACHA_CARDS.filter((c) => {
      if (setFilter !== 0 && c.setId !== setFilter) return false;
      if (tierFilter !== 'ALL' && c.tier !== tierFilter) return false;
      const isOwned = Boolean(cardsMap[c.id]);
      if (ownedFilter === 'OWNED' && !isOwned) return false;
      if (ownedFilter === 'LOCKED' && isOwned) return false;
      if (q) {
        const hay = `${c.code} ${c.name} ${c.race} ${c.faction} ${c.setName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, setFilter, tierFilter, ownedFilter, cardsMap]);

  const totalPages = Math.max(1, Math.ceil(filteredCards.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageCards = filteredCards.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCardPopup = (card: GachaCard) => {
    setInspectCard(card);
    setIsFlipped(false);
  };

  const closeCardPopup = () => {
    setInspectCard(null);
    setIsFlipped(false);
  };

  return (
    <>
      <ModalDialog
        open={open}
        title={`Card Codex & Gacha Summon (${ownedCount} / ${GACHA_CARDS.length})`}
        onClose={() => {
          closeCardPopup();
          onClose();
        }}
        maxWidth="920px"
      >
        <div className="card-modal-top">
          <div className="tab-switcher">
            <button
              type="button"
              className={`tab-btn inline-ic ${tab === 'album' ? 'active' : ''}`}
              onClick={() => setTab('album')}
            >
              <BookOpen size={14} /> Codex ({ownedCount}/{GACHA_CARDS.length})
            </button>
            <button
              type="button"
              className={`tab-btn inline-ic ${tab === 'sets' ? 'active' : ''}`}
              onClick={() => setTab('sets')}
            >
              <Trophy size={14} /> Sets &amp; Rewards ({bonus.completedSetCount}/{setProgressList.length})
              {unclaimedReadyCount > 0 && <span className="tab-notify-dot">{unclaimedReadyCount}</span>}
            </button>
            <button
              type="button"
              className={`tab-btn inline-ic ${tab === 'gacha' ? 'active' : ''}`}
              onClick={() => setTab('gacha')}
            >
              <Sparkles size={14} /> Gacha Summon ({tickets})
            </button>
          </div>

          <div className="compact-stat-pills">
            <span className="inline-ic" title="Permanent Card Codex Bonus">
              <Swords size={12} color="#f87171" /> +{bonus.atk}
            </span>
            <span className="inline-ic" title="Permanent Card Codex Bonus">
              <Shield size={12} color="#60a5fa" /> +{bonus.def}
            </span>
            <span className="inline-ic" title="Permanent Card Codex Bonus">
              <Heart size={12} color="#4ade80" /> +{bonus.hp}
            </span>
            <span className="inline-ic" title="Permanent Card Codex Bonus">
              <Zap size={12} color="#fbbf24" /> +{bonus.crit}%
            </span>
            <span className="gold-text inline-ic">
              <Coins size={12} /> {player.gold}G
            </span>
          </div>
        </div>

        {tab === 'sets' ? (
          <div className="card-sets-panel">
            <div className="sets-summary-banner">
              <div>
                <h3 className="inline-ic" style={{ margin: '0 0 4px' }}>
                  <Trophy size={16} /> Collection Set Bonuses ({bonus.completedSetCount} / {setProgressList.length} Completed)
                </h3>
                <p className="muted small" style={{ margin: 0 }}>
                  Complete themed Card Categories to unlock permanent combat stats, Gold/EXP multipliers, Skill DMG boosts, and Summon Tickets!
                </p>
              </div>
              <div className="sets-active-totals">
                {bonus.goldPct > 0 && <span className="set-bonus-pill active">+{bonus.goldPct}% Gold</span>}
                {bonus.expPct > 0 && <span className="set-bonus-pill active">+{bonus.expPct}% EXP</span>}
                {bonus.skillDmgPct > 0 && <span className="set-bonus-pill active">+{bonus.skillDmgPct}% Skill DMG</span>}
                {bonus.goldPct === 0 && bonus.expPct === 0 && bonus.skillDmgPct === 0 && (
                  <span className="muted small">Complete any set below to activate bonus multipliers</span>
                )}
              </div>
            </div>

            <div className="codex-pill-group" style={{ marginBottom: 12 }}>
              {['ALL', 'Biome Bestiary', 'Boss Pantheon', 'Heroic Legends', 'Codex Milestone', 'Star Ascension'].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-pill ${setCategory === cat ? 'active' : ''}`}
                    onClick={() => setSetCategory(cat)}
                  >
                    {cat === 'ALL' ? 'All Categories' : cat}
                  </button>
                )
              )}
            </div>

            <div className="collection-set-grid">
              {setProgressList
                .filter((p) => setCategory === 'ALL' || p.set.category === setCategory)
                .map(({ set, current, target, completed }) => {
                  const claimed = claimedSets.includes(set.id);
                  const pct = Math.min(100, Math.round((current / target) * 100));
                  return (
                    <div key={set.id} className={`collection-set-card ${completed ? 'completed' : ''}`}>
                      <div className="collection-set-head">
                        <div>
                          <span className="set-category-tag">{set.category}</span>
                          <h4>{set.name}</h4>
                        </div>
                        <span className={`set-progress-badge ${completed ? 'done' : ''}`}>
                          {completed ? 'COMPLETED' : `${current} / ${target}`}
                        </span>
                      </div>

                      <p className="muted small" style={{ margin: '4px 0 8px' }}>
                        {set.description}
                      </p>

                      <div className="set-progress-bar">
                        <div className="set-progress-fill" style={{ width: `${pct}%` }} />
                      </div>

                      {set.requiredCardIds && (
                        <div className="set-req-cards">
                          {set.requiredCardIds.map((cid) => {
                            const cDef = CARD_BY_ID[cid];
                            const hasIt = Boolean(cardsMap[cid]);
                            return (
                              <span key={cid} className={`set-req-chip ${hasIt ? 'owned' : 'missing'}`}>
                                {hasIt ? <CheckCircle2 size={11} /> : <Lock size={10} />}
                                {cDef ? `${cDef.code} ${cDef.name}` : cid}
                              </span>
                            );
                          })}
                          {set.requiredSsrPlusCount && (
                            <span className={`set-req-chip ${completed ? 'owned' : 'missing'}`}>
                              Any {set.requiredSsrPlusCount} SSR/UR Cards
                            </span>
                          )}
                        </div>
                      )}

                      <div className="set-bonus-row">
                        <span className="muted small" style={{ fontWeight: 700 }}>Permanent Bonus:</span>
                        <span className={`set-bonus-pill ${completed ? 'active' : ''}`}>+{set.bonus.atk} ATK</span>
                        <span className={`set-bonus-pill ${completed ? 'active' : ''}`}>+{set.bonus.def} DEF</span>
                        <span className={`set-bonus-pill ${completed ? 'active' : ''}`}>+{set.bonus.hp} HP</span>
                        <span className={`set-bonus-pill ${completed ? 'active' : ''}`}>+{set.bonus.crit}% CRIT</span>
                        {set.bonus.goldPct && (
                          <span className={`set-bonus-pill ${completed ? 'active' : ''}`}>+{set.bonus.goldPct}% Gold</span>
                        )}
                        {set.bonus.expPct && (
                          <span className={`set-bonus-pill ${completed ? 'active' : ''}`}>+{set.bonus.expPct}% EXP</span>
                        )}
                        {set.bonus.skillDmgPct && (
                          <span className={`set-bonus-pill ${completed ? 'active' : ''}`}>
                            +{set.bonus.skillDmgPct}% Skill DMG
                          </span>
                        )}
                      </div>

                      <div className="set-claim-foot">
                        <span className="muted small inline-ic">
                          <Gift size={12} /> Reward: <strong className="gold-text">{set.claimReward.gold}G</strong> +{' '}
                          <strong>{set.claimReward.tickets} Ticket(s)</strong> • Title: <em>{set.claimReward.title}</em>
                        </span>
                        {completed ? (
                          claimed ? (
                            <span className="status-pill done inline-ic">
                              <CheckCircle2 size={13} /> Claimed
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn xs primary"
                              onClick={() => onClaimSetReward(set.id)}
                            >
                              Claim Reward
                            </button>
                          )
                        ) : (
                          <span className="muted small">In Progress</span>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        ) : tab === 'album' ? (
          <>
            {/* CODEX FILTER BAR */}
            <div className="codex-filter-bar">
              <div className="codex-search-wrap">
                <Search size={14} className="search-ic" />
                <input
                  type="text"
                  className="codex-search-input"
                  placeholder="Search 1,000 cards by name, #code, race..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <select
                className="codex-select"
                aria-label="Filter by Set"
                value={setFilter}
                onChange={(e) => {
                  setSetFilter(Number(e.target.value));
                  setPage(1);
                }}
              >
                <option value={0}>All Sets (1,000 Cards)</option>
                {CARD_SETS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (100)
                  </option>
                ))}
              </select>

              <div className="codex-pill-group">
                {(['ALL', 'UR', 'SSR', 'SR', 'R'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`filter-pill ${tierFilter === t ? 'active' : ''}`}
                    onClick={() => {
                      setTierFilter(t);
                      setPage(1);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="codex-pill-group">
                {(['ALL', 'OWNED', 'LOCKED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${ownedFilter === st ? 'active' : ''}`}
                    onClick={() => {
                      setOwnedFilter(st);
                      setPage(1);
                    }}
                  >
                    {st === 'ALL' ? 'All' : st === 'OWNED' ? 'Owned' : 'Locked'}
                  </button>
                ))}
              </div>
            </div>

            {/* 1,000-CARD PAGINATED GRID */}
            <div className="tcg-album-grid">
              {pageCards.map((card) => {
                const owned = cardsMap[card.id];
                const tier = CARD_TIER_META[card.tier];
                const starMult = owned ? 1 + (owned.stars - 1) * 0.45 : 1;

                return (
                  <button
                    key={card.id}
                    type="button"
                    className={`tcg-card tier-${card.tier} ${owned ? 'owned' : 'unowned'}`}
                    style={
                      owned
                        ? {
                            boxShadow: `0 8px 22px ${tier.glow}`,
                          }
                        : undefined
                    }
                    onClick={() => openCardPopup(card)}
                    title={owned ? 'Click to inspect & flip for Stats & Lore' : 'Locked — Click to preview teaser & drop location'}
                  >
                    {card.art && (
                      <img
                        src={card.art}
                        alt={card.name}
                        loading="lazy"
                        className={`tcg-full-art ${owned ? '' : 'silhouetted'}`}
                        style={owned && card.artFilter ? { filter: card.artFilter } : undefined}
                      />
                    )}

                    <div className="tcg-top-bar">
                      <span className="tcg-code">{card.code}</span>
                      <span className="tcg-top-right">
                        {!owned && (
                          <span className="tcg-lock-badge" title="Locked">
                            <Lock size={10} />
                          </span>
                        )}
                        <span
                          className="tcg-tier-chip"
                          style={{
                            background: owned ? tier.color : '#475569',
                            color: owned ? '#020617' : '#e2e8f0',
                          }}
                        >
                          {card.tier}
                        </span>
                      </span>
                    </div>

                    <div className="tcg-bottom-scrim">
                      <div className="tcg-title">{owned ? card.name : '???'}</div>
                      {owned ? (
                        <>
                          <div className="tcg-race-mini">{card.race}</div>
                          <div className="tcg-stars">
                            <StarRow stars={owned.stars} size={10} /> <span>x{owned.count}</span>
                          </div>
                          <div className="tcg-stat-line">
                            {card.bonusAtk > 0 && <span>ATK+{Math.round(card.bonusAtk * starMult)}</span>}
                            {card.bonusHp > 0 && <span>HP+{Math.round(card.bonusHp * starMult)}</span>}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="tcg-race-mini locked-race">{card.race}</div>
                          <div className="tcg-hint">{card.lore}</div>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* PAGINATION BAR */}
            <div className="codex-pagination">
              <span className="muted small">
                Showing {filteredCards.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredCards.length)} of {filteredCards.length} cards
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="btn xs subtle"
                  disabled={safePage <= 1}
                  onClick={() => setPage(1)}
                >
                  First
                </button>
                <button
                  type="button"
                  className="btn xs subtle"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <span className="page-indicator">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  className="btn xs subtle"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  className="btn xs subtle"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(totalPages)}
                >
                  Last
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="gacha-banner-wrap">
            <div className="gacha-hero-banner">
              <div>
                <h2 className="inline-ic">
                  <Sparkles size={17} color="#fbbf24" /> Gacha Banner: 1,000 Dawnlight Chronicles of Ilyria
                </h2>
                <p className="muted small">
                  Collect all 1,000 Full-Art TCG cards across 10 Expansions for permanent passive bonuses! Duplicates raise Star Rank up to Rank 5 • Rates: UR 3% / SSR 11% / SR 28% / R 58%
                </p>
              </div>
              <div className="gacha-wallet">
                <span className="inline-ic">
                  <Ticket size={14} color="#38bdf8" /> Tickets: <strong>{tickets}</strong>
                </span>
                <span className="gold-text inline-ic">
                  <Coins size={14} /> {player.gold} Gold
                </span>
              </div>
            </div>

            <div className="gacha-pull-actions">
              {tickets > 0 && (
                <button
                  type="button"
                  className="btn accent"
                  onClick={() => onSummon(1, true)}
                >
                  <Ticket size={15} /> Free Ticket Summon ({tickets})
                </button>
              )}
              <button
                type="button"
                className="btn primary"
                disabled={player.gold < 120}
                onClick={() => onSummon(1, false)}
              >
                <Layers size={15} /> Summon 1x (120 Gold)
              </button>
              <button
                type="button"
                className="btn skill"
                disabled={player.gold < 1000}
                onClick={() => onSummon(10, false)}
              >
                <span className="inline-ic">
                  <Sparkles size={14} /> Summon 10x — Guaranteed SR+ (1,000 Gold)
                </span>
              </button>
            </div>

            {lastPull.length > 0 && (
              <div className="gacha-results-box">
                <div className="panel-subhead">
                  <span>Latest Summon ({lastPull.length}) — Click any card to flip & inspect</span>
                </div>
                <div className="gacha-reveal-grid">
                  {lastPull.map((res, idx) => {
                    const tier = CARD_TIER_META[res.card.tier];
                    return (
                      <button
                        key={`${res.card.id}_${idx}`}
                        type="button"
                        className={`tcg-card compact tier-${res.card.tier} owned reveal-pop`}
                        style={{
                          boxShadow: `0 6px 18px ${tier.glow}`,
                        }}
                        onClick={() => openCardPopup(res.card)}
                      >
                        {res.card.art && (
                          <img
                            src={res.card.art}
                            alt={res.card.name}
                            className="tcg-full-art"
                            style={res.card.artFilter ? { filter: res.card.artFilter } : undefined}
                          />
                        )}
                        <div className="tcg-top-bar">
                          <span className="tcg-tier-chip" style={{ background: tier.color }}>
                            {res.card.tier}
                          </span>
                          {res.isNew ? (
                            <span className="pull-badge new">NEW!</span>
                          ) : res.leveledStar ? (
                            <span className="pull-badge star">STAR UP!</span>
                          ) : (
                            <span className="pull-badge dup">R{res.stars}</span>
                          )}
                        </div>
                        <div className="tcg-bottom-scrim compact">
                          <div className="tcg-title sm">{res.card.name}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </ModalDialog>

      {/* 3D FLIPPABLE CARD POPUP INSPECTOR (WORKS FOR OWNED & GRAYSCALE LOCKED TEASER) */}
      {inspectCard && (() => {
        const owned = cardsMap[inspectCard.id];
        const tier = CARD_TIER_META[inspectCard.tier];
        const stars = owned?.stars ?? 0;
        const count = owned?.count ?? 0;
        const starMult = owned ? 1 + (stars - 1) * 0.45 : 1;
        const critMult = owned ? 1 + (stars - 1) * 0.25 : 1;
        const nextReq = owned ? nextStarTarget(count) : 1;

        return (
          <ModalDialog
            open={Boolean(inspectCard)}
            title={
              owned
                ? `[${inspectCard.tier}] ${inspectCard.name}`
                : `[${inspectCard.tier}] Undiscovered Card (${inspectCard.code})`
            }
            onClose={closeCardPopup}
            maxWidth="430px"
          >
            <div className="flip-popup-stage">
              <button
                type="button"
                className="flip-scene"
                onClick={() => setIsFlipped((f) => !f)}
                aria-label={isFlipped ? 'Flip to card art' : 'Flip to view stats and lore'}
              >
                <div className={`flip-card-inner ${isFlipped ? 'is-flipped' : ''}`}>
                  {/* FRONT FACE */}
                  <div
                    className={`flip-face flip-front tcg-card tier-${inspectCard.tier} ${owned ? 'owned' : 'unowned'}`}
                    style={
                      owned
                        ? { boxShadow: `0 16px 40px ${tier.glow}` }
                        : { boxShadow: '0 16px 36px rgba(0,0,0,0.72)' }
                    }
                  >
                    {inspectCard.art && (
                      <img
                        src={inspectCard.art}
                        alt={inspectCard.name}
                        className={`tcg-full-art ${owned ? '' : 'silhouetted'}`}
                        style={owned && inspectCard.artFilter ? { filter: inspectCard.artFilter } : undefined}
                      />
                    )}
                    <div className="tcg-top-bar">
                      <span className="tcg-code">{inspectCard.code}</span>
                      <span className="tcg-top-right">
                        {!owned && (
                          <span className="tcg-lock-badge">
                            <Lock size={11} />
                          </span>
                        )}
                        <span
                          className="tcg-tier-chip"
                          style={{
                            background: owned ? tier.color : '#475569',
                            color: owned ? '#020617' : '#e2e8f0',
                          }}
                        >
                          {inspectCard.tier}
                        </span>
                      </span>
                    </div>
                    <div className="tcg-bottom-scrim popup-scrim">
                      <div className="flip-front-title">{owned ? inspectCard.name : '??? (Locked)'}</div>
                      <div className="tcg-subtitle">
                        {inspectCard.race} • {inspectCard.faction}
                      </div>
                      <div className="flip-front-stars">
                        {owned ? (
                          <>
                            <StarRow stars={stars} size={13} /> <span>x{count}</span>
                          </>
                        ) : (
                          <span className="muted small">Summon or defeat monsters to unlock</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div
                    className={`flip-face flip-back tcg-card-frame tier-${inspectCard.tier} ${owned ? 'owned' : 'unowned'}`}
                    style={{
                      background: owned
                        ? tier.bg
                        : 'linear-gradient(155deg, rgba(28, 22, 16, 0.96), rgba(14, 10, 7, 0.99))',
                      boxShadow: owned ? `0 16px 40px ${tier.glow}` : '0 16px 36px rgba(0,0,0,0.72)',
                    }}
                  >
                    <div className="flip-back-head">
                      <span className="tcg-code">{inspectCard.code} • {inspectCard.setName.split(':')[0]}</span>
                      <span
                        className="tcg-tier-chip"
                        style={{
                          background: owned ? tier.color : '#5c4a35',
                          color: owned ? '#020617' : '#f3e5c8',
                        }}
                      >
                        {inspectCard.tier} CARD
                      </span>
                    </div>

                    <div className="flip-back-identity">
                      <div className="flip-back-name">{owned ? inspectCard.name : '??? (Locked)'}</div>
                      <div className="flip-back-lineage inline-ic center">
                        <Dna size={12} /> {inspectCard.race} • <Flag size={11} /> {inspectCard.faction}
                      </div>
                      <div className="flip-back-stars">
                        <StarRow stars={stars} size={16} />
                      </div>
                      <div className="muted small">
                        {owned
                          ? `Owned: ${count} ${nextReq ? `(${nextReq - count} more for Rank ${stars + 1})` : '(MAX Rank 5)'}`
                          : 'Locked — Collect to activate passive stats'}
                      </div>
                    </div>

                    <div className="flip-stat-box">
                      <div className="flip-stat-heading">
                        {owned ? 'Permanent Passive Bonus' : 'Unlockable Passive Bonus'}
                      </div>
                      <div className="flip-stat-grid">
                        <div className="flip-stat-item">
                          <span className="inline-ic"><Swords size={12} color="#f87171" /> ATK</span>
                          <strong>{owned ? `+${Math.round(inspectCard.bonusAtk * starMult)}` : '???'}</strong>
                        </div>
                        <div className="flip-stat-item">
                          <span className="inline-ic"><Shield size={12} color="#60a5fa" /> DEF</span>
                          <strong>{owned ? `+${Math.round(inspectCard.bonusDef * starMult)}` : '???'}</strong>
                        </div>
                        <div className="flip-stat-item">
                          <span className="inline-ic"><Heart size={12} color="#4ade80" /> Max HP</span>
                          <strong>{owned ? `+${Math.round(inspectCard.bonusHp * starMult)}` : '???'}</strong>
                        </div>
                        <div className="flip-stat-item">
                          <span className="inline-ic"><Zap size={12} color="#fbbf24" /> CRIT</span>
                          <strong>{owned ? `+${Math.round(inspectCard.bonusCrit * critMult)}%` : '???'}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flip-lore-box">
                      <div className="flip-story-text">{inspectCard.storyLink}</div>
                      <div className="muted small inline-ic" style={{ marginTop: 4 }}>
                        <MapPin size={11} /> {inspectCard.lore}
                      </div>
                    </div>
                  </div>
                </div>
              </button>

              <div className="flip-popup-controls">
                <button
                  type="button"
                  className="btn primary full"
                  onClick={() => setIsFlipped((f) => !f)}
                >
                  <RefreshCw size={15} /> {isFlipped ? 'Flip to Card Art' : 'Flip for Stats & Lore'}
                </button>
              </div>
            </div>
          </ModalDialog>
        );
      })()}
    </>
  );
};

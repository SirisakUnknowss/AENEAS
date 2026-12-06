import React, { useMemo, useState } from 'react';
import { Coins, Gem, Gift, Sparkles, Swords } from './GameIcons';
import { CLASSES, ELEMENTAL_STONE_META, generateElementalStone, generateItem, RARITY_META } from '../data/worldData';
import { computeReferencePrice } from '../engine/gameLogic';
import { ClassId, ElementalStone, Item, PlayerState, Rarity, StoneElement } from '../types/game';
import { ModalDialog } from './ModalDialog';

interface MarketNpcListing {
  id: string;
  seller: string;
  kind: 'item' | 'stone';
  item?: Item;
  stone?: ElementalStone;
  price: number;
  baseValue: number;
}

function createNpcMarketPool(playerLevel: number): MarketNpcListing[] {
  const lv = Math.max(1, playerLevel);
  const w1 = { ...generateItem(lv, 'rare', 'weapon'), classReq: 'vanguard' as ClassId };
  const w2 = { ...generateItem(lv, 'rare', 'weapon'), classReq: 'arcanist' as ClassId };
  const r1 = generateItem(lv, 'epic', 'ring');
  const n1 = generateItem(lv, 'rare', 'necklace');
  const items: MarketNpcListing[] = [
    {
      id: 'mkt_w1',
      seller: 'MerchantHelena',
      kind: 'item',
      item: w1,
      price: Math.round((45 + lv * 18) * 1.4),
      baseValue: Math.round((45 + lv * 18) * 1.3),
    },
    {
      id: 'mkt_w2',
      seller: 'ArcaneBroker',
      kind: 'item',
      item: w2,
      price: Math.round((48 + lv * 18) * 1.45),
      baseValue: Math.round((48 + lv * 18) * 1.35),
    },
    {
      id: 'mkt_r1',
      seller: 'SolhavenJeweler',
      kind: 'item',
      item: r1,
      price: Math.round((60 + lv * 22) * 1.8),
      baseValue: Math.round((60 + lv * 22) * 1.7),
    },
    {
      id: 'mkt_n1',
      seller: 'DawnlightTrader',
      kind: 'item',
      item: n1,
      price: Math.round((50 + lv * 16) * 1.5),
      baseValue: Math.round((50 + lv * 16) * 1.45),
    },
  ];
  const elements: StoneElement[] = ['fire', 'water', 'wind', 'earth'];
  const stones: MarketNpcListing[] = elements.map((el, idx) => {
    const st = generateElementalStone(el, idx === 0 ? 'epic' : 'rare');
    return {
      id: `mkt_st_${el}`,
      seller: `MinerGuild_${el.toUpperCase()}`,
      kind: 'stone',
      stone: st,
      price: Math.round(st.value * 1.15),
      baseValue: st.value,
    };
  });
  return [...items, ...stones];
}

interface CentralMarketModalProps {
  open: boolean;
  player: PlayerState;
  onClose: () => void;
  onBuyItem: (item: Item, price: number, refKey: string) => void;
  onBuyStone: (stone: ElementalStone, price: number, refKey: string) => void;
  onListItem: (itemId: string, price: number, refPrice: number) => void;
  onListStone: (stoneId: string, price: number, refPrice: number) => void;
  onCancelListing: (listingId: string) => void;
  onCompleteSale: (listingId: string) => void;
  onClaimMail: (mailId: string) => void;
}

export const CentralMarketModal: React.FC<CentralMarketModalProps> = ({
  open,
  player,
  onClose,
  onBuyItem,
  onBuyStone,
  onListItem,
  onListStone,
  onCancelListing,
  onCompleteSale,
  onClaimMail,
}) => {
  const [tab, setTab] = useState<'buy' | 'sell' | 'mail'>('buy');
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'item' | 'stone'>('all');
  const [classFilter, setClassFilter] = useState<'all' | ClassId>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | Rarity>('all');
  const [elementFilter, setElementFilter] = useState<'all' | StoneElement>('all');
  const [confirmBuy, setConfirmBuy] = useState<MarketNpcListing | null>(null);
  const [priceInputs, setPriceInputs] = useState<Record<string, string>>({});
  const [abnormalWarning, setAbnormalWarning] = useState<string | null>(null);

  const marketPool = useMemo(() => createNpcMarketPool(player.level), [player.level]);
  const listings = player.marketListings ?? [];
  const mailbox = player.mailbox ?? [];
  const unclaimedMailCount = mailbox.filter((m) => !m.claimed).length;
  const history = player.marketSaleHistory ?? {};

  const filteredPool = marketPool.filter((entry) => {
    if (kindFilter !== 'all' && entry.kind !== kindFilter) return false;
    const name = entry.item?.name ?? entry.stone?.name ?? '';
    if (search.trim() && !name.toLowerCase().includes(search.trim().toLowerCase())) return false;
    const rar = entry.item?.rarity ?? entry.stone?.rarity ?? 'common';
    if (rarityFilter !== 'all' && rar !== rarityFilter) return false;
    if (classFilter !== 'all') {
      if (entry.kind !== 'item') return false;
      if (entry.item?.classReq && entry.item.classReq !== classFilter) return false;
    }
    if (elementFilter !== 'all') {
      if (entry.kind !== 'stone' || entry.stone?.element !== elementFilter) return false;
    }
    return true;
  });

  const minPrice = filteredPool.length > 0 ? Math.min(...filteredPool.map((p) => p.price)) : 0;
  const maxPrice = filteredPool.length > 0 ? Math.max(...filteredPool.map((p) => p.price)) : 0;

  return (
    <ModalDialog open={open} title="Central Market & Mailbox (ตลาดกลาง & กล่องจดหมาย)" onClose={onClose} maxWidth="840px">
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button className={`btn ${tab === 'buy' ? 'primary' : 'subtle'}`} onClick={() => setTab('buy')}>
          <Coins size={14} /> Browse Market
        </button>
        <button className={`btn ${tab === 'sell' ? 'primary' : 'subtle'}`} onClick={() => setTab('sell')}>
          <Swords size={14} /> My Listings ({listings.length}/5)
        </button>
        <button className={`btn ${tab === 'mail' ? 'primary' : 'subtle'}`} onClick={() => setTab('mail')}>
          <Gift size={14} /> Mailbox ({unclaimedMailCount} Unclaimed)
        </button>
        <span className="gold-text inline-ic" style={{ marginLeft: 'auto' }}>
          <Coins size={14} /> {player.gold} G
        </span>
      </div>

      {tab === 'buy' && (
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Search name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: 150, padding: '6px 10px', borderRadius: 6, background: '#0f172a', color: '#fff', border: '1px solid #334155' }}
            />
            <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value as 'all' | 'item' | 'stone')} style={{ padding: 6, borderRadius: 6, background: '#0f172a', color: '#fff', border: '1px solid #334155' }}>
              <option value="all">All Types</option>
              <option value="item">Equipment</option>
              <option value="stone">Elemental Stone</option>
            </select>
            <select value={classFilter} onChange={(e) => setClassFilter(e.target.value as 'all' | ClassId)} style={{ padding: 6, borderRadius: 6, background: '#0f172a', color: '#fff', border: '1px solid #334155' }}>
              <option value="all">All Classes</option>
              {Object.values(CLASSES).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select value={rarityFilter} onChange={(e) => setRarityFilter(e.target.value as 'all' | Rarity)} style={{ padding: 6, borderRadius: 6, background: '#0f172a', color: '#fff', border: '1px solid #334155' }}>
              <option value="all">All Rarities</option>
              <option value="common">Common</option>
              <option value="rare">Rare</option>
              <option value="epic">Epic</option>
              <option value="legendary">Legendary</option>
            </select>
            <select value={elementFilter} onChange={(e) => setElementFilter(e.target.value as 'all' | StoneElement)} style={{ padding: 6, borderRadius: 6, background: '#0f172a', color: '#fff', border: '1px solid #334155' }}>
              <option value="all">All Elements</option>
              <option value="fire">Fire (ไฟ)</option>
              <option value="water">Water (น้ำ)</option>
              <option value="wind">Wind (ลม)</option>
              <option value="earth">Earth (ดิน)</option>
            </select>
          </div>

          <div className="muted small" style={{ marginBottom: 8 }}>
            Market Range: Min {minPrice}G / Max {maxPrice}G • สกุลเงินเดียว ไม่มีโอนเงินตรง • ยืนยันชื่อและราคาก่อนซื้อ
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
            {filteredPool.map((entry) => {
              const name = entry.item?.name ?? entry.stone?.name ?? 'Item';
              const rar = entry.item?.rarity ?? entry.stone?.rarity ?? 'common';
              const refKey = entry.kind === 'stone' ? `stone_${entry.stone?.element}_${rar}` : `item_${entry.item?.slot}_${rar}`;
              const refPrice = computeReferencePrice(entry.baseValue, history[refKey]);
              const abnormal = entry.price > refPrice * 1.5 || entry.price < refPrice * 0.5;
              return (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'rgba(15,23,42,0.75)',
                    border: `1px solid ${RARITY_META[rar].color}`,
                  }}
                >
                  <div>
                    <strong style={{ color: RARITY_META[rar].color }}>{name}</strong>{' '}
                    <span className="muted small">
                      by {entry.seller}
                      {entry.item?.classReq ? ` • ${CLASSES[entry.item.classReq].name}` : ''}
                    </span>
                    <div className="muted small">
                      Ref Price (ราคากลาง): {refPrice}G {abnormal ? '⚠️ Abnormal Price' : ''}
                      {entry.stone ? ` • ${ELEMENTAL_STONE_META[entry.stone.element].nameTh} (${entry.stone.usesLeft} uses)` : ''}
                    </div>
                  </div>
                  <button
                    className="btn primary"
                    disabled={player.gold < entry.price}
                    onClick={() => setConfirmBuy(entry)}
                  >
                    Buy ({entry.price}G)
                  </button>
                </div>
              );
            })}
          </div>

          {confirmBuy && (
            <div style={{ marginTop: 12, padding: 12, borderRadius: 8, background: 'rgba(30,41,59,0.95)', border: '1px solid #fbbf24' }}>
              <strong>Confirm Purchase (ยืนยันการซื้อ)</strong>
              <div className="muted small" style={{ margin: '4px 0 8px' }}>
                Item: <strong>{confirmBuy.item?.name ?? confirmBuy.stone?.name}</strong> • Price: <strong>{confirmBuy.price} Gold</strong>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn primary"
                  onClick={() => {
                    const rar = confirmBuy.item?.rarity ?? confirmBuy.stone?.rarity ?? 'common';
                    const refKey =
                      confirmBuy.kind === 'stone'
                        ? `stone_${confirmBuy.stone?.element}_${rar}`
                        : `item_${confirmBuy.item?.slot}_${rar}`;
                    if (confirmBuy.kind === 'item' && confirmBuy.item) {
                      onBuyItem(confirmBuy.item, confirmBuy.price, refKey);
                    } else if (confirmBuy.kind === 'stone' && confirmBuy.stone) {
                      onBuyStone(confirmBuy.stone, confirmBuy.price, refKey);
                    }
                    setConfirmBuy(null);
                  }}
                >
                  Confirm Buy
                </button>
                <button className="btn subtle" onClick={() => setConfirmBuy(null)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'sell' && (
        <div>
          <div className="muted small" style={{ marginBottom: 10 }}>
            สูงสุด 5 ช่องขายต่อตัวละคร • ค่าธรรมเนียม 5% เมื่อขายสำเร็จ (ส่งเงินเข้ากล่องจดหมาย) • ประกาศไม่หมดอายุ ยกเลิกเองได้ • ไอเทมที่ลงขายจะถูกล็อก
          </div>
          {abnormalWarning && (
            <div style={{ marginBottom: 10, padding: '8px 10px', borderRadius: 6, background: 'rgba(234, 179, 8, 0.16)', border: '1px solid #eab308', fontSize: 12 }}>
              ⚠️ {abnormalWarning}
            </div>
          )}

          {listings.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <strong className="small">Active Listings ({listings.length}/5)</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                {listings.map((l) => {
                  const name = l.item?.name ?? l.stone?.name ?? 'Item';
                  const netGold = Math.floor(l.price * 0.95);
                  return (
                    <div
                      key={l.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'rgba(15,23,42,0.75)',
                        border: '1px solid rgba(148,163,184,0.3)',
                      }}
                    >
                      <div>
                        <strong>{name}</strong>{' '}
                        <span className="gold-text">{l.price}G</span>{' '}
                        <span className="muted small">(Net after 5% fee: {netGold}G • Ref: {l.referencePrice}G)</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn xs primary" onClick={() => onCompleteSale(l.id)}>
                          Sell Now (Sim)
                        </button>
                        <button className="btn xs subtle" onClick={() => onCancelListing(l.id)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <strong className="small">List Equipment from Bag</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6, maxHeight: 180, overflowY: 'auto' }}>
                {player.inventory.map((it) => {
                  const refPrice = computeReferencePrice(it.value, history[`item_${it.slot}_${it.rarity}`]);
                  const val = Number(priceInputs[it.id] ?? refPrice);
                  const abnormal = val > refPrice * 2 || val < refPrice * 0.5;
                  return (
                    <div key={it.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span style={{ flex: 1, fontSize: 12, color: RARITY_META[it.rarity].color }}>
                        {it.name} {abnormal ? '⚠️' : ''}
                      </span>
                      <input
                        type="number"
                        min={1}
                        value={priceInputs[it.id] ?? String(refPrice)}
                        onChange={(e) => setPriceInputs((p) => ({ ...p, [it.id]: e.target.value }))}
                        style={{ width: 70, padding: 4, borderRadius: 4, background: '#0f172a', color: '#fff', border: '1px solid #334155' }}
                      />
                      <button
                        className="btn xs primary"
                        disabled={listings.length >= 5 || !val || val < 1}
                        onClick={() => {
                          if (abnormal) {
                            setAbnormalWarning(`Price ${val}G deviates strongly from Reference Price ${refPrice}G (listed with warning).`);
                          } else {
                            setAbnormalWarning(null);
                          }
                          onListItem(it.id, val, refPrice);
                        }}
                      >
                        List
                      </button>
                    </div>
                  );
                })}
                {player.inventory.length === 0 && <span className="muted small">No equipment in bag.</span>}
              </div>
            </div>

            <div>
              <strong className="small">List Elemental Stones</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6, maxHeight: 180, overflowY: 'auto' }}>
                {(player.elementalStones ?? []).map((st) => {
                  const refPrice = computeReferencePrice(st.value, history[`stone_${st.element}_${st.rarity}`]);
                  const val = Number(priceInputs[st.id] ?? refPrice);
                  const abnormal = val > refPrice * 2 || val < refPrice * 0.5;
                  return (
                    <div key={st.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span style={{ flex: 1, fontSize: 12, color: ELEMENTAL_STONE_META[st.element].color }}>
                        <Gem size={11} /> {st.name} {abnormal ? '⚠️' : ''}
                      </span>
                      <input
                        type="number"
                        min={1}
                        value={priceInputs[st.id] ?? String(refPrice)}
                        onChange={(e) => setPriceInputs((p) => ({ ...p, [st.id]: e.target.value }))}
                        style={{ width: 70, padding: 4, borderRadius: 4, background: '#0f172a', color: '#fff', border: '1px solid #334155' }}
                      />
                      <button
                        className="btn xs primary"
                        disabled={listings.length >= 5 || !val || val < 1}
                        onClick={() => {
                          if (abnormal) {
                            setAbnormalWarning(`Price ${val}G deviates strongly from Reference Price ${refPrice}G (listed with warning).`);
                          } else {
                            setAbnormalWarning(null);
                          }
                          onListStone(st.id, val, refPrice);
                        }}
                      >
                        List
                      </button>
                    </div>
                  );
                })}
                {(player.elementalStones ?? []).length === 0 && <span className="muted small">No elemental stones.</span>}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'mail' && (
        <div>
          <div className="muted small" style={{ marginBottom: 10 }}>
            กล่องจดหมายไม่จำกัดจำนวนและเวลา • เงินขายสุทธิหลังหักค่าธรรมเนียม 5% และของที่ซื้อตอนกระเป๋าเต็มจะส่งมาที่นี่
          </div>
          {mailbox.length === 0 ? (
            <div className="muted small">Mailbox is empty.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto' }}>
              {mailbox.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: 'rgba(15,23,42,0.75)',
                    border: m.claimed ? '1px solid rgba(148,163,184,0.2)' : '1px solid #fbbf24',
                    opacity: m.claimed ? 0.6 : 1,
                  }}
                >
                  <div>
                    <strong><Sparkles size={12} /> {m.title}</strong>
                    <div className="muted small">{m.body}</div>
                  </div>
                  <button
                    className="btn xs primary"
                    disabled={m.claimed}
                    onClick={() => onClaimMail(m.id)}
                  >
                    {m.claimed ? 'Claimed' : 'Claim'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ModalDialog>
  );
};

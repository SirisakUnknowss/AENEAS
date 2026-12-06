import React, { useState } from 'react';
import { Backpack, Coins, Gem, Lock, Sparkles } from './GameIcons';
import { ELEMENTAL_STONE_META, RARITY_META } from '../data/worldData';
import { storageExpandCost } from '../engine/gameLogic';
import { PlayerState, StorageEntry } from '../types/game';
import { ModalDialog } from './ModalDialog';

interface StorageModalProps {
  open: boolean;
  player: PlayerState;
  inDungeon: boolean;
  onClose: () => void;
  onExpand: () => void;
  onDepositItem: (itemId: string) => void;
  onDepositStone: (stoneId: string) => void;
  onDepositMaterial: (materialId: string) => void;
  onWithdrawSlot: (slotIndex: number) => void;
  onSwapSlots: (fromIndex: number, toIndex: number) => void;
}

export const StorageModal: React.FC<StorageModalProps> = ({
  open,
  player,
  inDungeon,
  onClose,
  onExpand,
  onDepositItem,
  onDepositStone,
  onDepositMaterial,
  onWithdrawSlot,
  onSwapSlots,
}) => {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const capacity = player.storageCapacity ?? 100;
  const expansions = player.storageExpansions ?? 0;
  const expandCost = storageExpandCost(expansions);
  const rawSlots = player.storageSlots ?? [];
  const slots: Array<StorageEntry | null> = Array.from(
    { length: capacity },
    (_, i) => rawSlots[i] ?? null
  );
  const usedCount = slots.filter(Boolean).length;

  const stones = player.elementalStones ?? [];
  const matEntries = Object.entries(player.materials).filter(([, qty]) => qty > 0);

  return (
    <ModalDialog
      open={open}
      title={`Personal Storage (คลังส่วนตัว ${usedCount}/${capacity})`}
      onClose={onClose}
      maxWidth="860px"
    >
      {inDungeon ? (
        <div style={{ padding: 24, textAlign: 'center' }}>
          <Lock size={32} style={{ color: '#f87171', marginBottom: 8 }} />
          <div>
            <strong>Storage is locked inside Dungeons!</strong>
          </div>
          <div className="muted small" style={{ marginTop: 4 }}>
            คลังส่วนตัวเปิดได้ทุกที่ (รวมถึงระหว่างต่อสู้ในแผนที่ทั่วไป) ยกเว้นภายในดันเจี้ยน
          </div>
        </div>
      ) : (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <span className="muted small">
              ลากวางเพื่อจัดเรียงเอง (ไม่มีจัดเรียงอัตโนมัติ) • อุปกรณ์และหินธาตุไม่ซ้อนกอง • ไอเทมทั่วไปซ้อนสูงสุด 99 ชิ้น
            </span>
            <button
              className="btn primary"
              disabled={player.gold < expandCost}
              onClick={onExpand}
            >
              <Coins size={13} /> Expand +10 Slots ({expandCost}G)
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(10, minmax(0, 1fr))',
              gap: 6,
              maxHeight: 260,
              overflowY: 'auto',
              padding: 6,
              borderRadius: 8,
              background: 'rgba(15, 23, 42, 0.7)',
              border: '1px solid rgba(148,163,184,0.2)',
            }}
          >
            {slots.map((entry, idx) => {
              const borderColor = entry
                ? entry.kind === 'item' && entry.item
                  ? RARITY_META[entry.item.rarity].color
                  : entry.kind === 'stone' && entry.stone
                  ? ELEMENTAL_STONE_META[entry.stone.element].color
                  : '#64748b'
                : 'rgba(148,163,184,0.18)';
              return (
                <div
                  key={idx}
                  draggable={Boolean(entry)}
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      onSwapSlots(dragIndex, idx);
                    }
                    setDragIndex(null);
                  }}
                  onClick={() => entry && onWithdrawSlot(idx)}
                  title={
                    entry
                      ? entry.kind === 'item' && entry.item
                        ? `${entry.item.name} (Click to withdraw, Drag to move)`
                        : entry.kind === 'stone' && entry.stone
                        ? `${entry.stone.name} (${entry.stone.usesLeft}/${entry.stone.maxUses}) (Click to withdraw)`
                        : `${entry.materialId} x${entry.qty ?? 1} (Click to withdraw)`
                      : `Empty Slot #${idx + 1}`
                  }
                  style={{
                    height: 48,
                    borderRadius: 6,
                    border: `1px solid ${borderColor}`,
                    background: entry ? 'rgba(30, 41, 59, 0.85)' : 'rgba(15, 23, 42, 0.45)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    padding: 2,
                    cursor: entry ? 'grab' : 'default',
                    textAlign: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {entry ? (
                    entry.kind === 'item' && entry.item ? (
                      <>
                        <Backpack size={12} style={{ color: borderColor }} />
                        <span style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', width: '100%' }}>
                          {entry.item.name.split(' ').slice(-1)[0]}
                          {entry.item.enhanceLevel > 0 ? `+${entry.item.enhanceLevel}` : ''}
                        </span>
                      </>
                    ) : entry.kind === 'stone' && entry.stone ? (
                      <>
                        <Gem size={12} style={{ color: borderColor }} />
                        <span>{ELEMENTAL_STONE_META[entry.stone.element].name.split(' ')[0]}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={12} style={{ color: '#94a3b8' }} />
                        <span>x{entry.qty ?? 1}</span>
                      </>
                    )
                  ) : (
                    <span className="muted" style={{ fontSize: 9 }}>{idx + 1}</span>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 12 }}>
            <div>
              <div className="muted small" style={{ marginBottom: 4 }}>Deposit Equipment ({player.inventory.length})</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 120, overflowY: 'auto' }}>
                {player.inventory.map((it) => (
                  <button
                    key={it.id}
                    className="btn xs subtle"
                    onClick={() => onDepositItem(it.id)}
                    style={{ justifyContent: 'space-between' }}
                  >
                    <span style={{ color: RARITY_META[it.rarity].color }}>{it.name}</span>
                    <span>Store</span>
                  </button>
                ))}
                {player.inventory.length === 0 && <span className="muted small">None</span>}
              </div>
            </div>

            <div>
              <div className="muted small" style={{ marginBottom: 4 }}>Deposit Elemental Stones ({stones.length})</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 120, overflowY: 'auto' }}>
                {stones.map((st) => (
                  <button
                    key={st.id}
                    className="btn xs subtle"
                    onClick={() => onDepositStone(st.id)}
                    style={{ justifyContent: 'space-between' }}
                  >
                    <span style={{ color: ELEMENTAL_STONE_META[st.element].color }}>{st.name}</span>
                    <span>Store</span>
                  </button>
                ))}
                {stones.length === 0 && <span className="muted small">None</span>}
              </div>
            </div>

            <div>
              <div className="muted small" style={{ marginBottom: 4 }}>Deposit Materials (Stack ≤99)</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 120, overflowY: 'auto' }}>
                {matEntries.map(([matId, qty]) => (
                  <button
                    key={matId}
                    className="btn xs subtle"
                    onClick={() => onDepositMaterial(matId)}
                    style={{ justifyContent: 'space-between' }}
                  >
                    <span>{matId} (x{qty})</span>
                    <span>Store</span>
                  </button>
                ))}
                {matEntries.length === 0 && <span className="muted small">None</span>}
              </div>
            </div>
          </div>
        </div>
      )}
    </ModalDialog>
  );
};

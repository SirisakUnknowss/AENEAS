import React, { useEffect, useRef, useState } from 'react';
import { Gem, Hammer, Sparkles } from './GameIcons';
import { ELEMENTAL_STONE_META, generateElementalStone, RARITY_META } from '../data/worldData';
import { ElementalStone, PlayerState, StoneElement } from '../types/game';
import { ModalDialog } from './ModalDialog';

interface MineNode {
  id: number;
  element: StoneElement;
  respawnAt: number;
}

const ELEMENTS: StoneElement[] = ['fire', 'water', 'wind', 'earth'];

function createInitialNodes(): MineNode[] {
  return Array.from({ length: 6 }, (_, idx) => ({
    id: idx,
    element: ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)],
    respawnAt: 0,
  }));
}

interface ElementalMineModalProps {
  open: boolean;
  player: PlayerState;
  onClose: () => void;
  onStoneMined: (stone: ElementalStone, perfect: boolean) => void;
  onImbueWeapon: (stoneId: string) => void;
}

export const ElementalMineModal: React.FC<ElementalMineModalProps> = ({
  open,
  player,
  onClose,
  onStoneMined,
  onImbueWeapon,
}) => {
  const [tab, setTab] = useState<'mine' | 'imbue'>('mine');
  const [nodes, setNodes] = useState<MineNode[]>(() => createInitialNodes());
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const [cursorPos, setCursorPos] = useState(0);
  const [lastResult, setLastResult] = useState<{ stone: ElementalStone; perfect: boolean } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const dirRef = useRef(1);

  // Tick respawn timers
  useEffect(() => {
    if (!open) return;
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [open]);

  // Timing bar animation
  useEffect(() => {
    if (activeNodeId === null) return;
    let rafId = 0;
    let lastTs = performance.now();
    const step = (ts: number) => {
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      setCursorPos((prev) => {
        let next = prev + dirRef.current * dt * 135;
        if (next >= 100) {
          next = 100;
          dirRef.current = -1;
        } else if (next <= 0) {
          next = 0;
          dirRef.current = 1;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [activeNodeId]);

  const startMining = (node: MineNode) => {
    if (node.respawnAt > Date.now()) return;
    setActiveNodeId(node.id);
    setCursorPos(0);
    dirRef.current = 1;
  };

  const strikeNode = () => {
    if (activeNodeId === null) return;
    const node = nodes.find((n) => n.id === activeNodeId);
    if (!node) return;
    const inSweetSpot = cursorPos >= 38 && cursorPos <= 62;
    const stone = generateElementalStone(node.element, undefined, inSweetSpot ? 1 : 0);
    setNodes((prev) =>
      prev.map((n) =>
        n.id === activeNodeId
          ? {
              ...n,
              element: ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)],
              respawnAt: Date.now() + 10000,
            }
          : n
      )
    );
    setActiveNodeId(null);
    setLastResult({ stone, perfect: inSweetSpot });
    onStoneMined(stone, inSweetSpot);
  };

  const stones = player.elementalStones ?? [];
  const weapon = player.equipment.weapon;
  const imbueFee = 50;

  return (
    <ModalDialog open={open} title="Elemental Mine & Blacksmith Imbue (เหมืองหินธาตุ)" onClose={onClose} maxWidth="760px">
      <div className="modal-tabs" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button className={`btn ${tab === 'mine' ? 'primary' : 'subtle'}`} onClick={() => setTab('mine')}>
          <Gem size={14} /> Personal Mine (ขุดไม่จำกัด)
        </button>
        <button className={`btn ${tab === 'imbue' ? 'primary' : 'subtle'}`} onClick={() => setTab('imbue')}>
          <Hammer size={14} /> Blacksmith Imbue ({stones.length} Stones)
        </button>
      </div>

      {tab === 'mine' ? (
        <div>
          <div className="muted small" style={{ marginBottom: 10 }}>
            เหมืองเดียวสำหรับทุกเลเวลและทุกอาชีพ • ไม่มี Stamina / ตั๋ว • จุดขุดสุ่มแยกผู้เล่น • ทุกคนมีโอกาสได้ Legendary (Common 3 / Rare 5 / Epic 10 / Legendary 20 ครั้ง)
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {nodes.map((node) => {
              const meta = ELEMENTAL_STONE_META[node.element];
              const cdSec = Math.max(0, Math.ceil((node.respawnAt - now) / 1000));
              const isMining = activeNodeId === node.id;
              return (
                <button
                  key={node.id}
                  className="btn subtle"
                  disabled={cdSec > 0 || (activeNodeId !== null && !isMining)}
                  onClick={() => startMining(node)}
                  style={{
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '14px 10px',
                    borderColor: cdSec > 0 ? undefined : meta.color,
                    boxShadow: cdSec > 0 ? undefined : `0 0 12px ${meta.glow}`,
                  }}
                >
                  <Sparkles size={20} style={{ color: meta.color }} />
                  <strong style={{ marginTop: 4 }}>{meta.nameTh}</strong>
                  <span className="muted small">
                    {cdSec > 0 ? `Respawn in ${cdSec}s` : isMining ? 'Mining...' : 'Click to Mine'}
                  </span>
                </button>
              );
            })}
          </div>

          {activeNodeId !== null && (
            <div
              style={{
                marginTop: 14,
                padding: 14,
                borderRadius: 10,
                background: 'rgba(15, 23, 42, 0.75)',
                border: '1px solid rgba(251, 191, 36, 0.45)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <strong>Timing Minigame (กดให้ตรงโซนสีทอง!)</strong>
                <span className="muted small">Sweet Spot: 38% – 62%</span>
              </div>
              <div
                style={{
                  position: 'relative',
                  height: 22,
                  borderRadius: 999,
                  background: '#1e293b',
                  overflow: 'hidden',
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: '38%',
                    width: '24%',
                    top: 0,
                    bottom: 0,
                    background: 'rgba(250, 204, 21, 0.45)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: `${cursorPos}%`,
                    top: 0,
                    bottom: 0,
                    width: 6,
                    transform: 'translateX(-50%)',
                    background: '#f8fafc',
                    boxShadow: '0 0 8px #fff',
                  }}
                />
              </div>
              <button className="btn primary" style={{ width: '100%' }} onClick={strikeNode}>
                STRIKE! (กดขุดตามจังหวะ)
              </button>
            </div>
          )}

          {lastResult && (
            <div
              style={{
                marginTop: 12,
                padding: 10,
                borderRadius: 8,
                background: 'rgba(30, 41, 59, 0.7)',
                border: `1px solid ${RARITY_META[lastResult.stone.rarity].color}`,
              }}
            >
              <strong>
                {lastResult.perfect ? 'PERFECT STRIKE! ' : ''}Mined: {lastResult.stone.name}
              </strong>{' '}
              <span className="muted small">
                (Uses: {lastResult.stone.usesLeft}/{lastResult.stone.maxUses} • +{lastResult.stone.atkBonus} ATK •{' '}
                {Object.entries(lastResult.stone.bonusStats)
                  .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                  .join(', ')}
                )
              </span>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="muted small" style={{ marginBottom: 10 }}>
            เปลี่ยนธาตุอาวุธผ่านช่างตีเหล็ก • ค่าบริการ {imbueFee} Gold ต่อครั้ง • อาวุธจะเรืองแสงตามสีธาตุที่ใส่
          </div>
          {weapon ? (
            <div
              style={{
                padding: 10,
                borderRadius: 8,
                marginBottom: 12,
                background: 'rgba(30, 41, 59, 0.7)',
                border: weapon.imbuedStone
                  ? `1px solid ${ELEMENTAL_STONE_META[weapon.imbuedStone.element].color}`
                  : '1px solid rgba(148,163,184,0.3)',
                boxShadow: weapon.imbuedStone
                  ? `0 0 14px ${ELEMENTAL_STONE_META[weapon.imbuedStone.element].glow}`
                  : undefined,
              }}
            >
              <strong>Equipped Weapon: {weapon.name} {weapon.enhanceLevel > 0 ? `+${weapon.enhanceLevel}` : ''}</strong>
              <div className="muted small">
                {weapon.imbuedStone
                  ? `Imbued: ${weapon.imbuedStone.name} (${weapon.imbuedStone.usesLeft}/${weapon.imbuedStone.maxUses} uses left, +${weapon.imbuedStone.atkBonus} ATK)`
                  : 'No Elemental Stone imbued'}
              </div>
            </div>
          ) : (
            <div className="muted small" style={{ marginBottom: 12 }}>Equip a weapon first to imbue an Elemental Stone.</div>
          )}

          {stones.length === 0 ? (
            <div className="muted small">No Elemental Stones in bag. Mine some in the Personal Mine tab!</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
              {stones.map((st) => {
                const meta = ELEMENTAL_STONE_META[st.element];
                return (
                  <div
                    key={st.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'rgba(15,23,42,0.65)',
                      border: `1px solid ${meta.color}`,
                    }}
                  >
                    <div>
                      <strong style={{ color: RARITY_META[st.rarity].color }}>{st.name}</strong>
                      <div className="muted small">
                        {meta.nameTh} • {st.usesLeft}/{st.maxUses} uses • +{st.atkBonus} ATK •{' '}
                        {Object.entries(st.bonusStats)
                          .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                          .join(', ')}
                      </div>
                    </div>
                    <button
                      className="btn primary"
                      disabled={!weapon || player.gold < imbueFee}
                      onClick={() => onImbueWeapon(st.id)}
                    >
                      Imbue ({imbueFee}G)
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

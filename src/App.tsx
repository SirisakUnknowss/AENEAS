import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGrid, Volume2, VolumeX } from 'lucide-react';
import {
  Backpack,
  BookOpen,
  Castle,
  Coins,
  Compass,
  Gem,
  Gift,
  Home,
  Layers,
  MessageSquare,
  RotateCcw,
  ScrollText,
  Send,
  Sparkles,
  Swords,
  User,
  Users,
} from './components/GameIcons';
import { soundFx } from './engine/soundFx';
import {
  ANCIENT_SETTLEMENTS,
  SETTLEMENT_BY_ID,
  SettlementDefinition,
  SettlementShopItem,
} from './data/settlementData';
import {
  BIOME_META,
  CLASSES,
  FORGE_RECIPES,
  ForgeRecipe,
  generateItem,
  getZoneMeta,
  MONSTERS,
  QUESTS,
  REQUIRED_ZONE_BOSS_IDS,
  RESOURCE_TEMPLATES,
  scaleMonsterForZone,
} from './data/worldData';
import {
  addCardToCollection,
  CARD_COLLECTION_SETS,
  evaluateCardSets,
  rollGachaCard,
} from './data/cardData';
import { CLASS_AVATAR } from './data/artAssets';
import {
  advanceQuestProgress,
  applyExpAndLevelUp,
  computeDerivedStats,
  createInitialPlayer,
  enhanceCost,
  enhanceMaterialCost,
  enhanceSuccessRate,
  expForLevel,
  getZoneRequirements,
  MAX_ENHANCE_LEVEL,
  MAX_SKILL_RANK,
  resolveMonsterPhase,
  resolvePlayerPhase,
  startCombatState,
  storageExpandCost,
} from './engine/gameLogic';
import { generateWorldMap, hexDistance, hexKey, revealAround } from './engine/hexMath';
import { SimulatedMMOTransport } from './engine/mmoTransport';
import {
  ChatMessage,
  ClassId,
  CombatState,
  ElementalStone,
  EquipSlot,
  HexTile,
  Item,
  MailMessage,
  PlayerState,
  RemotePlayer,
  Skill,
  Stats,
  StorageEntry,
} from './types/game';
import { ElementalMineModal } from './components/ElementalMineModal';
import { StorageModal } from './components/StorageModal';
import { CentralMarketModal } from './components/CentralMarketModal';
import { HexMapCanvas } from './components/HexMapCanvas';
import { BattleAnimationState, FloatingText } from './components/BattleStage';
import { CardCollectionModal, GachaPullResult } from './components/CardCollectionModal';
import { ChronicleModal } from './components/ChronicleModal';
import { CombatModal } from './components/CombatModal';
import { CommunityModal, PartyCandidate, VendingListing } from './components/CommunityModal';
import { SettlementModal } from './components/SettlementModal';
import { WikiModal } from './components/WikiModal';
import { HeroSelectScreen } from './components/HeroSelectScreen';
import { MainMenu } from './components/MainMenu';
import { ModalDialog } from './components/ModalDialog';
import {
  CharacterModal,
  InventoryModal,
  QuestModal,
  TownModal,
  ZonePortalModal,
} from './components/GameModals';

const STORAGE_KEY = 'aetheria_hex_mmo_save_v1';

interface SavedData {
  player: PlayerState;
  discoveredKeys: string[];
  unlockedWaypoints: string[];
}

function loadSavedGame(): { player: PlayerState; tiles: Record<string, HexTile> } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedData;
    if (!parsed?.player?.classId) return null;
    const maxStamina = parsed.player.maxStamina ?? 120;
    const prevTick = parsed.player.lastStaminaTick ?? Date.now();
    // Real MMO Stamina Regen: +1 STA every 5 minutes (300,000 ms = 288 STA/day)
    const regenEarned = Math.floor((Date.now() - prevTick) / 300000);
    const restoredStamina = Math.min(maxStamina, (parsed.player.stamina ?? maxStamina) + Math.max(0, regenEarned));
    const rawEq = parsed.player.equipment as Record<string, Item | null>;
    const legacyAccessory = rawEq?.accessory ? { ...rawEq.accessory, slot: 'ring' as const } : null;
    const migratedPlayer: PlayerState = {
      ...parsed.player,
      expToNext: expForLevel(parsed.player.level ?? 1),
      jobLevel: parsed.player.jobLevel ?? 1,
      jobExp: parsed.player.jobExp ?? 0,
      jobExpToNext: parsed.player.jobExpToNext ?? 180,
      stats: {
        str: parsed.player.stats?.str ?? 8,
        int: parsed.player.stats?.int ?? 8,
        agi: parsed.player.stats?.agi ?? 8,
        vit: parsed.player.stats?.vit ?? 8,
        dex: parsed.player.stats?.dex ?? 8,
        luk: parsed.player.stats?.luk ?? 6,
      },
      equipment: {
        weapon: rawEq?.weapon ?? null,
        armor: rawEq?.armor ?? null,
        ring: rawEq?.ring ?? legacyAccessory,
        necklace: rawEq?.necklace ?? null,
      },
      elementalStones: parsed.player.elementalStones ?? [],
      storageCapacity: parsed.player.storageCapacity ?? 100,
      storageSlots:
        parsed.player.storageSlots ??
        Array.from({ length: parsed.player.storageCapacity ?? 100 }, () => null),
      storageExpansions: parsed.player.storageExpansions ?? 0,
      marketListings: parsed.player.marketListings ?? [],
      marketSaleHistory: parsed.player.marketSaleHistory ?? {},
      mailbox: parsed.player.mailbox ?? [],
      currentZone: parsed.player.currentZone ?? 1,
      highestUnlockedZone: parsed.player.highestUnlockedZone ?? 1,
      clearedZones: parsed.player.clearedZones ?? [],
      zoneBossSeals: parsed.player.zoneBossSeals ?? {},
      liberatedSettlements: parsed.player.liberatedSettlements ?? {},
      settlementDailyUsed: parsed.player.settlementDailyUsed ?? {},
      stamina: restoredStamina,
      maxStamina,
      lastStaminaTick: Date.now(),
      lastDailyClaimDate: parsed.player.lastDailyClaimDate ?? '',
      materials: parsed.player.materials ?? {},
      cards: parsed.player.cards ?? {},
      gachaTickets: parsed.player.gachaTickets ?? 2,
    };
    const tiles = generateWorldMap(migratedPlayer.currentZone);
    for (const k of parsed.discoveredKeys || []) {
      if (tiles[k]) tiles[k].discovered = true;
    }
    for (const k of parsed.unlockedWaypoints || []) {
      if (tiles[k]) tiles[k].waypointUnlocked = true;
    }
    const zoneLiberated = migratedPlayer.liberatedSettlements?.[migratedPlayer.currentZone] ?? [];
    for (const sid of zoneLiberated) {
      const sDef = SETTLEMENT_BY_ID[sid];
      if (!sDef) continue;
      const skey = hexKey(sDef.coord.q, sDef.coord.r);
      if (tiles[skey]) {
        tiles[skey].waypointUnlocked = true;
        tiles[skey].discovered = true;
        tiles[skey].visited = true;
      }
    }
    return { player: migratedPlayer, tiles };
  } catch {
    return null;
  }
}

export function App() {
  const initial = useMemo(() => loadSavedGame(), []);

  // Always start on the Fantasy Main Menu screen!
  const [screen, setScreen] = useState<'menu' | 'select' | 'playing'>('menu');
  const [hasSave, setHasSave] = useState<boolean>(Boolean(initial));

  const [player, setPlayer] = useState<PlayerState>(
    () => initial?.player ?? createInitialPlayer('Aeneas', 'vanguard')
  );
  const [tiles, setTiles] = useState<Record<string, HexTile>>(
    () => initial?.tiles ?? generateWorldMap()
  );
  const [selectedTileKey, setSelectedTileKey] = useState<string | null>(hexKey(0, 0));
  const [combat, setCombat] = useState<CombatState | null>(null);
  const [battleAnim, setBattleAnim] = useState<BattleAnimationState>({
    phase: 'idle',
    turnLabel: 'Your Turn — Choose Action',
    playerAnim: 'idle',
    monsterAnim: 'idle',
    floats: [],
  });
  const animTimersRef = useRef<number[]>([]);
  const floatIdRef = useRef(1);

  const clearAnimTimers = useCallback(() => {
    for (const id of animTimersRef.current) window.clearTimeout(id);
    animTimersRef.current = [];
  }, []);

  const resetBattleAnim = useCallback(() => {
    clearAnimTimers();
    setBattleAnim({
      phase: 'idle',
      turnLabel: 'Your Turn — Choose Action',
      playerAnim: 'idle',
      monsterAnim: 'idle',
      floats: [],
    });
  }, [clearAnimTimers]);

  useEffect(() => clearAnimTimers, [clearAnimTimers]);

  // Modals
  const [showInventory, setShowInventory] = useState(false);
  const [showTown, setShowTown] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [showChar, setShowChar] = useState(false);
  const [showZones, setShowZones] = useState(false);
  const [showCards, setShowCards] = useState(false);
  const [showChronicle, setShowChronicle] = useState(false);
  const [showCommunity, setShowCommunity] = useState(false);
  const [showWiki, setShowWiki] = useState(false);
  const [showMine, setShowMine] = useState(false);
  const [showStorage, setShowStorage] = useState(false);
  const [showMarket, setShowMarket] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => soundFx.isMuted());
  const [battleSpeed, setBattleSpeed] = useState<1 | 2>(1);
  const [activeSettlementId, setActiveSettlementId] = useState<string | null>(null);
  const [lastGachaPull, setLastGachaPull] = useState<GachaPullResult[]>([]);

  // MMO layer
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayer[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [centerReq, setCenterReq] = useState(0);

  const transportRef = useRef<SimulatedMMOTransport | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const pushToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Connect Simulated MMO Transport
  useEffect(() => {
    const transport = new SimulatedMMOTransport(tiles);
    transportRef.current = transport;
    const disconnect = transport.connect(
      (bots) => setRemotePlayers(bots),
      (msg) =>
        setChatMessages((prev) =>
          prev.some((m) => m.sender === msg.sender && m.text === msg.text && Math.abs(m.timestamp - msg.timestamp) < 1000)
            ? prev
            : [...prev.slice(-45), msg]
        )
    );
    return disconnect;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Passive Aether Stamina Regeneration (+1 every 45s)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setPlayer((p) => {
        if (p.stamina >= p.maxStamina) return p;
        return { ...p, stamina: Math.min(p.maxStamina, p.stamina + 1), lastStaminaTick: Date.now() };
      });
    }, 300000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      const data: SavedData = {
        player,
        discoveredKeys: Object.values(tiles)
          .filter((t) => t.discovered)
          .map((t) => t.key),
        unlockedWaypoints: Object.values(tiles)
          .filter((t) => t.waypointUnlocked)
          .map((t) => t.key),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [player, tiles]);

  const currentTile = tiles[hexKey(player.pos.q, player.pos.r)];
  const currentZoneLiberated = player.liberatedSettlements?.[player.currentZone] ?? [];
  const inLiberatedSettlement = Boolean(
    currentTile?.feature === 'settlement' &&
      currentTile.settlementId &&
      currentZoneLiberated.includes(currentTile.settlementId)
  );
  const inTown = currentTile?.feature === 'town' || inLiberatedSettlement;
  const cls = CLASSES[player.classId];
  const derived = computeDerivedStats(player);

  const pushSystemLog = useCallback((text: string, channel: ChatMessage['channel'] = 'system') => {
    setChatMessages((prev) => [
      ...prev.slice(-45),
      { id: `sys_${Date.now()}_${Math.random()}`, sender: channel.toUpperCase(), channel, text, timestamp: Date.now() },
    ]);
  }, []);

  // Move / interact with a hex tile
  const handleMoveToTile = useCallback(
    (tile: HexTile) => {
      if (combat) return;
      const dist = hexDistance(player.pos, { q: tile.q, r: tile.r });

      const triggerEncounter = (targetTile: HexTile) => {
        if (!targetTile.monsterId) return;
        const zoneReq = getZoneRequirements(player.currentZone);
        const sealsBroken = player.zoneBossSeals?.[player.currentZone] ?? [];
        const allTilesList = Object.values(tiles);
        const visitedCount = allTilesList.filter((t) => t.visited || t.biome === 'town').length;
        const explorePct = allTilesList.length > 0 ? Math.round((visitedCount / allTilesList.length) * 100) : 0;

        // Regional Dungeon Boss Gate: Requires Boss Seal Key(s) (earned via Daily Supply) + minimum level!
        if (targetTile.feature === 'dungeon' && !sealsBroken.includes(targetTile.monsterId)) {
          const reqDungeonLv = Math.max(8, targetTile.level - 4);
          if (player.level < reqDungeonLv) {
            pushToast(
              `Dungeon Locked! Reach Lv.${reqDungeonLv} before challenging ${MONSTERS[targetTile.monsterId]?.name}.`
            );
            return;
          }
          const keysHave = player.bossSealKeys ?? 0;
          if (keysHave < zoneReq.keysPerDungeon) {
            pushToast(
              `Requires ${zoneReq.keysPerDungeon} Boss Seal Key(s) (You have ${keysHave}). Claim Daily Aether Supply in Solhaven each day!`
            );
            return;
          }
        }

        // Zone Last Boss Gate: 4 Regional Seals + Min Level + Jigsaw World Map Exploration %!
        if (targetTile.feature === 'world_boss') {
          if (sealsBroken.length < REQUIRED_ZONE_BOSS_IDS.length) {
            pushToast(
              `Sealed! Break all 4 Regional Dungeon Seals in Zone ${player.currentZone} first (${sealsBroken.length}/4 broken).`
            );
            return;
          }
          if (player.level < zoneReq.minLevel) {
            pushToast(
              `Too dangerous! Reach Lv.${zoneReq.minLevel} before challenging the Zone ${player.currentZone} Last Boss (Current: Lv.${player.level}).`
            );
            return;
          }
          if (explorePct < zoneReq.minExplorePct) {
            pushToast(
              `Chart the Realm! Visit at least ${zoneReq.minExplorePct}% of the Jigsaw World Map first (Current: ${explorePct}%).`
            );
            return;
          }
          const expDays = player.expeditionDays ?? 1;
          if (expDays < zoneReq.minDays) {
            pushToast(
              `Strict ${zoneReq.minDays}-Day Expedition Trial! Claim Daily Supply on ${zoneReq.minDays} different days (Current: Day ${expDays}/${zoneReq.minDays}).`
            );
            return;
          }
        }

        const staCost =
          targetTile.feature === 'world_boss' ? 25 : targetTile.feature === 'dungeon' ? 18 : 6;
        if (player.stamina < staCost) {
          pushToast(
            `Not enough Aether Stamina (${player.stamina}/${staCost} STA). Regenerates +1/5m, or claim Daily Supply in Solhaven!`
          );
          return;
        }
        const consumeKeys =
          targetTile.feature === 'dungeon' && !sealsBroken.includes(targetTile.monsterId)
            ? zoneReq.keysPerDungeon
            : 0;
        setPlayer((p) => ({
          ...p,
          stamina: Math.max(0, p.stamina - staCost),
          bossSealKeys: Math.max(0, (p.bossSealKeys ?? 0) - consumeKeys),
          lastStaminaTick: Date.now(),
        }));
        const m = scaleMonsterForZone(MONSTERS[targetTile.monsterId], player.currentZone);
        resetBattleAnim();
        setCombat(startCombatState(targetTile.key, m, player));
      };

      // Clicking current tile
      if (dist === 0) {
        if (tile.feature === 'town') {
          window.setTimeout(() => setShowTown(true), 0);
        } else if (tile.feature === 'settlement' && tile.settlementId) {
          const sid = tile.settlementId;
          window.setTimeout(() => setActiveSettlementId(sid), 0);
        } else if (
          (tile.feature === 'monster' || tile.feature === 'dungeon' || tile.feature === 'world_boss') &&
          tile.monsterId
        ) {
          triggerEncounter(tile);
        }
        return;
      }

      // Allow instant warp to unlocked waypoint, or move up to 2 hexes — if further, smart-step 2 hexes toward target!
      const canWarp = Boolean(tile.waypointUnlocked);
      let destTile = tile;
      if (!canWarp && dist > 2) {
        let bestStep: HexTile | null = null;
        let bestTargetDist = dist;
        for (const candidate of Object.values(tiles)) {
          if (!candidate.discovered) continue;
          const stepDist = hexDistance(player.pos, { q: candidate.q, r: candidate.r });
          if (stepDist >= 1 && stepDist <= 2) {
            const rem = hexDistance({ q: candidate.q, r: candidate.r }, { q: tile.q, r: tile.r });
            if (rem < bestTargetDist) {
              bestTargetDist = rem;
              bestStep = candidate;
            }
          }
        }
        if (!bestStep) {
          pushToast('Explore closer to reach that hex.');
          return;
        }
        destTile = bestStep;
        setSelectedTileKey(destTile.key);
      }

      soundFx.playStep();

      // Update player position & reveal Fog of War
      setPlayer((p) => ({ ...p, pos: { q: destTile.q, r: destTile.r } }));
      transportRef.current?.broadcastPosition({ q: destTile.q, r: destTile.r }, player.level);

      setTiles((prev) => {
        const revealed = revealAround(prev, { q: destTile.q, r: destTile.r }, 2);
        if (destTile.feature === 'waypoint' && !destTile.waypointUnlocked) {
          soundFx.playCoin();
          pushToast(`Waypoint Unlocked: ${destTile.name}`);
          pushSystemLog(`Unlocked ${destTile.name}!`);
          return {
            ...revealed,
            [destTile.key]: { ...revealed[destTile.key], waypointUnlocked: true },
          };
        }
        return revealed;
      });

      const now = Date.now();
      const onCooldown = destTile.respawnAt && destTile.respawnAt > now;

      if (destTile.feature === 'town') {
        // Auto-heal lightly on entering town
        soundFx.playHeal();
        setPlayer((p) => {
          const d = computeDerivedStats(p);
          return { ...p, hp: d.maxHp, mp: d.maxMp };
        });
        pushToast('Solhaven — HP & MP Restored!');
      } else if (destTile.feature === 'settlement' && destTile.settlementId) {
        const sDef = SETTLEMENT_BY_ID[destTile.settlementId];
        const isLib = (player.liberatedSettlements?.[player.currentZone] ?? []).includes(destTile.settlementId);
        if (isLib) {
          soundFx.playHeal();
          setPlayer((p) => {
            const d = computeDerivedStats(p);
            return { ...p, hp: d.maxHp, mp: d.maxMp };
          });
          pushToast(`${sDef?.shortName ?? destTile.name} — HP & MP Restored!`);
        } else {
          pushToast(`${sDef?.shortName ?? destTile.name} (Shrouded)`);
        }
        const sid = destTile.settlementId;
        window.setTimeout(() => setActiveSettlementId(sid), 0);
      } else if (destTile.feature === 'landmark' && !destTile.landmarkDiscovered) {
        soundFx.playCoin();
        const expGain = 65 * player.currentZone;
        const goldGain = 55 * player.currentZone;
        setTiles((prev) => ({
          ...prev,
          [destTile.key]: { ...prev[destTile.key], landmarkDiscovered: true },
        }));
        setPlayer((p) => {
          const withGold = { ...p, gold: p.gold + goldGain };
          const { nextPlayer } = applyExpAndLevelUp(withGold, expGain);
          return nextPlayer;
        });
        pushToast(`Discovered ${destTile.name}! +${expGain} EXP • +${goldGain}G`);
        pushSystemLog(`[DISCOVERY] ${destTile.name} (+${expGain} EXP, +${goldGain}G)`, 'loot');
      } else if (destTile.feature === 'resource' && destTile.resourceId && !onCooldown) {
        if (player.stamina < 3) {
          pushToast('Need 3 STA to gather.');
          return;
        }
        soundFx.playCoin();
        const res = RESOURCE_TEMPLATES[destTile.resourceId];
        const qty = player.classId === 'runesmith' ? 2 : 1;
        const goldAmt = player.classId === 'runesmith' ? Math.round(res.gold * 1.2) : res.gold;
        setTiles((prev) => ({
          ...prev,
          [destTile.key]: { ...prev[destTile.key], respawnAt: now + 22000 },
        }));
        setPlayer((p) => {
          const prevMat = p.materials?.[destTile.resourceId!] ?? 0;
          const withMatAndGold: PlayerState = {
            ...p,
            stamina: Math.max(0, p.stamina - 3),
            gold: p.gold + goldAmt,
            materials: { ...(p.materials ?? {}), [destTile.resourceId!]: prevMat + qty },
            quests: advanceQuestProgress(p.quests, 'gather', destTile.biome),
          };
          const { nextPlayer, leveledUp } = applyExpAndLevelUp(withMatAndGold, res.exp);
          if (leveledUp) {
            soundFx.playLevelUp();
            pushSystemLog(`[LEVEL UP] Lv.${nextPlayer.level}!`, 'loot');
          }
          return nextPlayer;
        });
        pushToast(`+${qty} ${res.name} • +${goldAmt}G • +${res.exp} EXP`);
      } else if (
        (destTile.feature === 'monster' || destTile.feature === 'dungeon' || destTile.feature === 'world_boss') &&
        destTile.monsterId &&
        !onCooldown &&
        destTile.key === tile.key
      ) {
        triggerEncounter(destTile);
      }
    },
    [combat, player, pushToast, pushSystemLog, resetBattleAnim]
  );

  // Combat action handler — Sequenced 2-Phase Turn-Based Battle Animation
  const handleCombatAction = useCallback(
    (action: { type: 'attack' } | { type: 'skill'; skill: Skill } | { type: 'potion'; kind: 'hp' | 'mp' }) => {
      if (!combat || combat.outcome !== 'ongoing' || battleAnim.phase !== 'idle') return;
      clearAnimTimers();

      // PHASE 1: Player Turn
      const pRes = resolvePlayerPhase(player, combat, action);
      setPlayer(pRes.nextPlayer);
      setCombat(pRes.nextCombat);

      const newFloats: FloatingText[] = [];
      if (pRes.damageDealt > 0) {
        newFloats.push({
          id: floatIdRef.current++,
          target: 'monster',
          text: pRes.isCrit ? `CRIT -${pRes.damageDealt}!` : `-${pRes.damageDealt}`,
          tone: pRes.isCrit ? 'crit' : 'damage',
        });
      }
      if (pRes.healAmount > 0) {
        newFloats.push({
          id: floatIdRef.current++,
          target: 'player',
          text: `+${pRes.healAmount} HP`,
          tone: 'heal',
        });
      }
      if (pRes.shieldAmount > 0) {
        newFloats.push({
          id: floatIdRef.current++,
          target: 'player',
          text: `+${pRes.shieldAmount} SHD`,
          tone: 'shield',
        });
      }

      const isSelfAction = action.type === 'potion' || (pRes.damageDealt === 0 && (pRes.healAmount > 0 || pRes.shieldAmount > 0));
      if (isSelfAction) {
        soundFx.playHeal();
      } else if (action.type === 'skill') {
        soundFx.playSkill(pRes.isCrit);
      } else {
        soundFx.playSlash(pRes.isCrit);
      }
      setBattleAnim({
        phase: 'player_act',
        turnLabel: `${pRes.actionLabel}`,
        vfx: {
          id: floatIdRef.current++,
          type: pRes.vfxType,
          target: isSelfAction ? 'player' : 'monster',
        },
        playerAnim: isSelfAction ? 'heal' : 'lunge',
        monsterAnim: pRes.nextCombat.outcome === 'victory' ? 'defeated' : pRes.damageDealt > 0 ? 'hit' : 'idle',
        floats: newFloats,
        shake: pRes.isCrit ? 'heavy' : pRes.damageDealt > 0 ? 'light' : undefined,
      });

      if (pRes.nextCombat.outcome === 'victory') {
        if (pRes.nextCombat.rewards?.leveledUp || combat.liberationSettlementId) {
          soundFx.playLevelUp();
        } else {
          soundFx.playVictory();
        }
        const tile = tiles[combat.tileKey];
        if (combat.liberationSettlementId) {
          const sDef = SETTLEMENT_BY_ID[combat.liberationSettlementId];
          if (sDef) {
            const zone = player.currentZone;
            const bonusExp = sDef.liberationReward.exp * zone;
            const bonusGold = sDef.liberationReward.gold * zone;
            const bonusTickets = sDef.liberationReward.tickets;

            setCombat((prev) =>
              prev && prev.rewards
                ? {
                    ...prev,
                    rewards: {
                      ...prev.rewards,
                      exp: prev.rewards.exp + bonusExp,
                      gold: prev.rewards.gold + bonusGold,
                      liberatedTownName: sDef.name,
                    },
                  }
                : prev
            );

            setTiles((prev) => {
              const revealed = revealAround(prev, sDef.coord, 2);
              const next = { ...revealed };
              for (const key of Object.keys(next)) {
                const t = next[key];
                if (hexDistance(sDef.coord, { q: t.q, r: t.r }) <= 1) {
                  next[key] = { ...t, discovered: true, visited: true };
                }
              }
              const sKey = hexKey(sDef.coord.q, sDef.coord.r);
              if (next[sKey]) {
                next[sKey] = {
                  ...next[sKey],
                  discovered: true,
                  visited: true,
                  waypointUnlocked: true,
                };
              }
              return next;
            });

            setPlayer((prev) => {
              const prevZoneLibs = prev.liberatedSettlements?.[zone] ?? [];
              if (prevZoneLibs.includes(sDef.id)) return prev;
              const nextZoneLibs = [...prevZoneLibs, sDef.id];
              const updated: PlayerState = {
                ...prev,
                gold: prev.gold + bonusGold,
                gachaTickets: (prev.gachaTickets ?? 0) + bonusTickets,
                liberatedSettlements: {
                  ...(prev.liberatedSettlements ?? {}),
                  [zone]: nextZoneLibs,
                },
                quests: advanceQuestProgress(prev.quests, 'liberate', sDef.id),
              };
              const { nextPlayer } = applyExpAndLevelUp(updated, bonusExp);
              const d = computeDerivedStats(nextPlayer);
              return {
                ...nextPlayer,
                maxHp: d.maxHp,
                maxMp: d.maxMp,
                hp: d.maxHp,
                mp: d.maxMp,
              };
            });

            pushToast(
              `TOWN LIBERATED: ${sDef.name}! Unlocked ${sDef.blessingName}, Market & Fast Travel!`
            );
            pushSystemLog(
              `[DAWN RESTORED] ${player.name} liberated ${sDef.name} from the Creeping Dusk! (${sDef.blessingDesc})`,
              'loot'
            );
          }
        }
        if (tile && tile.feature === 'monster') {
          setTiles((prev) => ({
            ...prev,
            [tile.key]: { ...prev[tile.key], respawnAt: Date.now() + 18000 },
          }));
        }
        if (
          combat.monster.isBoss &&
          !combat.monster.isWorldBoss &&
          (REQUIRED_ZONE_BOSS_IDS as readonly string[]).includes(combat.monster.id)
        ) {
          const zone = player.currentZone;
          setPlayer((prev) => {
            const curSeals = prev.zoneBossSeals?.[zone] ?? [];
            if (curSeals.includes(combat.monster.id)) return prev;
            const updatedSeals = [...curSeals, combat.monster.id];
            pushToast(
              `REGIONAL SEAL BROKEN (${updatedSeals.length}/4): ${combat.monster.name} defeated!`
            );
            pushSystemLog(
              `[SEAL] Regional Seal broken in Zone ${zone} (${updatedSeals.length}/4). ${
                updatedSeals.length >= 4
                  ? 'The Obsidian Caldera Last Boss is now UNSEALED!'
                  : ''
              }`,
              'loot'
            );
            return {
              ...prev,
              zoneBossSeals: { ...(prev.zoneBossSeals ?? {}), [zone]: updatedSeals },
            };
          });
        }
        if (combat.monster.isWorldBoss) {
          const clearedZone = player.currentZone;
          const nextZone = clearedZone + 1;
          setPlayer((prev) => ({
            ...prev,
            highestUnlockedZone: Math.max(prev.highestUnlockedZone, nextZone),
            clearedZones: prev.clearedZones.includes(clearedZone)
              ? prev.clearedZones
              : [...prev.clearedZones, clearedZone],
          }));
          pushToast(`Last Boss Defeated! Rift Portal to Zone ${nextZone} Unlocked!`);
          pushSystemLog(
            `[ENDLESS REALM] Defeated ${combat.monster.name}! The Rift to ${getZoneMeta(nextZone).nameTh} is now open!`,
            'loot'
          );
        }
        if (pRes.nextCombat.rewards?.card) {
          pushSystemLog(
            `[CARD DROP] [${pRes.nextCombat.rewards.card.tier}] ${pRes.nextCombat.rewards.card.name}!`,
            'loot'
          );
        }
        if (pRes.nextCombat.rewards?.item) {
          pushSystemLog(
            `[LOOT] [${pRes.nextCombat.rewards.item.rarity.toUpperCase()}] ${pRes.nextCombat.rewards.item.name} from ${combat.monster.name}`,
            'loot'
          );
        }
        const tEnd = window.setTimeout(() => {
          setBattleAnim((prev) => ({
            ...prev,
            phase: 'idle',
            turnLabel: 'Victory!',
            playerAnim: 'idle',
            monsterAnim: 'defeated',
            vfx: undefined,
            shake: undefined,
          }));
        }, Math.round(680 / battleSpeed));
        animTimersRef.current.push(tEnd);
        return;
      }

      // PHASE 2: Monster Turn
      const tMonster = window.setTimeout(() => {
        const mRes = resolveMonsterPhase(pRes.nextPlayer, pRes.nextCombat);
        setPlayer(mRes.nextPlayer);
        setCombat(mRes.nextCombat);

        const mFloats: FloatingText[] = [];
        if (mRes.damageTaken > 0) {
          soundFx.playHit();
          mFloats.push({
            id: floatIdRef.current++,
            target: 'player',
            text: `-${mRes.damageTaken}`,
            tone: 'damage',
          });
        } else if (mRes.absorbed > 0) {
          soundFx.playHeal();
          mFloats.push({
            id: floatIdRef.current++,
            target: 'player',
            text: `BLOCKED`,
            tone: 'shield',
          });
        }
        if (mRes.nextCombat.outcome === 'defeat') {
          soundFx.playDefeat();
        }

        setBattleAnim({
          phase: 'monster_act',
          turnLabel: `${combat.monster.name} attacks!`,
          vfx: {
            id: floatIdRef.current++,
            type: 'claw',
            target: 'player',
          },
          playerAnim: 'hit',
          monsterAnim: 'lunge',
          floats: mFloats,
          shake: mRes.damageTaken > 0 ? 'light' : undefined,
        });

        const tIdle = window.setTimeout(() => {
          setBattleAnim({
            phase: 'idle',
            turnLabel:
              mRes.nextCombat.outcome === 'defeat'
                ? 'Defeated'
                : 'Your Turn',
            playerAnim: 'idle',
            monsterAnim: 'idle',
            floats: [],
            shake: undefined,
          });
        }, Math.round(600 / battleSpeed));
        animTimersRef.current.push(tIdle);
      }, Math.round(650 / battleSpeed));

      animTimersRef.current.push(tMonster);
    },
    [combat, battleAnim.phase, battleSpeed, clearAnimTimers, player, tiles, pushSystemLog]
  );

  // Inventory actions
  const handleEquip = (item: Item) => {
    setPlayer((p) => {
      const prevEquipped = p.equipment[item.slot];
      const nextInv = p.inventory.filter((it) => it.id !== item.id);
      if (prevEquipped) nextInv.unshift(prevEquipped);
      const next: PlayerState = {
        ...p,
        equipment: { ...p.equipment, [item.slot]: item },
        inventory: nextInv,
      };
      const d = computeDerivedStats(next);
      next.maxHp = d.maxHp;
      next.maxMp = d.maxMp;
      next.hp = Math.min(next.hp, d.maxHp);
      next.mp = Math.min(next.mp, d.maxMp);
      return next;
    });
    pushToast(`Equipped ${item.name}`);
  };

  const handleUnequip = (slot: EquipSlot) => {
    setPlayer((p) => {
      const eq = p.equipment[slot];
      if (!eq) return p;
      const next: PlayerState = {
        ...p,
        equipment: { ...p.equipment, [slot]: null },
        inventory: [eq, ...p.inventory],
      };
      const d = computeDerivedStats(next);
      next.maxHp = d.maxHp;
      next.maxMp = d.maxMp;
      next.hp = Math.min(next.hp, d.maxHp);
      return next;
    });
  };

  const handleSell = (item: Item) => {
    if (!inTown) return;
    setPlayer((p) => ({
      ...p,
      gold: p.gold + item.value,
      inventory: p.inventory.filter((i) => i.id !== item.id),
    }));
    pushToast(`Sold ${item.name} for +${item.value} Gold`);
  };

  const handleEnhance = (slot: EquipSlot) => {
    if (!inTown) return;
    const item = player.equipment[slot];
    if (!item || item.enhanceLevel >= MAX_ENHANCE_LEVEL) return;
    const cost = enhanceCost(item);
    const matCost = enhanceMaterialCost(item.enhanceLevel);
    const coresOwned = player.materials['enhance_core'] ?? 0;
    if (player.gold < cost || coresOwned < matCost) return;
    const rate = enhanceSuccessRate(item.enhanceLevel);
    const success = Math.random() * 100 < rate;

    setPlayer((p) => {
      const curr = p.equipment[slot];
      if (!curr) return p;
      // GDD Section 3: Max +5; on fail drops by 1 level (min 0), never breaks
      const nextLv = success ? curr.enhanceLevel + 1 : Math.max(0, curr.enhanceLevel - 1);
      const nextItem: Item = { ...curr, enhanceLevel: nextLv };
      const next: PlayerState = {
        ...p,
        gold: p.gold - cost,
        materials: { ...p.materials, enhance_core: Math.max(0, (p.materials['enhance_core'] ?? 0) - matCost) },
        equipment: { ...p.equipment, [slot]: nextItem },
      };
      const d = computeDerivedStats(next);
      next.maxHp = d.maxHp;
      return next;
    });

    if (success) {
      pushToast(`Enhancement Success! ${item.name} +${item.enhanceLevel + 1}`);
      pushSystemLog(`[FORGE] Enhanced ${item.name} to +${item.enhanceLevel + 1}!`, 'loot');
    } else {
      const dropped = Math.max(0, item.enhanceLevel - 1);
      pushToast(`Enhancement Failed! ${item.name} dropped to +${dropped} (No break)`);
      pushSystemLog(`[FORGE] Enhancement failed: ${item.name} -> +${dropped}`, 'combat');
    }
  };

  const handleResetStats = () => {
    if ((player.materials['stat_reset_scroll'] ?? 0) < 1) return;
    const base = CLASSES[player.classId].baseStats;
    setPlayer((p) => {
      const spent =
        Math.max(0, p.stats.str - base.str) +
        Math.max(0, p.stats.agi - base.agi) +
        Math.max(0, p.stats.vit - base.vit) +
        Math.max(0, p.stats.int - base.int) +
        Math.max(0, (p.stats.dex ?? base.dex) - base.dex) +
        Math.max(0, (p.stats.luk ?? base.luk) - base.luk);
      const next: PlayerState = {
        ...p,
        stats: { ...base },
        statPoints: p.statPoints + spent,
        materials: { ...p.materials, stat_reset_scroll: (p.materials['stat_reset_scroll'] ?? 1) - 1 },
      };
      const d = computeDerivedStats(next);
      next.maxHp = d.maxHp;
      next.maxMp = d.maxMp;
      next.hp = Math.min(next.hp, d.maxHp);
      next.mp = Math.min(next.mp, d.maxMp);
      return next;
    });
    pushToast('Status Points Reset!');
  };

  // Elemental Mine & Imbue handlers (GDD Section 2)
  const handleStoneMined = (stone: ElementalStone, perfect: boolean) => {
    setPlayer((p) => ({
      ...p,
      elementalStones: [stone, ...(p.elementalStones ?? [])],
    }));
    pushToast(`${perfect ? 'Perfect! ' : ''}Mined ${stone.name} (${stone.usesLeft} uses)`);
  };

  const handleImbueWeapon = (stoneId: string) => {
    const fee = 50;
    const stone = (player.elementalStones ?? []).find((s) => s.id === stoneId);
    if (!stone || !player.equipment.weapon || player.gold < fee) return;
    setPlayer((p) => {
      if (!p.equipment.weapon) return p;
      const next: PlayerState = {
        ...p,
        gold: p.gold - fee,
        elementalStones: (p.elementalStones ?? []).filter((s) => s.id !== stoneId),
        equipment: {
          ...p.equipment,
          weapon: { ...p.equipment.weapon, imbuedStone: stone },
        },
      };
      const d = computeDerivedStats(next);
      next.maxHp = d.maxHp;
      return next;
    });
    pushToast(`Imbued ${stone.name} onto weapon (-${fee}G)`);
  };

  // Personal Storage handlers (GDD Section 5)
  const handleExpandStorage = () => {
    const exp = player.storageExpansions ?? 0;
    const cost = storageExpandCost(exp);
    if (player.gold < cost) return;
    setPlayer((p) => {
      const cap = (p.storageCapacity ?? 100) + 10;
      const slots = [...(p.storageSlots ?? Array.from({ length: p.storageCapacity ?? 100 }, () => null))];
      while (slots.length < cap) slots.push(null);
      return {
        ...p,
        gold: p.gold - cost,
        storageCapacity: cap,
        storageSlots: slots,
        storageExpansions: exp + 1,
      };
    });
    pushToast('Expanded Personal Storage by +10 slots!');
  };

  const handleDepositItem = (itemId: string) => {
    const item = player.inventory.find((i) => i.id === itemId);
    if (!item) return;
    setPlayer((p) => {
      const cap = p.storageCapacity ?? 100;
      const slots = Array.from({ length: cap }, (_, i) => p.storageSlots?.[i] ?? null);
      const emptyIdx = slots.findIndex((s) => s === null);
      if (emptyIdx === -1) return p;
      slots[emptyIdx] = { id: `st_${Date.now()}_${Math.random()}`, kind: 'item', item, qty: 1 };
      return {
        ...p,
        inventory: p.inventory.filter((i) => i.id !== itemId),
        storageSlots: slots,
      };
    });
  };

  const handleDepositStone = (stoneId: string) => {
    const stone = (player.elementalStones ?? []).find((s) => s.id === stoneId);
    if (!stone) return;
    setPlayer((p) => {
      const cap = p.storageCapacity ?? 100;
      const slots = Array.from({ length: cap }, (_, i) => p.storageSlots?.[i] ?? null);
      const emptyIdx = slots.findIndex((s) => s === null);
      if (emptyIdx === -1) return p;
      slots[emptyIdx] = { id: `st_${Date.now()}_${Math.random()}`, kind: 'stone', stone, qty: 1 };
      return {
        ...p,
        elementalStones: (p.elementalStones ?? []).filter((s) => s.id !== stoneId),
        storageSlots: slots,
      };
    });
  };

  const handleDepositMaterial = (materialId: string) => {
    const qty = player.materials[materialId] ?? 0;
    if (qty <= 0) return;
    setPlayer((p) => {
      const cap = p.storageCapacity ?? 100;
      const slots = Array.from({ length: cap }, (_, i) => p.storageSlots?.[i] ?? null);
      let remaining = p.materials[materialId] ?? 0;
      // Stack up to 99 per slot
      for (let i = 0; i < slots.length && remaining > 0; i++) {
        const s = slots[i];
        if (s && s.kind === 'material' && s.materialId === materialId && (s.qty ?? 0) < 99) {
          const add = Math.min(remaining, 99 - (s.qty ?? 0));
          slots[i] = { ...s, qty: (s.qty ?? 0) + add };
          remaining -= add;
        }
      }
      while (remaining > 0) {
        const emptyIdx = slots.findIndex((s) => s === null);
        if (emptyIdx === -1) break;
        const add = Math.min(remaining, 99);
        slots[emptyIdx] = {
          id: `st_${Date.now()}_${Math.random()}`,
          kind: 'material',
          materialId,
          qty: add,
        };
        remaining -= add;
      }
      return {
        ...p,
        materials: { ...p.materials, [materialId]: remaining },
        storageSlots: slots,
      };
    });
  };

  const handleWithdrawStorageSlot = (slotIndex: number) => {
    setPlayer((p) => {
      const cap = p.storageCapacity ?? 100;
      const slots = Array.from({ length: cap }, (_, i) => p.storageSlots?.[i] ?? null);
      const entry = slots[slotIndex];
      if (!entry) return p;
      slots[slotIndex] = null;
      if (entry.kind === 'item' && entry.item) {
        return { ...p, inventory: [entry.item, ...p.inventory], storageSlots: slots };
      }
      if (entry.kind === 'stone' && entry.stone) {
        return { ...p, elementalStones: [entry.stone, ...(p.elementalStones ?? [])], storageSlots: slots };
      }
      if (entry.kind === 'material' && entry.materialId) {
        return {
          ...p,
          materials: { ...p.materials, [entry.materialId]: (p.materials[entry.materialId] ?? 0) + (entry.qty ?? 1) },
          storageSlots: slots,
        };
      }
      return p;
    });
  };

  const handleSwapStorageSlots = (fromIdx: number, toIdx: number) => {
    setPlayer((p) => {
      const cap = p.storageCapacity ?? 100;
      const slots: Array<StorageEntry | null> = Array.from({ length: cap }, (_, i) => p.storageSlots?.[i] ?? null);
      const tmp = slots[fromIdx];
      slots[fromIdx] = slots[toIdx];
      slots[toIdx] = tmp;
      return { ...p, storageSlots: slots };
    });
  };

  // Central Market & Mailbox handlers (GDD Section 4)
  const handleMarketBuyItem = (item: Item, price: number, refKey: string) => {
    if (player.gold < price) return;
    const bagFull = player.inventory.length >= 40;
    setPlayer((p) => {
      const hist = p.marketSaleHistory ?? {};
      const nextHist = { ...hist, [refKey]: [...(hist[refKey] ?? []).slice(-9), price] };
      if (bagFull) {
        const mail: MailMessage = {
          id: `mail_${Date.now()}_${Math.random()}`,
          title: `Market Purchase: ${item.name}`,
          body: 'Your bag was full, so your purchased item was delivered to your Mailbox.',
          item,
          createdAt: Date.now(),
          claimed: false,
        };
        return { ...p, gold: p.gold - price, marketSaleHistory: nextHist, mailbox: [mail, ...(p.mailbox ?? [])] };
      }
      return { ...p, gold: p.gold - price, marketSaleHistory: nextHist, inventory: [item, ...p.inventory] };
    });
    pushToast(bagFull ? `Bought ${item.name} -> Sent to Mailbox (Bag full)` : `Bought ${item.name} (-${price}G)`);
  };

  const handleMarketBuyStone = (stone: ElementalStone, price: number, refKey: string) => {
    if (player.gold < price) return;
    setPlayer((p) => {
      const hist = p.marketSaleHistory ?? {};
      const nextHist = { ...hist, [refKey]: [...(hist[refKey] ?? []).slice(-9), price] };
      return {
        ...p,
        gold: p.gold - price,
        marketSaleHistory: nextHist,
        elementalStones: [stone, ...(p.elementalStones ?? [])],
      };
    });
    pushToast(`Bought ${stone.name} (-${price}G)`);
  };

  const handleMarketListItem = (itemId: string, price: number, refPrice: number) => {
    const item = player.inventory.find((i) => i.id === itemId);
    if (!item || (player.marketListings?.length ?? 0) >= 5) return;
    setPlayer((p) => ({
      ...p,
      inventory: p.inventory.filter((i) => i.id !== itemId),
      marketListings: [
        ...(p.marketListings ?? []),
        { id: `list_${Date.now()}_${Math.random()}`, kind: 'item', item, price, referencePrice: refPrice, listedAt: Date.now() },
      ],
    }));
    pushToast(`Listed ${item.name} for ${price}G (Locked)`);
  };

  const handleMarketListStone = (stoneId: string, price: number, refPrice: number) => {
    const stone = (player.elementalStones ?? []).find((s) => s.id === stoneId);
    if (!stone || (player.marketListings?.length ?? 0) >= 5) return;
    setPlayer((p) => ({
      ...p,
      elementalStones: (p.elementalStones ?? []).filter((s) => s.id !== stoneId),
      marketListings: [
        ...(p.marketListings ?? []),
        { id: `list_${Date.now()}_${Math.random()}`, kind: 'stone', stone, price, referencePrice: refPrice, listedAt: Date.now() },
      ],
    }));
    pushToast(`Listed ${stone.name} for ${price}G (Locked)`);
  };

  const handleMarketCancelListing = (listingId: string) => {
    setPlayer((p) => {
      const found = (p.marketListings ?? []).find((l) => l.id === listingId);
      if (!found) return p;
      const nextListings = (p.marketListings ?? []).filter((l) => l.id !== listingId);
      if (found.kind === 'item' && found.item) {
        return { ...p, marketListings: nextListings, inventory: [found.item, ...p.inventory] };
      }
      if (found.kind === 'stone' && found.stone) {
        return { ...p, marketListings: nextListings, elementalStones: [found.stone, ...(p.elementalStones ?? [])] };
      }
      return { ...p, marketListings: nextListings };
    });
    pushToast('Listing cancelled — item returned to bag.');
  };

  const handleMarketCompleteSale = (listingId: string) => {
    setPlayer((p) => {
      const found = (p.marketListings ?? []).find((l) => l.id === listingId);
      if (!found) return p;
      const fee = Math.ceil(found.price * 0.05);
      const netGold = Math.max(1, found.price - fee);
      const name = found.item?.name ?? found.stone?.name ?? 'Item';
      const mail: MailMessage = {
        id: `mail_${Date.now()}_${Math.random()}`,
        title: `Sold: ${name}`,
        body: `Sold for ${found.price}G (5% market fee: -${fee}G). Net proceeds: +${netGold}G.`,
        gold: netGold,
        createdAt: Date.now(),
        claimed: false,
      };
      return {
        ...p,
        marketListings: (p.marketListings ?? []).filter((l) => l.id !== listingId),
        mailbox: [mail, ...(p.mailbox ?? [])],
      };
    });
    pushToast('Item sold! Net proceeds (after 5% fee) sent to Mailbox.');
  };

  const handleClaimMail = (mailId: string) => {
    setPlayer((p) => {
      const found = (p.mailbox ?? []).find((m) => m.id === mailId && !m.claimed);
      if (!found) return p;
      return {
        ...p,
        gold: p.gold + (found.gold ?? 0),
        inventory: found.item ? [found.item, ...p.inventory] : p.inventory,
        elementalStones: found.stone ? [found.stone, ...(p.elementalStones ?? [])] : p.elementalStones,
        mailbox: (p.mailbox ?? []).map((m) => (m.id === mailId ? { ...m, claimed: true } : m)),
      };
    });
    pushToast('Claimed mail rewards!');
  };

  // Town actions
  const handleRest = () => {
    setPlayer((p) => {
      const d = computeDerivedStats(p);
      return { ...p, hp: d.maxHp, mp: d.maxMp };
    });
    pushToast('Rested at Dawnlight Inn — HP & MP Restored 100%');
  };

  const handleBuyPotion = (kind: 'hp' | 'mp') => {
    const cost = kind === 'hp' ? 25 : 20;
    if (player.gold < cost) return;
    setPlayer((p) => ({
      ...p,
      gold: p.gold - cost,
      potions: { ...p.potions, [kind]: p.potions[kind] + 1 },
    }));
  };

  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyAvailable = player.lastDailyClaimDate !== todayKey;
  const elixirsUsedToday = player.dailyElixirDate === todayKey ? (player.dailyElixirsUsed ?? 0) : 0;
  const elixirsLeftToday = Math.max(0, 2 - elixirsUsedToday);

  const handleBuyStaminaElixir = () => {
    if (elixirsLeftToday <= 0) {
      pushToast('Daily limit reached (2/2 Stamina Elixirs used today). Return tomorrow!');
      return;
    }
    if (player.gold < 60 || player.stamina >= player.maxStamina) return;
    setPlayer((p) => ({
      ...p,
      gold: p.gold - 60,
      stamina: Math.min(p.maxStamina, p.stamina + 35),
      dailyElixirDate: todayKey,
      dailyElixirsUsed: (p.dailyElixirDate === todayKey ? (p.dailyElixirsUsed ?? 0) : 0) + 1,
    }));
    pushToast(`Drank Aether Stamina Elixir (+35 STA)! (${elixirsLeftToday - 1}/2 left today)`);
  };

  const handleClaimDailySupply = () => {
    if (!dailyAvailable) return;
    const bonusGold = 500 * player.currentZone;
    const bonusExp = Math.round(player.expToNext * 0.14);
    setPlayer((p) => {
      const updated: PlayerState = {
        ...p,
        stamina: p.maxStamina,
        bossSealKeys: (p.bossSealKeys ?? 0) + 1,
        expeditionDays: (p.expeditionDays ?? 1) + (p.lastDailyClaimDate ? 1 : 0),
        gold: p.gold + bonusGold,
        gachaTickets: (p.gachaTickets ?? 0) + 2,
        lastDailyClaimDate: todayKey,
      };
      const { nextPlayer } = applyExpAndLevelUp(updated, bonusExp);
      return nextPlayer;
    });
    pushToast(`Daily Supply Claimed! +1 Boss Seal Key, Full STA, +2 Tickets, +${bonusGold}G`);
    pushSystemLog(
      `[DAILY] Claimed Solhaven Daily Supply (+1 Boss Seal Key, +2 Gacha Tickets, Full Stamina, +${bonusGold}G).`,
      'loot'
    );
  };

  const handleCraftRecipe = (recipe: ForgeRecipe) => {
    if (player.gold < recipe.goldCost) return;
    for (const [matId, req] of Object.entries(recipe.materials)) {
      if ((player.materials?.[matId] ?? 0) < req) return;
    }
    const crafted: Item = {
      id: `craft_${recipe.id}_${Date.now()}`,
      name: recipe.name,
      slot: recipe.slot,
      rarity: recipe.rarity,
      levelReq: recipe.levelReq,
      enhanceLevel: 0,
      atkBonus: recipe.atkBonus,
      defBonus: recipe.defBonus,
      hpBonus: recipe.hpBonus,
      critBonus: recipe.critBonus,
      value: Math.round(recipe.goldCost * 0.65),
      icon: '',
    };
    setPlayer((p) => {
      const nextMats = { ...(p.materials ?? {}) };
      for (const [matId, req] of Object.entries(recipe.materials)) {
        nextMats[matId] = Math.max(0, (nextMats[matId] ?? 0) - req);
      }
      return {
        ...p,
        gold: p.gold - recipe.goldCost,
        materials: nextMats,
        inventory: [crafted, ...p.inventory],
      };
    });
    pushToast(`Forged [${recipe.rarity.toUpperCase()}] ${recipe.name}!`);
    pushSystemLog(`[FORGE] Crafted ${recipe.name} at the Khaz-Aether Forge!`, 'loot');
  };

  const handleBuyMysteryBox = () => {
    const cost = Math.round(90 + player.level * 35);
    if (player.gold < cost) return;
    const rar = Math.random() < 0.14 ? 'legendary' : Math.random() < 0.45 ? 'epic' : 'rare';
    const item = generateItem(player.level + 1, rar);
    setPlayer((p) => ({
      ...p,
      gold: p.gold - cost,
      inventory: [item, ...p.inventory],
    }));
    pushToast(`Relic Chest yielded [${item.rarity.toUpperCase()}] ${item.name}!`);
    pushSystemLog(`[CHEST] Relic Chest opened: [${item.rarity.toUpperCase()}] ${item.name}`, 'loot');
  };

  // Quests
  const handleAcceptQuest = (questId: string) => {
    setPlayer((p) => {
      if (p.quests.some((q) => q.questId === questId)) return p;
      return {
        ...p,
        quests: [...p.quests, { questId, progress: 0, completed: false, turnedIn: false }],
      };
    });
    pushToast('Accepted new quest!');
  };

  const handleTurnInQuest = (questId: string) => {
    const def = QUESTS.find((q) => q.id === questId);
    if (!def) return;
    const rewardItem = def.rewardItemRarity
      ? generateItem(Math.max(player.level, def.levelReq), def.rewardItemRarity)
      : undefined;

    setPlayer((p) => {
      const nextQuests = p.quests.map((aq) =>
        aq.questId === questId ? { ...aq, turnedIn: true } : aq
      );
      const updated: PlayerState = {
        ...p,
        gold: p.gold + def.rewardGold,
        inventory: rewardItem ? [rewardItem, ...p.inventory] : p.inventory,
        quests: nextQuests,
      };
      const { nextPlayer } = applyExpAndLevelUp(updated, def.rewardExp);
      return nextPlayer;
    });
    pushToast(`Completed "${def.title}"! (+${def.rewardExp} EXP, +${def.rewardGold}G)`);
  };

  // Character stats & creation
  const handleAllocateStat = (stat: keyof Stats) => {
    setPlayer((p) => {
      if (p.statPoints <= 0) return p;
      const next: PlayerState = {
        ...p,
        statPoints: p.statPoints - 1,
        stats: { ...p.stats, [stat]: p.stats[stat] + 1 },
      };
      const d = computeDerivedStats(next);
      next.maxHp = d.maxHp;
      next.maxMp = d.maxMp;
      return next;
    });
  };

  const handleUpgradeSkill = (skillKey: string) => {
    setPlayer((p) => {
      const sp = p.skillPoints ?? 2;
      if (sp <= 0) return p;
      const curRank = p.skillLevels?.[skillKey] ?? 1;
      if (curRank >= MAX_SKILL_RANK) return p;

      const cls = CLASSES[p.classId];
      if (skillKey !== '__passive__') {
        const sk = cls.skills.find((s) => s.id === skillKey);
        if (!sk || p.level < sk.unlockLevel) return p;
      }

      const next: PlayerState = {
        ...p,
        skillPoints: sp - 1,
        skillLevels: { ...(p.skillLevels ?? { __passive__: 1 }), [skillKey]: curRank + 1 },
      };
      const d = computeDerivedStats(next);
      next.maxHp = d.maxHp;
      next.maxMp = d.maxMp;
      const label =
        skillKey === '__passive__'
          ? cls.passiveName
          : cls.skills.find((s) => s.id === skillKey)?.name ?? 'Skill';
      pushToast(`Upgraded ${label} to Lv.${curRank + 1}!`);
      return next;
    });
  };

  const handleClaimCardSet = (setId: string) => {
    const def = CARD_COLLECTION_SETS.find((s) => s.id === setId);
    if (!def) return;
    setPlayer((p) => {
      const claimed = p.claimedCardSets ?? [];
      if (claimed.includes(setId)) return p;
      const prog = evaluateCardSets(p.cards ?? {}).find((x) => x.set.id === setId);
      if (!prog?.completed) return p;

      pushToast(
        `Claimed "${def.name}" Set! +${def.claimReward.gold}G, +${def.claimReward.tickets} Ticket(s) & Title [${def.claimReward.title}]!`
      );
      return {
        ...p,
        gold: p.gold + def.claimReward.gold,
        gachaTickets: (p.gachaTickets ?? 0) + def.claimReward.tickets,
        claimedCardSets: [...claimed, setId],
      };
    });
  };

  const handleCreateCharacter = (name: string, classId: ClassId) => {
    const freshPlayer = createInitialPlayer(name, classId);
    const freshTiles = generateWorldMap();
    setPlayer(freshPlayer);
    setTiles(freshTiles);
    setCombat(null);
    setHasSave(true);
    setScreen('playing');
    setCenterReq((c) => c + 1);
    pushToast(`Welcome to Ilyria, ${freshPlayer.name} (${CLASSES[classId].race} • ${CLASSES[classId].element})!`);
  };

  // Ancient Town Liberation & Specialty Market Handlers
  const handleChallengeSettlement = (settlement: SettlementDefinition) => {
    const reqSta = 10;
    if (player.stamina < reqSta) {
      pushToast(`Not enough Stamina (${player.stamina}/${reqSta} STA) to challenge ${settlement.guardianName}.`);
      return;
    }
    const baseTemplate = MONSTERS[settlement.guardianMonsterId] ?? MONSTERS.goblin;
    const customWarden = scaleMonsterForZone(
      {
        ...baseTemplate,
        name: settlement.guardianName,
        nameTh: settlement.guardianName,
        level: settlement.level,
        maxHp: Math.round(baseTemplate.maxHp * 1.15),
        atk: Math.round(baseTemplate.atk * 1.05),
      },
      player.currentZone
    );

    setPlayer((p) => ({
      ...p,
      stamina: Math.max(0, p.stamina - reqSta),
      lastStaminaTick: Date.now(),
    }));
    setActiveSettlementId(null);
    resetBattleAnim();
    setCombat(
      startCombatState(
        hexKey(settlement.coord.q, settlement.coord.r),
        customWarden,
        player,
        settlement.id
      )
    );
  };

  const handleRestAtTown = (settlement: SettlementDefinition) => {
    setPlayer((p) => {
      const d = computeDerivedStats(p);
      return { ...p, hp: d.maxHp, mp: d.maxMp };
    });
    pushToast(`Rested at ${settlement.name} — HP & MP Restored 100%!`);
  };

  const handleBuySettlementItem = (settlement: SettlementDefinition, item: SettlementShopItem) => {
    if (player.gold < item.price) return;
    const dailyKey = `${settlement.id}:${item.id}`;
    if (item.kind === 'daily_stamina') {
      if (player.settlementDailyUsed?.[dailyKey] === todayKey) {
        pushToast('Already enjoyed this town’s daily hospitality today. Return tomorrow!');
        return;
      }
      if (player.stamina >= player.maxStamina) {
        pushToast('Your Stamina is already full!');
        return;
      }
      const staGain = item.staminaAmount ?? 20;
      setPlayer((p) => {
        const d = computeDerivedStats(p);
        return {
          ...p,
          gold: p.gold - item.price,
          stamina: Math.min(p.maxStamina, p.stamina + staGain),
          hp: d.maxHp,
          mp: d.maxMp,
          settlementDailyUsed: { ...(p.settlementDailyUsed ?? {}), [dailyKey]: todayKey },
        };
      });
      pushToast(`${settlement.name}: Enjoyed ${item.label} (+${staGain} STA & Full HP/MP)!`);
      return;
    }

    setPlayer((p) => {
      if (p.gold < item.price) return p;
      const qty = item.qty ?? 1;
      if (item.kind === 'potion_hp') {
        return { ...p, gold: p.gold - item.price, potions: { ...p.potions, hp: p.potions.hp + qty } };
      }
      if (item.kind === 'potion_mp') {
        return { ...p, gold: p.gold - item.price, potions: { ...p.potions, mp: p.potions.mp + qty } };
      }
      if (item.kind === 'ticket') {
        return { ...p, gold: p.gold - item.price, gachaTickets: (p.gachaTickets ?? 0) + qty };
      }
      if (item.kind === 'material' && item.materialId) {
        return {
          ...p,
          gold: p.gold - item.price,
          materials: {
            ...(p.materials ?? {}),
            [item.materialId]: (p.materials?.[item.materialId] ?? 0) + qty,
          },
        };
      }
      if (item.kind === 'gear') {
        const forged = generateItem(Math.max(p.level, settlement.level), item.gearRarity ?? 'rare');
        return {
          ...p,
          gold: p.gold - item.price,
          inventory: [forged, ...p.inventory],
        };
      }
      return p;
    });
    pushToast(`Purchased ${item.label} in ${settlement.name}!`);
  };

  const handleGachaSummon = (count: 1 | 10, useTicket: boolean) => {
    const cost = count === 10 ? 1000 : 120;
    if (useTicket && (player.gachaTickets ?? 0) < 1) return;
    if (!useTicket && player.gold < cost) return;

    let currentCards = { ...(player.cards ?? {}) };
    const results: GachaPullResult[] = [];

    for (let i = 0; i < count; i++) {
      const guaranteeSR = count === 10 && i === count - 1;
      const pulled = rollGachaCard(guaranteeSR);
      const upd = addCardToCollection(currentCards, pulled.id);
      currentCards = upd.nextCards;
      results.push({
        card: pulled,
        isNew: upd.isNew,
        leveledStar: upd.leveledStar,
        stars: upd.owned.stars,
      });
    }

    setPlayer((p) => {
      const next: PlayerState = {
        ...p,
        gold: useTicket ? p.gold : p.gold - cost,
        gachaTickets: useTicket ? Math.max(0, (p.gachaTickets ?? 0) - 1) : p.gachaTickets ?? 0,
        cards: currentCards,
      };
      const d = computeDerivedStats(next);
      next.maxHp = d.maxHp;
      next.maxMp = d.maxMp;
      return next;
    });

    setLastGachaPull(results);
    const best = results.find((r) => r.card.tier === 'UR' || r.card.tier === 'SSR');
    if (best) {
      pushToast(`Rare Summon! [${best.card.tier}] ${best.card.name}!`);
      pushSystemLog(`[GACHA] ${player.name} summoned [${best.card.tier}] ${best.card.name}!`, 'loot');
    } else {
      pushToast(`Summoned ${count} card${count > 1 ? 's' : ''}!`);
    }
  };

  const handleTravelZone = (targetZone: number) => {
    if (targetZone > player.highestUnlockedZone) return;
    const freshZoneTiles = generateWorldMap(targetZone);
    const meta = getZoneMeta(targetZone);
    setTiles(freshZoneTiles);
    setPlayer((p) => {
      const d = computeDerivedStats(p);
      return {
        ...p,
        currentZone: targetZone,
        pos: { q: 0, r: 0 },
        hp: d.maxHp,
        mp: d.maxMp,
      };
    });
    setSelectedTileKey(hexKey(0, 0));
    setShowZones(false);
    setCenterReq((c) => c + 1);
    pushToast(`Entered ${meta.nameTh} (Lv.${meta.levelMin}–${meta.levelMax})!`);
    pushSystemLog(`[RIFT] Entered ${meta.nameTh} — Defeat ${meta.lastBossName} at (0, 8) to unlock Zone ${targetZone + 1}.`);
  };

  const handleReturnTown = () => {
    const townTile = tiles[hexKey(0, 0)];
    if (!townTile) return;
    setPlayer((p) => {
      const d = computeDerivedStats(p);
      return { ...p, pos: { q: 0, r: 0 }, hp: d.maxHp, mp: d.maxMp };
    });
    setSelectedTileKey(townTile.key);
    setCenterReq((c) => c + 1);
    pushToast('Fast-traveled to Solhaven Sanctuary — HP & MP Restored!');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const tag = player.guild ? `[${player.guild.name}] ` : '';
    transportRef.current?.sendChat(`${tag}[Lv.${player.level}] ${player.name}`, chatInput);
    setChatInput('');
  };

  // Ragnarok-style Community Handlers (Party, Guild, Player Vending)
  const handleRecruitAlly = (ally: PartyCandidate) => {
    setPlayer((p) => {
      const cur = p.partyMembers ?? [];
      if (cur.length >= 3 || cur.some((m) => m.id === ally.id)) return p;
      return {
        ...p,
        partyMembers: [...cur, { id: ally.id, name: ally.name, classId: ally.classId, level: ally.level, role: ally.role }],
      };
    });
    pushToast(`${ally.name} joined your Party! (+8% EXP, +6% ATK/DEF)`);
    pushSystemLog(`[PARTY] ${ally.name} (${CLASSES[ally.classId].name}) joined your party in Solhaven Square!`, 'world');
  };

  const handleKickAlly = (allyId: string) => {
    setPlayer((p) => ({
      ...p,
      partyMembers: (p.partyMembers ?? []).filter((m) => m.id !== allyId),
    }));
  };

  const handleJoinGuild = (name: string, startLevel: number, membersCount: number) => {
    setPlayer((p) => ({
      ...p,
      guild: { name, level: startLevel, exp: 20, membersCount, lastCheckInDate: '' },
    }));
    pushToast(`Joined Guild [${name}]! Permanent Guild Buffs activated!`);
    pushSystemLog(`[GUILD] ${player.name} joined [${name}]!`, 'world');
  };

  const handleCreateGuild = (name: string) => {
    if (player.gold < 200) return;
    setPlayer((p) => ({
      ...p,
      gold: p.gold - 200,
      guild: { name, level: 1, exp: 0, membersCount: 1, lastCheckInDate: '' },
    }));
    pushToast(`Founded Guild [${name}]! Welcome, Guild Master!`);
    pushSystemLog(`[GUILD] ${player.name} founded a new Solhaven Guild: [${name}]!`, 'world');
  };

  const handleGuildCheckIn = () => {
    setPlayer((p) => {
      if (!p.guild || p.guild.lastCheckInDate === todayKey) return p;
      let nextExp = p.guild.exp + 35;
      let nextLv = p.guild.level;
      while (nextExp >= nextLv * 100 && nextLv < 10) {
        nextExp -= nextLv * 100;
        nextLv += 1;
      }
      return {
        ...p,
        gold: p.gold + 250,
        guild: { ...p.guild, level: nextLv, exp: nextExp, lastCheckInDate: todayKey },
      };
    });
    pushToast('Guild Daily Check-In Complete! (+250G & +35 Guild EXP)');
  };

  const handleGuildDonate = () => {
    if (player.gold < 150 || !player.guild) return;
    setPlayer((p) => {
      if (!p.guild || p.gold < 150) return p;
      let nextExp = p.guild.exp + 30;
      let nextLv = p.guild.level;
      while (nextExp >= nextLv * 100 && nextLv < 10) {
        nextExp -= nextLv * 100;
        nextLv += 1;
      }
      return {
        ...p,
        gold: p.gold - 150,
        guild: { ...p.guild, level: nextLv, exp: nextExp },
      };
    });
    pushToast('Donated 150G to Guild Hall (+30 Guild EXP)!');
  };

  const handleBuyVending = (listing: VendingListing) => {
    if (player.gold < listing.price) return;
    setPlayer((p) => {
      if (p.gold < listing.price) return p;
      if (listing.kind === 'ticket') {
        return { ...p, gold: p.gold - listing.price, gachaTickets: (p.gachaTickets ?? 0) + 1 };
      }
      if (listing.kind === 'material' && listing.materialId) {
        const qty = listing.materialQty ?? 3;
        return {
          ...p,
          gold: p.gold - listing.price,
          materials: { ...(p.materials ?? {}), [listing.materialId]: (p.materials?.[listing.materialId] ?? 0) + qty },
        };
      }
      const boughtGear = generateItem(Math.max(1, p.level), listing.gearRarity ?? 'rare');
      return { ...p, gold: p.gold - listing.price, inventory: [boughtGear, ...p.inventory] };
    });
    pushToast(`Bought ${listing.label} from ${listing.seller}'s Vending Stall!`);
    pushSystemLog(`[VENDING] Purchased ${listing.label} from ${listing.seller} for ${listing.price}G.`, 'loot');
  };

  const handleVendInventoryItem = (item: Item) => {
    const price = Math.round(item.value * 1.35);
    setPlayer((p) => ({
      ...p,
      gold: p.gold + price,
      inventory: p.inventory.filter((it) => it.id !== item.id),
    }));
    pushToast(`Sold ${item.name} on your Vending Cart for ${price}G!`);
    pushSystemLog(`[VENDING] An adventurer bought your ${item.name} for ${price}G!`, 'loot');
  };

  const handlePlazaShout = (text: string) => {
    const tag = player.guild ? `[${player.guild.name}] ` : '';
    transportRef.current?.sendChat(`${tag}[Lv.${player.level}] ${player.name}`, text);
    pushToast('Shouted in Solhaven Plaza World Chat!');
  };

  const activeQuests = player.quests.filter((q) => !q.turnedIn);
  const completedReadyCount = activeQuests.filter((q) => q.completed).length;
  const unclaimedMailCount = player.mailbox?.filter((m) => !m.claimed).length ?? 0;
  const moreBadgeCount = (player.gachaTickets ?? 0) + unclaimedMailCount + (player.highestUnlockedZone > player.currentZone ? 1 : 0);
  const unlockedWaypoints = Object.values(tiles).filter((t) => t.waypointUnlocked);
  const selectedTile = selectedTileKey ? tiles[selectedTileKey] : currentTile;

  if (screen === 'menu') {
    return (
      <>
        <MainMenu
          savedPlayer={hasSave ? player : null}
          onStartNew={() => setScreen('select')}
          onContinue={() => setScreen('playing')}
          onOpenWiki={() => setShowWiki(true)}
        />
        <WikiModal
          open={showWiki}
          currentZone={player.currentZone}
          liberatedSettlementIds={currentZoneLiberated}
          onClose={() => setShowWiki(false)}
        />
      </>
    );
  }

  if (screen === 'select') {
    return (
      <HeroSelectScreen
        onBack={() => setScreen('menu')}
        onConfirm={handleCreateCharacter}
      />
    );
  }

  return (
    <div className="game-shell">
      {/* TOP HUD — Sleek & Compact */}
      <header className="top-hud">
        <div className="hud-brand">
          <button
            type="button"
            className="brand-badge"
            style={{ borderColor: cls.color }}
            onClick={() => {
              soundFx.playTap();
              setShowChar(true);
            }}
            title="Hero Profile"
            aria-label="Open Hero Profile"
          >
            <img src={CLASS_AVATAR[player.classId]} alt={cls.name} className="brand-avatar-img" />
            {player.statPoints > 0 && <span className="avatar-badge-dot">{player.statPoints}</span>}
          </button>
          <div className="brand-meta">
            <div className="brand-title-row">
              <span className="brand-title">{player.name}</span>
              <span className="lvl-pill">Lv.{player.level}</span>
            </div>
            <div className="brand-sub inline-ic">
              <span className="gold-text inline-ic"><Coins size={12} /> {player.gold}G</span>
            </div>
          </div>
        </div>

        <div className="hud-bars">
          <div className="hud-bar-item">
            <div className="bar-wrap sm">
              <div className="bar-fill hp" style={{ width: `${Math.round((player.hp / derived.maxHp) * 100)}%` }} />
              <span className="bar-label">HP {player.hp}/{derived.maxHp}</span>
            </div>
          </div>
          <div className="hud-bar-item">
            <div className="bar-wrap sm">
              <div className="bar-fill mp" style={{ width: `${Math.round((player.mp / derived.maxMp) * 100)}%` }} />
              <span className="bar-label">MP {player.mp}/{derived.maxMp}</span>
            </div>
          </div>
          <div className="hud-bar-item hide-xs">
            <div className="bar-wrap sm">
              <div className="bar-fill exp" style={{ width: `${Math.round((player.exp / player.expToNext) * 100)}%` }} />
              <span className="bar-label">EXP {Math.round((player.exp / player.expToNext) * 100)}%</span>
            </div>
          </div>
          <div className="hud-bar-item">
            <div className="bar-wrap sm" title="Stamina (+1 / 5m)">
              <div className="bar-fill sta" style={{ width: `${Math.round((player.stamina / player.maxStamina) * 100)}%` }} />
              <span className="bar-label">STA {player.stamina}/{player.maxStamina}</span>
            </div>
          </div>
        </div>

        <nav className="hud-actions" aria-label="Primary Game Actions">
          <button
            type="button"
            className="hud-btn zone-btn"
            onClick={() => {
              soundFx.playTap();
              setShowZones(true);
            }}
            title="Zone Rift"
          >
            <Sparkles size={15} /> <span>Z{player.currentZone}</span>
            {player.highestUnlockedZone > player.currentZone && (
              <span className="notif-dot">!</span>
            )}
          </button>

          <button
            type="button"
            className="hud-btn desktop-only"
            onClick={() => {
              soundFx.playTap();
              if (currentTile?.feature === 'town') setShowTown(true);
              else handleReturnTown();
            }}
          >
            {currentTile?.feature === 'town' ? <Castle size={15} /> : <Home size={15} />}
            <span>{currentTile?.feature === 'town' ? 'Citadel' : 'Town'}</span>
            {currentTile?.feature === 'town' && dailyAvailable && <span className="notif-dot">!</span>}
          </button>

          <button
            type="button"
            className="hud-btn desktop-only"
            onClick={() => {
              soundFx.playTap();
              setShowInventory(true);
            }}
          >
            <Backpack size={15} /> <span>Bag</span>
          </button>

          <button
            type="button"
            className="hud-btn desktop-only"
            onClick={() => {
              soundFx.playTap();
              setShowQuests(true);
            }}
          >
            <ScrollText size={15} /> <span>Quests</span>
            {completedReadyCount > 0 && <span className="notif-dot">{completedReadyCount}</span>}
          </button>

          <button
            type="button"
            className="hud-btn desktop-only"
            onClick={() => {
              soundFx.playTap();
              setShowChar(true);
            }}
          >
            <User size={15} /> <span>Hero</span>
            {player.statPoints > 0 && <span className="notif-dot">{player.statPoints}</span>}
          </button>

          <button
            type="button"
            className="hud-btn desktop-only"
            onClick={() => {
              soundFx.playTap();
              setShowMoreMenu(true);
            }}
            title="All Systems"
          >
            <LayoutGrid size={15} /> <span>Menu</span>
            {moreBadgeCount > 0 && <span className="notif-dot">{moreBadgeCount}</span>}
          </button>

          <button
            type="button"
            className="hud-btn icon-only"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            onClick={() => setMuted(soundFx.toggleMute())}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="game-main">
        {/* HEX MAP AREA */}
        <section className="map-stage">
          <HexMapCanvas
            tiles={tiles}
            player={player}
            remotePlayers={remotePlayers}
            selectedTileKey={selectedTileKey}
            onSelectTile={(t) => setSelectedTileKey(t.key)}
            onMoveToTile={handleMoveToTile}
            centerRequestCounter={centerReq}
          />

          {/* Compact Zone Pill */}
          <div className="zone-banner">
            <Compass size={14} />
            <span>
              <strong>Z{player.currentZone}</strong> • {BIOME_META[currentTile?.biome ?? 'town'].name} •{' '}
              <strong style={{ color: '#fde047' }}>
                {currentZoneLiberated.length}/{ANCIENT_SETTLEMENTS.length}
              </strong>
            </span>
          </div>

          {/* Ultra-Compact 1-Line Quest Pill (Top-Right, Tap to Open/Claim) */}
          {activeQuests.length > 0 && (() => {
            const topQ = activeQuests.find((q) => q.completed) ?? activeQuests[0];
            const def = QUESTS.find((q) => q.id === topQ.questId);
            if (!def) return null;
            return (
              <button
                type="button"
                className={`map-quest-pill ${topQ.completed ? 'ready' : ''}`}
                onClick={() => {
                  if (topQ.completed) {
                    soundFx.playCoin();
                    handleTurnInQuest(topQ.questId);
                  } else {
                    soundFx.playTap();
                    setShowQuests(true);
                  }
                }}
              >
                {topQ.completed ? <Gift size={14} color="#fde047" /> : <ScrollText size={14} color="#fbbf24" />}
                <span className="mq-title">{def.title}</span>
                <span className="mq-prog">
                  {topQ.completed ? 'Claim!' : `${topQ.progress}/${def.targetCount}`}
                </span>
              </button>
            );
          })()}

          {/* Compact Floating Chat Button (Hidden until clicked — zero chat clutter!) */}
          <button
            type="button"
            className="map-chat-fab"
            title="World Chat"
            aria-label="Open World Chat"
            onClick={() => {
              soundFx.playTap();
              setShowMobileChat(true);
            }}
          >
            <MessageSquare size={16} color="#4ade80" />
            <span>{remotePlayers.length + 1}</span>
          </button>

          {/* Floating Quick-Action Context Pill (One-Tap Play!) */}
          {(() => {
            const tile = selectedTile && selectedTile.discovered ? selectedTile : currentTile;
            if (!tile) return null;
            const isHere = tile.key === currentTile?.key;
            const st = tile.settlementId ? SETTLEMENT_BY_ID[tile.settlementId] : null;
            const isLib = st ? currentZoneLiberated.includes(st.id) : false;
            const mon =
              tile.monsterId && tile.feature !== 'settlement'
                ? scaleMonsterForZone(MONSTERS[tile.monsterId], player.currentZone)
                : null;
            const res = tile.resourceId ? RESOURCE_TEMPLATES[tile.resourceId] : null;

            let actionLabel = isHere ? '' : tile.waypointUnlocked ? 'Warp' : 'Move';
            let actionTone: 'primary' | 'accent' | 'danger' = 'primary';
            let onQuickAction = () => handleMoveToTile(tile);

            if (tile.feature === 'town' && isHere) {
              actionLabel = dailyAvailable ? 'Citadel (!)' : 'Citadel';
              actionTone = 'accent';
              onQuickAction = () => setShowTown(true);
            } else if (st && isHere) {
              actionLabel = isLib ? 'Enter Town' : 'Liberate';
              actionTone = isLib ? 'accent' : 'danger';
              onQuickAction = () => setActiveSettlementId(st.id);
            } else if (mon) {
              const sta = tile.feature === 'world_boss' ? 25 : tile.feature === 'dungeon' ? 18 : 6;
              actionLabel = `Fight (${sta} STA)`;
              actionTone = 'danger';
            } else if (res) {
              actionLabel = 'Gather (3 STA)';
              actionTone = 'accent';
            }

            if (!actionLabel) return null;

            return (
              <div className="map-action-dock">
                <div className="map-action-info">
                  <strong className="map-action-title">
                    {mon
                      ? `${mon.name} Lv.${mon.level}`
                      : st
                      ? st.shortName
                      : res
                      ? res.name
                      : tile.name ?? BIOME_META[tile.biome].name}
                  </strong>
                  <span className="map-action-sub">
                    {mon
                      ? `${mon.element}`
                      : st
                      ? isLib
                        ? st.blessingName
                        : 'Shrouded'
                      : res
                      ? `+${res.gold}G`
                      : BIOME_META[tile.biome].name}
                  </span>
                </div>
                <button
                  type="button"
                  className={`btn xs ${actionTone === 'danger' ? 'danger-solid' : actionTone}`}
                  onClick={onQuickAction}
                >
                  {mon ? <Swords size={13} /> : tile.feature === 'town' ? <Castle size={13} /> : <Compass size={13} />}
                  {actionLabel}
                </button>
              </div>
            );
          })()}

          {/* Compact Scrollable Waypoint Bar */}
          {unlockedWaypoints.length > 1 && (
            <div className="waypoint-bar">
              {unlockedWaypoints.map((wp) => (
                <button
                  key={wp.key}
                  type="button"
                  className="wp-chip"
                  onClick={() => {
                    handleMoveToTile(wp);
                    setCenterReq((c) => c + 1);
                  }}
                >
                  {wp.feature === 'town'
                    ? 'Solhaven'
                    : wp.feature === 'settlement' && wp.settlementId
                    ? SETTLEMENT_BY_ID[wp.settlementId]?.shortName ?? wp.name
                    : wp.name?.replace('Waypoint: ', '')}
                </button>
              ))}
            </div>
          )}

          {toast && <div className="toast-pill">{toast}</div>}
        </section>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        <button
          type="button"
          className={`mb-nav-btn ${currentTile?.feature === 'town' ? 'accent' : ''}`}
          onClick={() => {
            soundFx.playTap();
            if (currentTile?.feature === 'town') setShowTown(true);
            else if (currentTile?.feature === 'settlement' && currentTile.settlementId) {
              setActiveSettlementId(currentTile.settlementId);
            } else {
              handleReturnTown();
            }
          }}
        >
          {currentTile?.feature === 'town' ? <Castle size={18} /> : <Home size={18} />}
          <span>{currentTile?.feature === 'town' ? 'Citadel' : 'Town'}</span>
          {currentTile?.feature === 'town' && dailyAvailable && <span className="mb-dot">!</span>}
        </button>

        <button
          type="button"
          className="mb-nav-btn"
          onClick={() => {
            soundFx.playTap();
            setShowInventory(true);
          }}
        >
          <Backpack size={18} />
          <span>Bag</span>
        </button>

        <button
          type="button"
          className="mb-nav-btn"
          onClick={() => {
            soundFx.playTap();
            setShowQuests(true);
          }}
        >
          <ScrollText size={18} />
          <span>Quests</span>
          {completedReadyCount > 0 && <span className="mb-dot">{completedReadyCount}</span>}
        </button>

        <button
          type="button"
          className="mb-nav-btn"
          onClick={() => {
            soundFx.playTap();
            setShowChar(true);
          }}
        >
          <User size={18} />
          <span>Hero</span>
          {player.statPoints > 0 && <span className="mb-dot">{player.statPoints}</span>}
        </button>

        <button
          type="button"
          className="mb-nav-btn"
          onClick={() => {
            soundFx.playTap();
            setShowMoreMenu(true);
          }}
        >
          <LayoutGrid size={18} />
          <span>More</span>
          {moreBadgeCount > 0 && <span className="mb-dot">{moreBadgeCount}</span>}
        </button>
      </nav>

      {/* SYSTEMS MENU DRAWER (Clean Icon Grid for All Secondary Features) */}
      <ModalDialog
        open={showMoreMenu}
        title="Adventurer Menu"
        onClose={() => setShowMoreMenu(false)}
        maxWidth="460px"
      >
        <div className="systems-icon-grid">
          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setShowCards(true);
            }}
          >
            <Layers size={22} />
            <span>Cards</span>
            {(player.gachaTickets ?? 0) > 0 && <span className="sys-badge">{player.gachaTickets}</span>}
          </button>

          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setShowMine(true);
            }}
          >
            <Gem size={22} />
            <span>Mine</span>
          </button>

          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setShowMarket(true);
            }}
          >
            <Coins size={22} />
            <span>Market</span>
            {unclaimedMailCount > 0 && <span className="sys-badge">{unclaimedMailCount}</span>}
          </button>

          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setShowStorage(true);
            }}
          >
            <Gift size={22} />
            <span>Storage</span>
          </button>

          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setShowCommunity(true);
            }}
          >
            <Users size={22} />
            <span>Plaza</span>
          </button>

          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setShowZones(true);
            }}
          >
            <Sparkles size={22} />
            <span>Zone Rift</span>
          </button>

          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setShowMobileChat(true);
            }}
          >
            <MessageSquare size={22} />
            <span>World Chat</span>
          </button>

          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setShowChronicle(true);
            }}
          >
            <BookOpen size={22} />
            <span>Lore</span>
          </button>

          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setShowWiki(true);
            }}
          >
            <Compass size={22} />
            <span>Guide</span>
          </button>

          <button
            type="button"
            className="sys-tile"
            onClick={() => {
              setShowMoreMenu(false);
              setScreen('menu');
            }}
          >
            <RotateCcw size={22} />
            <span>Title</span>
          </button>
        </div>
      </ModalDialog>

      {/* MOBILE WORLD CHAT MODAL */}
      <ModalDialog
        open={showMobileChat}
        title={`World Chat (${remotePlayers.length + 1} Online)`}
        onClose={() => setShowMobileChat(false)}
        maxWidth="480px"
      >
        <div className="mobile-chat-modal">
          <div className="chat-feed">
            {chatMessages.map((m) => (
              <div key={m.id} className={`chat-line ${m.channel}`}>
                <strong>{m.sender}:</strong> {m.text}
              </div>
            ))}
          </div>
          <form className="chat-form" onSubmit={handleSendChat}>
            <input
              type="text"
              className="chat-input"
              placeholder="Say something..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit" className="icon-send" aria-label="Send message">
              <Send size={14} />
            </button>
          </form>
        </div>
      </ModalDialog>

      {/* MODALS */}
      <CombatModal
        combat={combat}
        player={player}
        anim={battleAnim}
        isAnimating={battleAnim.phase !== 'idle'}
        battleSpeed={battleSpeed}
        onToggleSpeed={() => setBattleSpeed((s) => (s === 1 ? 2 : 1))}
        onAction={handleCombatAction}
        onToggleAuto={() =>
          setCombat((c) => (c ? { ...c, autoBattle: !c.autoBattle } : null))
        }
        onFlee={() => {
          resetBattleAnim();
          setCombat(null);
          pushToast('Fled from battle safely.');
        }}
        onClose={() => {
          resetBattleAnim();
          setCombat(null);
        }}
        isDungeon={Boolean(combat && tiles[combat.tileKey]?.feature === 'dungeon')}
        onOpenStorage={() => setShowStorage(true)}
      />

      <InventoryModal
        open={showInventory}
        player={player}
        inTown={inTown}
        onClose={() => setShowInventory(false)}
        onEquip={handleEquip}
        onUnequip={handleUnequip}
        onSell={handleSell}
        onEnhance={handleEnhance}
      />

      <TownModal
        open={showTown}
        player={player}
        dailyAvailable={dailyAvailable}
        elixirsLeftToday={elixirsLeftToday}
        recipes={FORGE_RECIPES}
        onClose={() => setShowTown(false)}
        onRest={handleRest}
        onClaimDaily={handleClaimDailySupply}
        onBuyPotion={handleBuyPotion}
        onBuyStaminaElixir={handleBuyStaminaElixir}
        onBuyMysteryBox={handleBuyMysteryBox}
        onCraftRecipe={handleCraftRecipe}
        onOpenInventory={() => {
          setShowTown(false);
          setShowInventory(true);
        }}
        onOpenQuests={() => {
          setShowTown(false);
          setShowQuests(true);
        }}
        onOpenMarket={() => {
          setShowTown(false);
          setShowMarket(true);
        }}
        onOpenMine={() => {
          setShowTown(false);
          setShowMine(true);
        }}
      />

      <QuestModal
        open={showQuests}
        player={player}
        onClose={() => setShowQuests(false)}
        onAcceptQuest={handleAcceptQuest}
        onTurnInQuest={handleTurnInQuest}
      />

      <CharacterModal
        open={showChar}
        player={player}
        onClose={() => setShowChar(false)}
        onAllocateStat={handleAllocateStat}
        onResetStats={handleResetStats}
        onUpgradeSkill={handleUpgradeSkill}
      />

      <ZonePortalModal
        open={showZones}
        player={player}
        explorePct={Math.round(
          (Object.values(tiles).filter((t) => t.visited || t.biome === 'town').length /
            Math.max(1, Object.values(tiles).length)) *
            100
        )}
        onClose={() => setShowZones(false)}
        onTravelZone={handleTravelZone}
      />

      <CardCollectionModal
        open={showCards}
        player={player}
        lastPull={lastGachaPull}
        onClose={() => setShowCards(false)}
        onSummon={handleGachaSummon}
        onClaimSetReward={handleClaimCardSet}
      />

      <ChronicleModal
        open={showChronicle}
        player={player}
        tiles={tiles}
        onClose={() => setShowChronicle(false)}
      />

      <CommunityModal
        open={showCommunity}
        player={player}
        todayKey={todayKey}
        onClose={() => setShowCommunity(false)}
        onRecruitAlly={handleRecruitAlly}
        onKickAlly={handleKickAlly}
        onJoinGuild={handleJoinGuild}
        onCreateGuild={handleCreateGuild}
        onGuildCheckIn={handleGuildCheckIn}
        onGuildDonate={handleGuildDonate}
        onBuyVending={handleBuyVending}
        onVendInventoryItem={handleVendInventoryItem}
        onPlazaShout={handlePlazaShout}
      />

      <SettlementModal
        open={Boolean(activeSettlementId)}
        settlement={activeSettlementId ? SETTLEMENT_BY_ID[activeSettlementId] ?? null : null}
        player={player}
        todayKey={todayKey}
        onClose={() => setActiveSettlementId(null)}
        onChallengeLiberation={handleChallengeSettlement}
        onRestAtTown={handleRestAtTown}
        onBuySettlementItem={handleBuySettlementItem}
        onOpenMarket={() => {
          setActiveSettlementId(null);
          setShowMarket(true);
        }}
      />

      <WikiModal
        open={showWiki}
        currentZone={player.currentZone}
        liberatedSettlementIds={currentZoneLiberated}
        onClose={() => setShowWiki(false)}
      />

      <ElementalMineModal
        open={showMine}
        player={player}
        onClose={() => setShowMine(false)}
        onStoneMined={handleStoneMined}
        onImbueWeapon={handleImbueWeapon}
      />

      <StorageModal
        open={showStorage}
        player={player}
        inDungeon={Boolean(
          combat ? tiles[combat.tileKey]?.feature === 'dungeon' : currentTile?.feature === 'dungeon'
        )}
        onClose={() => setShowStorage(false)}
        onExpand={handleExpandStorage}
        onDepositItem={handleDepositItem}
        onDepositStone={handleDepositStone}
        onDepositMaterial={handleDepositMaterial}
        onWithdrawSlot={handleWithdrawStorageSlot}
        onSwapSlots={handleSwapStorageSlots}
      />

      <CentralMarketModal
        open={showMarket}
        player={player}
        onClose={() => setShowMarket(false)}
        onBuyItem={handleMarketBuyItem}
        onBuyStone={handleMarketBuyStone}
        onListItem={handleMarketListItem}
        onListStone={handleMarketListStone}
        onCancelListing={handleMarketCancelListing}
        onCompleteSale={handleMarketCompleteSale}
        onClaimMail={handleClaimMail}
      />
    </div>
  );
}

export default App;

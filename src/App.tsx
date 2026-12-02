import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Map,
  MessageSquare,
  RotateCcw,
  ScrollText,
  Send,
  Sparkles,
  Swords,
  User,
  Users,
} from './components/GameIcons';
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
  GACHA_CARDS,
  rollGachaCard,
} from './data/cardData';
import { CLASS_AVATAR } from './data/artAssets';
import {
  advanceQuestProgress,
  applyExpAndLevelUp,
  computeDerivedStats,
  createInitialPlayer,
  enhanceCost,
  enhanceSuccessRate,
  expForLevel,
  getZoneRequirements,
  MAX_SKILL_RANK,
  resolveMonsterPhase,
  resolvePlayerPhase,
  startCombatState,
} from './engine/gameLogic';
import { generateWorldMap, hexDistance, hexKey, revealAround } from './engine/hexMath';
import { SimulatedMMOTransport } from './engine/mmoTransport';
import {
  ChatMessage,
  ClassId,
  CombatState,
  EquipSlot,
  HexTile,
  Item,
  PlayerState,
  RemotePlayer,
  Skill,
  Stats,
} from './types/game';
import { HexMapCanvas } from './components/HexMapCanvas';
import { BattleAnimationState, FloatingText } from './components/BattleStage';
import { CardCollectionModal, GachaPullResult } from './components/CardCollectionModal';
import { ChronicleModal } from './components/ChronicleModal';
import { CombatModal } from './components/CombatModal';
import { CommunityModal, PartyCandidate, VendingListing } from './components/CommunityModal';
import { WikiModal } from './components/WikiModal';
import { HeroSelectScreen } from './components/HeroSelectScreen';
import { MainMenu } from './components/MainMenu';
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
    const migratedPlayer: PlayerState = {
      ...parsed.player,
      expToNext: expForLevel(parsed.player.level ?? 1),
      currentZone: parsed.player.currentZone ?? 1,
      highestUnlockedZone: parsed.player.highestUnlockedZone ?? 1,
      clearedZones: parsed.player.clearedZones ?? [],
      zoneBossSeals: parsed.player.zoneBossSeals ?? {},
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
    () => initial?.player ?? createInitialPlayer('AetherHero', 'vanguard')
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
  const inTown = currentTile?.feature === 'town';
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
          setShowTown(true);
        } else if (
          (tile.feature === 'monster' || tile.feature === 'dungeon' || tile.feature === 'world_boss') &&
          tile.monsterId
        ) {
          triggerEncounter(tile);
        }
        return;
      }

      // Allow instant warp to unlocked waypoint, or move up to 2 hexes if already discovered (smooth UX)
      const canWarp = Boolean(tile.waypointUnlocked);
      if (!canWarp && dist > 2) {
        pushToast('Move up to 2 hexes at a time (or click an unlocked Waypoint to fast travel).');
        return;
      }

      // Update player position & reveal Fog of War
      setPlayer((p) => ({ ...p, pos: { q: tile.q, r: tile.r } }));
      transportRef.current?.broadcastPosition({ q: tile.q, r: tile.r }, player.level);

      setTiles((prev) => {
        const revealed = revealAround(prev, { q: tile.q, r: tile.r }, 2);
        if (tile.feature === 'waypoint' && !tile.waypointUnlocked) {
          pushToast(`Waypoint Unlocked: ${tile.name}`);
          pushSystemLog(`Unlocked ${tile.name}! You can now fast-travel here anytime.`);
          return {
            ...revealed,
            [tile.key]: { ...revealed[tile.key], waypointUnlocked: true },
          };
        }
        return revealed;
      });

      const now = Date.now();
      const onCooldown = tile.respawnAt && tile.respawnAt > now;

      if (tile.feature === 'town') {
        // Auto-heal lightly on entering town
        setPlayer((p) => {
          const d = computeDerivedStats(p);
          return { ...p, hp: d.maxHp, mp: d.maxMp };
        });
        pushToast('Entered Solhaven Sanctuary — HP & MP Fully Restored!');
      } else if (tile.feature === 'landmark' && !tile.landmarkDiscovered) {
        const expGain = 65 * player.currentZone;
        const goldGain = 55 * player.currentZone;
        setTiles((prev) => ({
          ...prev,
          [tile.key]: { ...prev[tile.key], landmarkDiscovered: true },
        }));
        setPlayer((p) => {
          const withGold = { ...p, gold: p.gold + goldGain };
          const { nextPlayer } = applyExpAndLevelUp(withGold, expGain);
          return nextPlayer;
        });
        pushToast(`NEW LOCATION DISCOVERED: ${tile.name}! (+${expGain} EXP, +${goldGain}G)`);
        pushSystemLog(`[DISCOVERY] Explored ${tile.name}: ${tile.landmarkLore ?? ''} (+${expGain} EXP, +${goldGain}G)`, 'loot');
      } else if (tile.feature === 'resource' && tile.resourceId && !onCooldown) {
        if (player.stamina < 3) {
          pushToast('Not enough Aether Stamina (3 STA needed to gather).');
          return;
        }
        const res = RESOURCE_TEMPLATES[tile.resourceId];
        const qty = player.classId === 'runesmith' ? 2 : 1;
        const goldAmt = player.classId === 'runesmith' ? Math.round(res.gold * 1.2) : res.gold;
        setTiles((prev) => ({
          ...prev,
          [tile.key]: { ...prev[tile.key], respawnAt: now + 22000 },
        }));
        setPlayer((p) => {
          const prevMat = p.materials?.[tile.resourceId!] ?? 0;
          const withMatAndGold: PlayerState = {
            ...p,
            stamina: Math.max(0, p.stamina - 3),
            gold: p.gold + goldAmt,
            materials: { ...(p.materials ?? {}), [tile.resourceId!]: prevMat + qty },
            quests: advanceQuestProgress(p.quests, 'gather', tile.biome),
          };
          const { nextPlayer, leveledUp } = applyExpAndLevelUp(withMatAndGold, res.exp);
          if (leveledUp) {
            pushSystemLog(`[LEVEL UP] You reached Lv.${nextPlayer.level}`, 'loot');
          }
          return nextPlayer;
        });
        pushToast(`Harvested ${qty}x ${res.name}: +${goldAmt}G & +${res.exp} EXP`);
      } else if (
        (tile.feature === 'monster' || tile.feature === 'dungeon' || tile.feature === 'world_boss') &&
        tile.monsterId &&
        !onCooldown
      ) {
        triggerEncounter(tile);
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
      setBattleAnim({
        phase: 'player_act',
        turnLabel: `Your Turn — ${pRes.actionLabel}`,
        vfx: {
          id: floatIdRef.current++,
          type: pRes.vfxType,
          target: isSelfAction ? 'player' : 'monster',
        },
        playerAnim: isSelfAction ? 'heal' : 'lunge',
        monsterAnim: pRes.nextCombat.outcome === 'victory' ? 'defeated' : pRes.damageDealt > 0 ? 'hit' : 'idle',
        floats: newFloats,
      });

      if (pRes.nextCombat.outcome === 'victory') {
        const tile = tiles[combat.tileKey];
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
          }));
        }, 520);
        animTimersRef.current.push(tEnd);
        return;
      }

      // PHASE 2: Monster Turn (after 480ms)
      const tMonster = window.setTimeout(() => {
        const mRes = resolveMonsterPhase(pRes.nextPlayer, pRes.nextCombat);
        setPlayer(mRes.nextPlayer);
        setCombat(mRes.nextCombat);

        const mFloats: FloatingText[] = [];
        if (mRes.damageTaken > 0) {
          mFloats.push({
            id: floatIdRef.current++,
            target: 'player',
            text: `-${mRes.damageTaken}`,
            tone: 'damage',
          });
        } else if (mRes.absorbed > 0) {
          mFloats.push({
            id: floatIdRef.current++,
            target: 'player',
            text: `BLOCKED`,
            tone: 'shield',
          });
        }

        setBattleAnim({
          phase: 'monster_act',
          turnLabel: `Enemy Turn — ${combat.monster.name} attacks!`,
          vfx: {
            id: floatIdRef.current++,
            type: 'claw',
            target: 'player',
          },
          playerAnim: 'hit',
          monsterAnim: 'lunge',
          floats: mFloats,
        });

        const tIdle = window.setTimeout(() => {
          setBattleAnim({
            phase: 'idle',
            turnLabel:
              mRes.nextCombat.outcome === 'defeat'
                ? 'Defeated...'
                : 'Your Turn — Choose Action',
            playerAnim: 'idle',
            monsterAnim: 'idle',
            floats: [],
          });
        }, 440);
        animTimersRef.current.push(tIdle);
      }, 480);

      animTimersRef.current.push(tMonster);
    },
    [combat, battleAnim.phase, clearAnimTimers, player, tiles, pushSystemLog]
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
    if (!item || item.enhanceLevel >= 10) return;
    const cost = enhanceCost(item);
    if (player.gold < cost) return;
    const rate = enhanceSuccessRate(item.enhanceLevel);
    const success = Math.random() * 100 < rate;

    setPlayer((p) => {
      const curr = p.equipment[slot];
      if (!curr) return p;
      const nextItem: Item = success ? { ...curr, enhanceLevel: curr.enhanceLevel + 1 } : curr;
      const next: PlayerState = {
        ...p,
        gold: p.gold - cost,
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
      pushToast(`Enhancement Failed (Item safe; spent ${cost}G)`);
    }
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
    pushToast(`Welcome to Aetheria, ${freshPlayer.name} (${CLASSES[classId].race} • ${CLASSES[classId].element})!`);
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
      {/* TOP HUD */}
      <header className="top-hud">
        <div className="hud-brand">
          <button
            type="button"
            className="brand-badge"
            style={{ borderColor: cls.color }}
            onClick={() => setShowChar(true)}
            title="Open Hero Profile & Lore"
          >
            <img src={CLASS_AVATAR[player.classId]} alt={cls.name} className="brand-avatar-img" />
          </button>
          <div>
            <div className="brand-title">AETHERIA: HEX REALMS</div>
            <div className="brand-sub inline-ic">
              <span>{player.name} • Lv.{player.level} {cls.race} {cls.name} •</span>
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
          <div className="hud-bar-item">
            <div className="bar-wrap sm">
              <div className="bar-fill exp" style={{ width: `${Math.round((player.exp / player.expToNext) * 100)}%` }} />
              <span className="bar-label">EXP {player.exp}/{player.expToNext}</span>
            </div>
          </div>
          <div className="hud-bar-item">
            <div className="bar-wrap sm" title="Aether Stamina (regenerates +1 every 45s; refills via Daily Supply)">
              <div className="bar-fill sta" style={{ width: `${Math.round((player.stamina / player.maxStamina) * 100)}%` }} />
              <span className="bar-label">STA {player.stamina}/{player.maxStamina}</span>
            </div>
          </div>
        </div>

        <nav className="hud-actions">
          <button
            type="button"
            className="hud-btn zone-btn"
            onClick={() => setShowZones(true)}
            title="Endless Rift Portal"
          >
            <Sparkles size={15} /> Zone {player.currentZone}
            {player.highestUnlockedZone > player.currentZone && (
              <span className="notif-dot">NEW</span>
            )}
          </button>
          <button type="button" className="hud-btn" onClick={handleReturnTown} title="Return to Solhaven">
            <Home size={15} /> Town
          </button>
          {inTown && (
            <button type="button" className="hud-btn highlight" onClick={() => setShowTown(true)}>
              <Castle size={15} /> Citadel
              {dailyAvailable && <span className="notif-dot">!</span>}
            </button>
          )}
          <button type="button" className="hud-btn" onClick={() => setShowInventory(true)}>
            <Backpack size={15} /> Bag ({player.inventory.length})
          </button>
          <button type="button" className="hud-btn card-btn" onClick={() => setShowCards(true)}>
            <Layers size={15} /> Cards ({Object.keys(player.cards ?? {}).length}/{GACHA_CARDS.length})
            {(player.gachaTickets ?? 0) > 0 && (
              <span className="notif-dot">{player.gachaTickets}</span>
            )}
          </button>
          <button type="button" className="hud-btn" onClick={() => setShowQuests(true)}>
            <ScrollText size={15} /> Quests
            {completedReadyCount > 0 && <span className="notif-dot">{completedReadyCount}</span>}
          </button>
          <button type="button" className="hud-btn" onClick={() => setShowCommunity(true)} title="Solhaven Plaza: Party, Guild & Vending">
            <Users size={15} /> Plaza
            {(player.partyMembers?.length ?? 0) > 0 && (
              <span className="notif-dot">{(player.partyMembers?.length ?? 0) + 1}</span>
            )}
          </button>
          <button type="button" className="hud-btn" onClick={() => setShowChronicle(true)}>
            <BookOpen size={15} /> Lore
          </button>
          <button type="button" className="hud-btn" onClick={() => setShowWiki(true)} title="Adventurer's Wiki & Field Guide">
            <Compass size={15} /> Wiki
          </button>
          <button type="button" className="hud-btn" onClick={() => setShowChar(true)}>
            <User size={15} /> Hero
            {player.statPoints > 0 && <span className="notif-dot">{player.statPoints}</span>}
          </button>
          <button
            type="button"
            className="hud-btn icon-only"
            title="Return to Main Menu"
            onClick={() => setScreen('menu')}
          >
            <RotateCcw size={15} />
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

          {/* Zone Legend Overlay */}
          <div className="zone-banner">
            <Compass size={15} />
            <span>
              <strong>{getZoneMeta(player.currentZone).nameTh}</strong> •{' '}
              {BIOME_META[currentTile?.biome ?? 'town'].nameTh} • ({player.pos.q}, {player.pos.r})
            </span>
          </div>

          {/* Waypoint Quick Warp Bar */}
          {unlockedWaypoints.length > 1 && (
            <div className="waypoint-bar">
              <span className="wp-label inline-ic"><Compass size={13} /> Waypoints:</span>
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
                  {wp.feature === 'town' ? 'Solhaven' : wp.name?.replace('Waypoint: ', '')}
                </button>
              ))}
            </div>
          )}

          {toast && <div className="toast-pill">{toast}</div>}
        </section>

        {/* RIGHT SIDEBAR: QUEST TRACKER, TILE INFO, WORLD CHAT */}
        <aside className="side-panel">
          {/* Active Quests */}
          <div className="panel-card">
            <div className="panel-head">
              <h3 className="inline-ic"><ScrollText size={14} color="#fbbf24" /> Active Quests</h3>
              <button type="button" className="link-btn" onClick={() => setShowQuests(true)}>
                View All
              </button>
            </div>
            {activeQuests.length === 0 ? (
              <div className="muted small">No active quests. Click "View All" to accept bounties.</div>
            ) : (
              <div className="tracker-list">
                {activeQuests.slice(0, 3).map((aq) => {
                  const def = QUESTS.find((q) => q.id === aq.questId);
                  if (!def) return null;
                  return (
                    <div key={aq.questId} className="tracker-item">
                      <div className="tracker-title">
                        <span>{def.title}</span>
                        <span className={aq.completed ? 'done-text' : 'muted'}>
                          {aq.progress}/{def.targetCount}
                        </span>
                      </div>
                      {aq.completed && (
                        <button
                          type="button"
                          className="btn xs accent full"
                          onClick={() => handleTurnInQuest(aq.questId)}
                        >
                          <Gift size={13} /> Claim Reward
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Tile Inspector */}
          {selectedTile && selectedTile.discovered && (
            <div className="panel-card">
              <div className="panel-head">
                <h3 className="inline-ic"><Map size={14} color="#38bdf8" /> Hex Inspector</h3>
                <span className="muted small">
                  ({selectedTile.q}, {selectedTile.r})
                </span>
              </div>
              <div className="inspector-body">
                <div className="insp-title">
                  {selectedTile.name ?? BIOME_META[selectedTile.biome].name}
                </div>
                <div className="muted small">{BIOME_META[selectedTile.biome].description}</div>
                {selectedTile.monsterId && (() => {
                  const sm = scaleMonsterForZone(MONSTERS[selectedTile.monsterId], player.currentZone);
                  return (
                    <div className="insp-tag danger">
                      <div className="inline-ic">
                        <Swords size={13} /> <strong>{sm.name}</strong> ({sm.element} • Lv.{sm.level})
                      </div>
                      <div className="muted small" style={{ marginTop: 2 }}>
                        Skill: {sm.signatureSkill.name} — {sm.signatureSkill.description}
                      </div>
                    </div>
                  );
                })()}
                {selectedTile.feature === 'landmark' && selectedTile.landmarkLore && (
                  <div className="insp-tag resource">
                    <strong>{selectedTile.landmarkDiscovered ? 'Discovered Landmark' : 'Undiscovered Landmark'}</strong>
                    <div className="muted small" style={{ marginTop: 2 }}>{selectedTile.landmarkLore}</div>
                  </div>
                )}
                {selectedTile.resourceId && (
                  <div className="insp-tag resource inline-ic">
                    <Gem size={13} /> {RESOURCE_TEMPLATES[selectedTile.resourceId].name}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* World Chat & Online Players */}
          <div className="panel-card chat-card">
            <div className="panel-head">
              <h3 className="inline-ic"><MessageSquare size={14} color="#4ade80" /> World Chat</h3>
              <span className="online-pill">
                <Users size={12} /> {remotePlayers.length + 1} Online
              </span>
            </div>
            <div className="chat-feed">
              {chatMessages.map((m) => (
                <div key={m.id} className={`chat-line ${m.channel}`}>
                  <strong>{m.sender}:</strong> {m.text}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form className="chat-form" onSubmit={handleSendChat}>
              <input
                type="text"
                className="chat-input"
                placeholder="Message World Chat..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button type="submit" className="icon-send" aria-label="Send message">
                <Send size={14} />
              </button>
            </form>
          </div>
        </aside>
      </main>

      {/* MODALS */}
      <CombatModal
        combat={combat}
        player={player}
        anim={battleAnim}
        isAnimating={battleAnim.phase !== 'idle'}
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

      <WikiModal
        open={showWiki}
        currentZone={player.currentZone}
        onClose={() => setShowWiki(false)}
      />
    </div>
  );
}

export default App;

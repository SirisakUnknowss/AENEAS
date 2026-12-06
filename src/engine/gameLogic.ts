import { CLASSES, generateItem, QUESTS } from '../data/worldData';
import {
  addCardToCollection,
  computeCardCollectionBonus,
  rollMonsterCardDrop,
} from '../data/cardData';
import { computeSettlementBonuses } from '../data/settlementData';
import {
  ActiveQuest,
  ClassId,
  CombatState,
  Item,
  MonsterTemplate,
  PlayerState,
  Skill,
} from '../types/game';

export interface DerivedStats {
  atk: number;
  def: number;
  maxHp: number;
  maxMp: number;
  critChance: number; // percentage 0..75
}

// True MMO progression curve: snappy early levels, ~7-10 days to conquer Zone 1 (Lv.25),
// and progressively longer across Zone 2 (Lv.50), Zone 3 (Lv.75), and Endless Zones!
export function expForLevel(level: number): number {
  // True 7–10 Day MMO Zone 1 Curve (Lv.1->25) & progressively steeper Endless Zones
  return Math.round(240 * Math.pow(level, 2.05));
}

export function getZoneRequirements(zoneTier: number): {
  minLevel: number;
  keysPerDungeon: number;
  totalKeysNeeded: number;
  minDays: number;
  minExplorePct: number;
  estimatedDays: string;
} {
  const z = Math.max(1, zoneTier);
  const minLevel = z * 25;
  const keysPerDungeon = z === 1 ? 2 : z + 1; // Z1: 2 keys/dungeon (8 total, min 7+ days!), Z2: 3/dungeon (12 total), Z3: 4/dungeon (16 total)
  const totalKeysNeeded = keysPerDungeon * 4;
  const minDays = 7 + (z - 1) * 5; // Strict 7-day minimum for Zone 1, 12d for Z2, 17d for Z3!
  const maxDays = 10 + (z - 1) * 6;
  const minExplorePct = Math.min(80, 40 + z * 10); // Z1: 50%, Z2: 60%, Z3: 70%, Z4+: 80%
  return {
    minLevel,
    keysPerDungeon,
    totalKeysNeeded,
    minDays,
    minExplorePct,
    estimatedDays: `${minDays}–${maxDays} Days`,
  };
}

export function computeSocialBonuses(player: PlayerState): {
  partySize: number;
  atkDefPct: number;
  expPct: number;
  goldPct: number;
} {
  const partySize = player.partyMembers?.length ?? 0; // 0..3 recruited allies
  const guildLv = player.guild?.level ?? 0;
  return {
    partySize,
    atkDefPct: partySize * 6 + guildLv * 3, // Up to +18% from Party + Guild Lv*3%
    expPct: partySize * 8 + guildLv * 5,    // Up to +24% from Party + Guild Lv*5%
    goldPct: guildLv * 5,                   // +5% Gold per Guild Lv
  };
}

export const MAX_SKILL_RANK = 5;

export function getPassiveRank(player: PlayerState): number {
  return Math.max(1, Math.min(MAX_SKILL_RANK, player.skillLevels?.['__passive__'] ?? 1));
}

export function getActiveSkillRank(player: PlayerState, skillId: string): number {
  return Math.max(1, Math.min(MAX_SKILL_RANK, player.skillLevels?.[skillId] ?? 1));
}

export function getScaledSkill(skill: Skill, rank: number): Skill {
  const safeRank = Math.max(1, Math.min(MAX_SKILL_RANK, rank));
  return {
    ...skill,
    multiplier: Number((skill.multiplier * (1 + (safeRank - 1) * 0.18)).toFixed(2)),
    mpCost: Math.max(4, skill.mpCost - (safeRank >= 4 ? 3 : safeRank >= 2 ? 1 : 0)),
    cooldown: Math.max(1, skill.cooldown - (safeRank >= 5 ? 1 : 0)),
  };
}

export function getEnhancedValue(base: number, enhanceLevel: number): number {
  if (base <= 0) return 0;
  return Math.round(base * (1 + enhanceLevel * 0.16));
}

export function computeDerivedStats(player: PlayerState): DerivedStats {
  const cls = CLASSES[player.classId];
  const eq = [
    player.equipment.weapon,
    player.equipment.armor,
    player.equipment.ring,
    player.equipment.necklace,
  ].filter(Boolean) as Item[];

  // Aggregate fixed + random stats from accessories & imbued elemental stone
  const effStats = {
    str: player.stats.str,
    int: player.stats.int,
    agi: player.stats.agi,
    vit: player.stats.vit,
    dex: player.stats.dex ?? 5,
    luk: player.stats.luk ?? 5,
  };
  let stoneAtk = 0;
  for (const it of eq) {
    if (it.fixedStats) {
      for (const [k, v] of Object.entries(it.fixedStats)) {
        effStats[k as keyof typeof effStats] += v ?? 0;
      }
    }
    if (it.randomStats) {
      for (const [k, v] of Object.entries(it.randomStats)) {
        effStats[k as keyof typeof effStats] += v ?? 0;
      }
    }
    if (it.slot === 'weapon' && it.imbuedStone && it.imbuedStone.usesLeft > 0) {
      stoneAtk += it.imbuedStone.atkBonus;
      for (const [k, v] of Object.entries(it.imbuedStone.bonusStats)) {
        effStats[k as keyof typeof effStats] += v ?? 0;
      }
    }
  }

  // Runesmith Latent Power: +25% Gear Stat Scaling
  // Enhancement increases ATK/DEF only (not random stats)
  const gearMult = player.classId === 'runesmith' ? 1.25 : 1.0;
  const eqAtk = Math.round(
    (eq.reduce((s, it) => s + getEnhancedValue(it.atkBonus, it.enhanceLevel), 0) + stoneAtk) * gearMult
  );
  const eqDef = Math.round(eq.reduce((s, it) => s + getEnhancedValue(it.defBonus, it.enhanceLevel), 0) * gearMult);
  const eqHp = Math.round(eq.reduce((s, it) => s + it.hpBonus, 0) * gearMult);
  const eqCrit = eq.reduce((s, it) => s + it.critBonus, 0);

  const primaryAtkStat =
    player.classId === 'arcanist' ||
    player.classId === 'pyromancer' ||
    player.classId === 'tidecaller' ||
    player.classId === 'druid' ||
    player.classId === 'chronomancer'
      ? effStats.int * 2.1 + effStats.dex * 0.5 + effStats.str * 0.3
      : player.classId === 'pathfinder' ||
        player.classId === 'shadowblade' ||
        player.classId === 'valkyrie'
      ? effStats.agi * 1.8 + effStats.dex * 0.9 + effStats.str * 0.5
      : player.classId === 'runesmith' || player.classId === 'alchemist'
      ? effStats.str * 1.2 + effStats.int * 1.2 + effStats.dex * 0.5
      : player.classId === 'monk'
      ? effStats.str * 1.3 + effStats.agi * 1.2 + effStats.dex * 0.4
      : effStats.str * 1.9 + effStats.dex * 0.5 + effStats.vit * 0.3;

  const cardBonus = computeCardCollectionBonus(player.cards ?? {});
  const social = computeSocialBonuses(player);
  const townBonus = computeSettlementBonuses(player.liberatedSettlements?.[player.currentZone] ?? []);
  const atkMult = 1 + (social.atkDefPct + townBonus.atkPct) / 100;
  const defMult = 1 + (social.atkDefPct + townBonus.defPct) / 100;

  const atk = Math.round((8 + player.level * 2.5 + primaryAtkStat + eqAtk + cardBonus.atk) * atkMult);
  // Vanguard: +15% DEF, Monk: +8% DEF + Party/Guild/Town Buffs
  const baseDef = 3 + player.level * 1.2 + effStats.vit * 0.9 + eqDef + cardBonus.def;
  const def = Math.round(
    (player.classId === 'vanguard'
      ? baseDef * 1.15
      : player.classId === 'monk'
      ? baseDef * 1.08
      : baseDef) * defMult
  );
  // Druid Latent Power: +15% Max HP + Liberated Town Blessings
  const baseMaxHp = cls.baseHp + (player.level - 1) * 18 + effStats.vit * 9 + eqHp + cardBonus.hp + townBonus.hp;
  const maxHp = Math.round(player.classId === 'druid' ? baseMaxHp * 1.15 : baseMaxHp);
  // Arcanist Latent Power: +20% Max MP
  const baseMaxMp = cls.baseMp + (player.level - 1) * 8 + effStats.int * 5;
  const maxMp = Math.round(player.classId === 'arcanist' ? baseMaxMp * 1.2 : baseMaxMp);
  // Pathfinder: +12% Crit, Valkyrie: +10% Crit + DEX/LUK + Liberated Town Blessings
  const critBonusPassive =
    player.classId === 'pathfinder' ? 12 : player.classId === 'valkyrie' ? 10 : 0;
  const critChance = Math.min(
    78,
    Math.round(
      6 +
        effStats.agi * 0.6 +
        effStats.dex * 0.35 +
        effStats.luk * 0.55 +
        eqCrit +
        cardBonus.crit +
        townBonus.crit +
        critBonusPassive
    )
  );

  return { atk, def, maxHp, maxMp, critChance };
}

export function createInitialPlayer(name: string, classId: ClassId): PlayerState {
  const cls = CLASSES[classId];
  const starterWeapon = generateItem(1, 'common', 'weapon');
  starterWeapon.name = `Novice ${cls.name} Arm`;

  const base: PlayerState = {
    name: name.trim() || 'Aeneas',
    classId,
    level: 1,
    exp: 0,
    expToNext: expForLevel(1),
    jobLevel: 1,
    jobExp: 0,
    jobExpToNext: 180,
    gold: 100,
    hp: cls.baseHp,
    maxHp: cls.baseHp,
    mp: cls.baseMp,
    maxMp: cls.baseMp,
    statPoints: 0,
    skillPoints: 2,
    skillLevels: { __passive__: 1 },
    stats: { ...cls.baseStats },
    pos: { q: 0, r: 0 },
    equipment: {
      weapon: starterWeapon,
      armor: null,
      ring: null,
      necklace: null,
    },
    inventory: [],
    elementalStones: [],
    storageCapacity: 100,
    storageSlots: Array.from({ length: 100 }, () => null),
    storageExpansions: 0,
    marketListings: [],
    marketSaleHistory: {},
    mailbox: [],
    potions: {
      hp: 5,
      mp: 3,
    },
    materials: {
      stat_reset_scroll: 1,
      enhance_core: 2,
    },
    quests: [
      {
        questId: 'q_main_1',
        progress: 0,
        completed: false,
        turnedIn: false,
      },
      {
        questId: 'q_liberate_plains',
        progress: 0,
        completed: false,
        turnedIn: false,
      },
      {
        questId: `q_lineage_${classId}`,
        progress: 0,
        completed: false,
        turnedIn: false,
      },
    ],
    killsTotal: 0,
    currentZone: 1,
    highestUnlockedZone: 1,
    clearedZones: [],
    zoneBossSeals: {},
    liberatedSettlements: {},
    settlementDailyUsed: {},
    stamina: 120,
    maxStamina: 120,
    lastStaminaTick: Date.now(),
    lastDailyClaimDate: '',
    bossSealKeys: 0,
    dailyElixirsUsed: 0,
    dailyElixirDate: '',
    expeditionDays: 1,
    partyMembers: [],
    guild: null,
    cards: {},
    claimedCardSets: [],
    gachaTickets: 2,
  };

  const derived = computeDerivedStats(base);
  base.maxHp = derived.maxHp;
  base.hp = derived.maxHp;
  base.maxMp = derived.maxMp;
  base.mp = derived.maxMp;
  return base;
}

export function applyExpAndLevelUp(player: PlayerState, gainExp: number): {
  nextPlayer: PlayerState;
  leveledUp: boolean;
} {
  let { level, exp, expToNext, statPoints } = player;
  let jobLevel = player.jobLevel ?? 1;
  let jobExp = (player.jobExp ?? 0) + Math.round(gainExp * 0.75);
  let jobExpToNext = player.jobExpToNext ?? Math.round(180 * Math.pow(jobLevel, 1.85));
  let skillPoints = player.skillPoints ?? 2;
  exp += gainExp;
  let leveledUp = false;

  while (exp >= expToNext) {
    exp -= expToNext;
    level += 1;
    statPoints += 4;
    expToNext = expForLevel(level);
    leveledUp = true;
  }

  while (jobExp >= jobExpToNext) {
    jobExp -= jobExpToNext;
    jobLevel += 1;
    skillPoints += 1;
    jobExpToNext = Math.round(180 * Math.pow(jobLevel, 1.85));
  }

  const nextPlayer: PlayerState = {
    ...player,
    level,
    exp,
    expToNext,
    jobLevel,
    jobExp,
    jobExpToNext,
    statPoints,
    skillPoints,
  };

  const derived = computeDerivedStats(nextPlayer);
  nextPlayer.maxHp = derived.maxHp;
  nextPlayer.maxMp = derived.maxMp;
  if (leveledUp) {
    nextPlayer.hp = derived.maxHp;
    nextPlayer.mp = derived.maxMp;
  }

  return { nextPlayer, leveledUp };
}

export function advanceQuestProgress(
  quests: ActiveQuest[],
  type: 'kill' | 'gather' | 'boss' | 'liberate',
  targetId: string
): ActiveQuest[] {
  return quests.map((aq) => {
    if (aq.turnedIn || aq.completed) return aq;
    const def = QUESTS.find((q) => q.id === aq.questId);
    if (!def) return aq;
    const typeMatch = def.type === type || (type === 'kill' && def.type === 'boss');
    const targetMatch = def.targetId === targetId || (type === 'liberate' && def.targetId === 'any');
    if (typeMatch && targetMatch) {
      const nextProgress = Math.min(def.targetCount, aq.progress + 1);
      return {
        ...aq,
        progress: nextProgress,
        completed: nextProgress >= def.targetCount,
      };
    }
    return aq;
  });
}

export function startCombatState(
  tileKey: string,
  monster: MonsterTemplate,
  player?: PlayerState,
  liberationSettlementId?: string
): CombatState {
  // Vanguard Latent Power: starts battle with +15% Max HP Solar Shield
  const startShield =
    player?.classId === 'vanguard' ? Math.round(computeDerivedStats(player).maxHp * 0.15) : 0;
  const initLog = [`[ENCOUNTER] ${monster.name} (Lv.${monster.level}) blocks your path!`];
  if (startShield > 0) {
    initLog.push(`[PASSIVE] Bulwark of Solhaven granted +${startShield} Solar Shield!`);
  }
  return {
    tileKey,
    monster,
    monsterHp: monster.maxHp,
    monsterMaxHp: monster.maxHp,
    monsterShield: 0,
    turn: 1,
    playerShield: startShield,
    playerStatus: {
      poisonTurns: 0,
      burnTurns: 0,
      chillTurns: 0,
    },
    skillCooldowns: {},
    autoBattle: false,
    log: initLog,
    outcome: 'ongoing',
    liberationSettlementId,
  };
}

export const MAX_ENHANCE_LEVEL = 5;

export function enhanceCost(item: Item): number {
  return Math.round((40 + item.levelReq * 15) * Math.pow(1.4, item.enhanceLevel));
}

export function enhanceMaterialCost(enhanceLevel: number): number {
  return Math.min(5, Math.max(1, enhanceLevel + 1));
}

export function enhanceSuccessRate(enhanceLevel: number): number {
  if (enhanceLevel === 0) return 95;
  if (enhanceLevel === 1) return 85;
  if (enhanceLevel === 2) return 70;
  if (enhanceLevel === 3) return 55;
  return 40;
}

export function storageExpandCost(expansions: number): number {
  return Math.round(250 * Math.pow(1.6, expansions));
}

export function computeReferencePrice(baseValue: number, history?: number[]): number {
  if (!history || history.length === 0) return baseValue;
  const avgHistory = history.reduce((s, v) => s + v, 0) / history.length;
  return Math.round(baseValue * 0.4 + avgHistory * 0.6);
}

export interface PlayerTurnResult {
  nextPlayer: PlayerState;
  nextCombat: CombatState;
  actionLabel: string;
  damageDealt: number;
  isCrit: boolean;
  healAmount: number;
  shieldAmount: number;
  vfxType: 'slash' | 'arcane' | 'arrow' | 'hammer' | 'heal' | 'shield';
}

export interface MonsterTurnResult {
  nextPlayer: PlayerState;
  nextCombat: CombatState;
  damageTaken: number;
  absorbed: number;
}

export function resolvePlayerPhase(
  player: PlayerState,
  combat: CombatState,
  action: { type: 'attack' } | { type: 'skill'; skill: Skill } | { type: 'potion'; kind: 'hp' | 'mp' }
): PlayerTurnResult {
  const derived = computeDerivedStats(player);
  let pHp = player.hp;
  let pMp = player.mp;
  const potions = { ...player.potions };
  let mHp = combat.monsterHp;
  let mShield = combat.monsterShield ?? 0;
  let shield = combat.playerShield;
  const log = [...combat.log];
  const nextCooldowns: Record<string, number> = {};
  for (const [k, v] of Object.entries(combat.skillCooldowns)) {
    if (v > 1) nextCooldowns[k] = v - 1;
  }

  let damageDealt = 0;
  let isCrit = false;
  let healAmount = 0;
  let shieldAmount = 0;
  let actionLabel = 'Basic Attack';
  let vfxType: PlayerTurnResult['vfxType'] =
    player.classId === 'arcanist'
      ? 'arcane'
      : player.classId === 'pathfinder'
      ? 'arrow'
      : player.classId === 'runesmith'
      ? 'hammer'
      : 'slash';

  const passiveScale = 1 + (getPassiveRank(player) - 1) * 0.25;
  const cardBonus = computeCardCollectionBonus(player.cards ?? {});
  const townBonus = computeSettlementBonuses(player.liberatedSettlements?.[player.currentZone] ?? []);
  let nextEquipment = player.equipment;

  if (action.type === 'potion') {
    vfxType = 'heal';
    const potionBoost = player.classId === 'alchemist' ? 1 + 0.4 * passiveScale : 1.0;
    if (action.kind === 'hp' && potions.hp > 0) {
      healAmount = Math.round(derived.maxHp * 0.48 * potionBoost);
      pHp = Math.min(derived.maxHp, pHp + healAmount);
      potions.hp -= 1;
      actionLabel = 'HP Potion';
      log.push(`[POTION] Drank HP Potion (+${healAmount} HP)`);
    } else if (action.kind === 'mp' && potions.mp > 0) {
      const restore = Math.round(derived.maxMp * 0.55 * potionBoost);
      pMp = Math.min(derived.maxMp, pMp + restore);
      potions.mp -= 1;
      actionLabel = 'MP Potion';
      log.push(`[POTION] Drank MP Potion (+${restore} MP)`);
    } else {
      actionLabel = 'Empty';
      log.push(`[WARN] Out of potions!`);
    }
  } else {
    let mult = 1.0;
    let extraCrit = 0;

    if (action.type === 'skill') {
      const skRank = getActiveSkillRank(player, action.skill.id);
      const sk = getScaledSkill(action.skill, skRank);
      if (pMp >= sk.mpCost && !combat.skillCooldowns[sk.id]) {
        pMp -= sk.mpCost;
        nextCooldowns[sk.id] = sk.cooldown;
        mult = sk.multiplier;
        actionLabel = `${sk.name} Lv.${skRank}`;
        if (sk.effect === 'crit') extraCrit = 32 + (skRank - 1) * 4;
        if (sk.effect === 'shield') {
          shieldAmount = Math.round(derived.maxHp * (0.22 + (skRank - 1) * 0.04));
          shield += shieldAmount;
          vfxType = 'shield';
          log.push(`[SHIELD] ${actionLabel} granted +${shieldAmount} Shield`);
        }
        if (sk.effect === 'heal') {
          healAmount = Math.round(derived.maxHp * (0.38 + (skRank - 1) * 0.05));
          pHp = Math.min(derived.maxHp, pHp + healAmount);
          vfxType = 'heal';
          log.push(`[HEAL] ${actionLabel} restored +${healAmount} HP`);
        }
      } else {
        actionLabel = 'Basic Attack';
      }
    }

    const variance = 0.9 + Math.random() * 0.22;
    const activeStone = player.equipment.weapon?.imbuedStone;
    const stoneActive = Boolean(activeStone && activeStone.usesLeft > 0);
    if (stoneActive && activeStone?.element === 'wind') {
      extraCrit += 12;
      log.push(`[ELEMENT] Wind Stone gale surged (+12% Crit)`);
    }
    isCrit = Math.random() * 100 < derived.critChance + extraCrit;
    // Pathfinder Latent Power: +20% stronger Critical Hits (scaled by Passive Rank)
    const critMult = isCrit ? (player.classId === 'pathfinder' ? 1.65 + 0.2 * passiveScale : 1.65) : 1.0;
    // Arcanist / Starlight Sage Skill DMG + Card Collection Set Skill DMG%
    const baseSkillBonus =
      action.type === 'skill' && player.classId === 'chronomancer'
        ? 0.25 * passiveScale
        : action.type === 'skill' && player.classId === 'arcanist'
        ? 0.15 * passiveScale
        : 0;
    const setSkillBonus = action.type === 'skill' ? (cardBonus.skillDmgPct + townBonus.skillDmgPct) / 100 : 0;
    const skillPassiveMult = 1 + baseSkillBonus + setSkillBonus;
    // Storm Champion (shadowblade): +30% DMG vs enemies <= 50% HP
    const executeMult =
      player.classId === 'shadowblade' && mHp <= combat.monsterMaxHp * 0.5 ? 1 + 0.3 * passiveScale : 1.0;
    // Sky Lancer (valkyrie): +45% opening strike on Turn 1
    const firstStrikeMult =
      player.classId === 'valkyrie' && combat.turn === 1 ? 1 + 0.45 * passiveScale : 1.0;
    // Frost Chill debuff: -20% ATK while chilled
    const chillMult = (combat.playerStatus?.chillTurns ?? 0) > 0 ? 0.8 : 1.0;

    const rawDmg =
      derived.atk * mult * skillPassiveMult * executeMult * firstStrikeMult * chillMult * variance * critMult;
    damageDealt = Math.max(4, Math.round(rawDmg - combat.monster.def * 0.45));

    // Dawn Seraph (pyromancer): +18% ATK bonus Sacred Flame
    if (player.classId === 'pyromancer') {
      const burn = Math.max(3, Math.round(derived.atk * 0.18));
      damageDealt += burn;
    }
    // Sunburst Monk: 25% chance to trigger follow-up Solar Palm (+55% ATK)
    if (player.classId === 'monk' && Math.random() < 0.25) {
      const palm = Math.max(4, Math.round(derived.atk * 0.55));
      damageDealt += palm;
      log.push(`[PASSIVE] Golden Palm Flow triggered (+${palm} bonus DMG)!`);
    }

    // GDD Section 1 & 2: Elemental Stone combat reactions & durability decrement
    if (stoneActive && activeStone && player.equipment.weapon) {
      if (activeStone.element === 'fire') {
        const fireExtra = Math.max(3, Math.round(damageDealt * 0.12));
        damageDealt += fireExtra;
        log.push(`[ELEMENT] Fire Stone ignited (+${fireExtra} Flame DMG)`);
      } else if (activeStone.element === 'water') {
        const waterHeal = Math.max(4, Math.round(derived.maxHp * 0.06));
        pHp = Math.min(derived.maxHp, pHp + waterHeal);
        healAmount += waterHeal;
        log.push(`[ELEMENT] Water Stone pulse restored +${waterHeal} HP`);
      } else if (activeStone.element === 'earth') {
        const earthShield = Math.max(5, Math.round(derived.maxHp * 0.08));
        shield += earthShield;
        shieldAmount += earthShield;
        log.push(`[ELEMENT] Earth Stone fortified (+${earthShield} Shield)`);
      }

      const nextUses = activeStone.usesLeft - 1;
      if (nextUses <= 0) {
        log.push(`[ELEMENT] ${activeStone.name} depleted and shattered!`);
        nextEquipment = {
          ...player.equipment,
          weapon: { ...player.equipment.weapon, imbuedStone: null },
        };
      } else {
        nextEquipment = {
          ...player.equipment,
          weapon: {
            ...player.equipment.weapon,
            imbuedStone: { ...activeStone, usesLeft: nextUses },
          },
        };
      }
    }

    let hpDmg = damageDealt;
    if (mShield > 0) {
      const blocked = Math.min(mShield, hpDmg);
      mShield -= blocked;
      hpDmg -= blocked;
      if (blocked > 0) {
        log.push(`[WARD] ${combat.monster.name}'s barrier absorbed ${blocked} DMG`);
      }
    }

    mHp = Math.max(0, mHp - hpDmg);
    log.push(
      `${isCrit ? '[CRIT] ' : '[HIT] '}${actionLabel} dealt ${damageDealt} DMG to ${combat.monster.name}`
    );

    // Shadowblade Latent Power: 10% Lifesteal
    if (player.classId === 'shadowblade' && damageDealt > 0) {
      const leech = Math.max(2, Math.round(damageDealt * 0.1));
      pHp = Math.min(derived.maxHp, pHp + leech);
      healAmount += leech;
    }
  }

  // Check victory immediately after player strike
  if (mHp <= 0) {
    const dropChance = combat.monster.isBoss ? 1.0 : 0.48;
    const droppedItem =
      Math.random() < dropChance
        ? generateItem(
            combat.monster.level,
            combat.monster.isWorldBoss ? 'legendary' : combat.monster.isBoss ? 'epic' : undefined
          )
        : undefined;

    const droppedCard = rollMonsterCardDrop(
      combat.monster.id,
      combat.monster.isBoss,
      combat.monster.isWorldBoss
    );
    const cardUpdate = droppedCard
      ? addCardToCollection(player.cards ?? {}, droppedCard.id)
      : null;
    const ticketGain = combat.monster.isWorldBoss ? 3 : combat.monster.isBoss ? 1 : 0;
    // GDD Section 3: Enhancement materials drop from Bosses & Dungeons ONLY
    const enhanceCoresGain = combat.monster.isWorldBoss ? 3 : combat.monster.isBoss ? 2 : 0;

    const social = computeSocialBonuses(player);
    // Runesmith: +20% Gold, Rune Warden (alchemist): +30% Gold + Card Sets + Guild Gold%
    const classGoldBonus =
      player.classId === 'alchemist'
        ? 0.3 * passiveScale
        : player.classId === 'runesmith'
        ? 0.2 * passiveScale
        : 0;
    const goldEarned = Math.round(
      combat.monster.goldReward * (1 + classGoldBonus + (cardBonus.goldPct + social.goldPct + townBonus.goldPct) / 100)
    );
    // Starlight Sage (chronomancer): +25% Bonus EXP + Card Sets + Party/Guild + Liberated Town EXP%
    const classExpBonus = player.classId === 'chronomancer' ? 0.25 * passiveScale : 0;
    const expEarned = Math.round(
      combat.monster.expReward * (1 + classExpBonus + (cardBonus.expPct + social.expPct + townBonus.expPct) / 100)
    );

    const updatedPlayer: PlayerState = {
      ...player,
      hp: pHp,
      mp: Math.min(derived.maxMp, pMp + Math.round(derived.maxMp * 0.12)),
      potions,
      equipment: nextEquipment,
      gold: player.gold + goldEarned,
      killsTotal: player.killsTotal + 1,
      inventory: droppedItem ? [droppedItem, ...player.inventory] : player.inventory,
      materials:
        enhanceCoresGain > 0
          ? {
              ...player.materials,
              enhance_core: (player.materials['enhance_core'] ?? 0) + enhanceCoresGain,
            }
          : player.materials,
      cards: cardUpdate ? cardUpdate.nextCards : player.cards ?? {},
      gachaTickets: (player.gachaTickets ?? 0) + ticketGain,
      quests: advanceQuestProgress(
        player.quests,
        combat.monster.isBoss ? 'boss' : 'kill',
        combat.monster.id
      ),
    };

    const { nextPlayer, leveledUp } = applyExpAndLevelUp(updatedPlayer, expEarned);
    log.push(
      `[VICTORY] Defeated ${combat.monster.name}! Earned +${expEarned} EXP, +${goldEarned} Gold`
    );
    if (enhanceCoresGain > 0) {
      log.push(`[LOOT] +${enhanceCoresGain} Enhancement Core (หินตีบวก)`);
    }
    if (droppedItem) {
      log.push(`[LOOT] [${droppedItem.rarity.toUpperCase()}] ${droppedItem.name}`);
    }
    if (droppedCard) {
      log.push(
        `[CARD] [${droppedCard.tier}] ${droppedCard.name}${cardUpdate?.isNew ? ' (NEW!)' : ` (Rank ${cardUpdate?.owned.stars})`}`
      );
    }
    if (leveledUp) {
      log.push(`[LEVEL UP] Reached Lv.${nextPlayer.level} (+4 Stat Points, Full Restore)`);
    }

    return {
      nextPlayer,
      nextCombat: {
        ...combat,
        monsterHp: 0,
        playerShield: shield,
        skillCooldowns: nextCooldowns,
        outcome: 'victory',
        log: log.slice(-14),
        rewards: {
          exp: expEarned,
          gold: goldEarned,
          item: droppedItem,
          card: droppedCard,
          cardIsNew: cardUpdate?.isNew,
          enhanceCores: enhanceCoresGain,
          leveledUp,
        },
      },
      actionLabel,
      damageDealt,
      isCrit,
      healAmount,
      shieldAmount,
      vfxType,
    };
  }

  return {
    nextPlayer: {
      ...player,
      hp: pHp,
      mp: pMp,
      potions,
      equipment: nextEquipment,
    },
    nextCombat: {
      ...combat,
      monsterHp: mHp,
      monsterShield: mShield,
      playerShield: shield,
      skillCooldowns: nextCooldowns,
      log: log.slice(-14),
    },
    actionLabel,
    damageDealt,
    isCrit,
    healAmount,
    shieldAmount,
    vfxType,
  };
}

export function resolveMonsterPhase(player: PlayerState, combat: CombatState): MonsterTurnResult {
  const derived = computeDerivedStats(player);
  let pHp = player.hp;
  let pMp = player.mp;
  let shield = combat.playerShield;
  let mHp = combat.monsterHp;
  let mShield = combat.monsterShield ?? 0;
  const status = { ...(combat.playerStatus ?? { poisonTurns: 0, burnTurns: 0, chillTurns: 0 }) };
  const log = [...combat.log];

  // Every 2nd turn, Monster triggers its Signature Elemental Skill!
  const useSig = combat.turn % 2 === 0 && Boolean(combat.monster.signatureSkill);
  const sig = combat.monster.signatureSkill;
  let dmgMult = 1.0;

  if (useSig && sig) {
    if (sig.effect === 'heal') {
      const mHeal = Math.round(combat.monsterMaxHp * 0.18);
      mHp = Math.min(combat.monsterMaxHp, mHp + mHeal);
      log.push(`[${combat.monster.element.toUpperCase()}] ${combat.monster.name} used ${sig.name} (+${mHeal} HP)!`);
      dmgMult = 0.7;
    } else if (sig.effect === 'shield') {
      const mGain = Math.round(combat.monsterMaxHp * 0.2);
      mShield += mGain;
      log.push(`[${combat.monster.element.toUpperCase()}] ${combat.monster.name} cast ${sig.name} (+${mGain} Shield)!`);
      dmgMult = 0.8;
    } else if (sig.effect === 'poison') {
      status.poisonTurns = 3;
      log.push(`[POISON] ${combat.monster.name} used ${sig.name} — You are Poisoned!`);
      dmgMult = 1.05;
    } else if (sig.effect === 'burn') {
      status.burnTurns = 3;
      log.push(`[BURN] ${combat.monster.name} used ${sig.name} — You are Burning!`);
      dmgMult = 1.15;
    } else if (sig.effect === 'chill') {
      status.chillTurns = 2;
      log.push(`[FROST] ${combat.monster.name} used ${sig.name} — Chilled (-20% ATK)!`);
      dmgMult = 1.1;
    } else if (sig.effect === 'drain') {
      const drained = Math.min(pMp, 16);
      pMp -= drained;
      log.push(`[SHADOW] ${combat.monster.name} used ${sig.name} (-${drained} MP)!`);
      dmgMult = 1.1;
    } else if (sig.effect === 'double') {
      log.push(`[STRIKE] ${combat.monster.name} unleashed ${sig.name} (2x Hit)!`);
      dmgMult = 1.4;
    } else if (sig.effect === 'crit') {
      log.push(`[CRIT] ${combat.monster.name} lunged with ${sig.name}!`);
      dmgMult = 1.45;
    }
  }

  const mVariance = 0.88 + Math.random() * 0.24;
  let mDmg = Math.max(2, Math.round(combat.monster.atk * dmgMult * mVariance - derived.def * 0.55));
  let absorbed = 0;
  if (shield > 0) {
    absorbed = Math.min(shield, mDmg);
    shield -= absorbed;
    mDmg -= absorbed;
    if (absorbed > 0) {
      log.push(`[BLOCK] Shield absorbed ${absorbed} DMG`);
    }
  }

  pHp = Math.max(0, pHp - mDmg);
  log.push(`[ENEMY] ${combat.monster.name} dealt ${mDmg} DMG`);

  // Elemental DoT tick (Poison / Burn)
  if (status.poisonTurns > 0 && pHp > 0) {
    const pTick = Math.max(3, Math.round(derived.maxHp * 0.04));
    pHp = Math.max(0, pHp - pTick);
    status.poisonTurns -= 1;
    log.push(`[POISON] Venom dealt ${pTick} DMG`);
  }
  if (status.burnTurns > 0 && pHp > 0) {
    const bTick = Math.max(4, Math.round(derived.maxHp * 0.05));
    pHp = Math.max(0, pHp - bTick);
    status.burnTurns -= 1;
    log.push(`[BURN] Flames dealt ${bTick} DMG`);
  }
  if (status.chillTurns > 0) {
    status.chillTurns -= 1;
  }

  if (pHp <= 0) {
    // GDD Section 6: Lose 1% EXP of current level (no de-level, min 0), no gold/item loss,
    // instant auto-respawn at map spawn with 100% HP/MP and no invulnerability window.
    const expLoss = Math.floor(player.expToNext * 0.01);
    const nextExp = Math.max(0, player.exp - expLoss);
    log.push(`[DEFEAT] Lost ${expLoss} EXP (1%). Respawned at Solhaven Sanctuary with 100% HP/MP.`);
    return {
      nextPlayer: {
        ...player,
        exp: nextExp,
        hp: derived.maxHp,
        mp: derived.maxMp,
        pos: { q: 0, r: 0 },
      },
      nextCombat: {
        ...combat,
        monsterHp: mHp,
        monsterShield: mShield,
        playerShield: 0,
        playerStatus: { poisonTurns: 0, burnTurns: 0, chillTurns: 0 },
        outcome: 'defeat',
        log: log.slice(-14),
      },
      damageTaken: mDmg,
      absorbed,
    };
  }

  // Tide Oracle: +6% Max HP regen; Grove Archdruid: +5% HP & +5 MP regen
  const tideRegen =
    player.classId === 'tidecaller'
      ? Math.round(derived.maxHp * 0.06)
      : player.classId === 'druid'
      ? Math.round(derived.maxHp * 0.05)
      : 0;
  if (tideRegen > 0) {
    pHp = Math.min(derived.maxHp, pHp + tideRegen);
    if (player.classId === 'druid') {
      pMp = Math.min(derived.maxMp, pMp + 5);
      log.push(`[PASSIVE] Heart of the Living Wood restored +${tideRegen} HP & +5 MP`);
    } else {
      log.push(`[PASSIVE] Tidal Blessing restored +${tideRegen} HP`);
    }
  }
  const mpRegen = player.classId === 'arcanist' ? 10 : 4;

  return {
    nextPlayer: {
      ...player,
      hp: pHp,
      mp: Math.min(derived.maxMp, pMp + mpRegen),
    },
    nextCombat: {
      ...combat,
      monsterHp: mHp,
      monsterShield: mShield,
      turn: combat.turn + 1,
      playerShield: shield,
      playerStatus: status,
      log: log.slice(-14),
    },
    damageTaken: mDmg,
    absorbed,
  };
}

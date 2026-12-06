export type BiomeType = 'town' | 'plains' | 'forest' | 'tundra' | 'coast' | 'desert' | 'volcano';

export type HexFeature =
  | 'none'
  | 'town'
  | 'settlement'
  | 'monster'
  | 'resource'
  | 'dungeon'
  | 'waypoint'
  | 'landmark'
  | 'world_boss';

export type ClassId =
  | 'vanguard'
  | 'arcanist'
  | 'pathfinder'
  | 'runesmith'
  | 'pyromancer'
  | 'tidecaller'
  | 'shadowblade'
  | 'druid'
  | 'monk'
  | 'chronomancer'
  | 'valkyrie'
  | 'alchemist';

export type ElementType = 'Solar' | 'Frost' | 'Gale' | 'Earth' | 'Flame' | 'Tide' | 'Thunder' | 'Shadow';

export type OriginTraitId = 'blessed' | 'ironborn' | 'fortuned' | 'swiftblade';

export interface HeroAppearance {
  title: string;
  originTrait: OriginTraitId;
  dyeId: string;
  auraId: string;
  headgearId: string;
  wingsId: string;
}

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type CardTier = 'R' | 'SR' | 'SSR' | 'UR';

export interface GachaCard {
  id: string;
  code: string;
  setId: number;
  setName: string;
  name: string;
  nameTh: string;
  tier: CardTier;
  race: string;
  faction: string;
  icon: string;
  art?: string;
  artFilter?: string;
  monsterId?: string;
  lore: string;
  storyLink: string;
  bonusAtk: number;
  bonusDef: number;
  bonusHp: number;
  bonusCrit: number;
}

export interface OwnedCard {
  cardId: string;
  count: number;
  stars: number; // 1..5
}

export type EquipSlot = 'weapon' | 'armor' | 'ring' | 'necklace';

export type StoneElement = 'fire' | 'water' | 'wind' | 'earth';
export type StoneRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface ElementalStone {
  id: string;
  element: StoneElement;
  rarity: StoneRarity;
  name: string;
  usesLeft: number;
  maxUses: number;
  atkBonus: number;
  bonusStats: Partial<Stats>;
  value: number;
}

export interface StorageEntry {
  id: string;
  kind: 'item' | 'stone' | 'material';
  item?: Item;
  stone?: ElementalStone;
  materialId?: string;
  qty?: number; // max 99 for general items; 1 for equipment & stones
}

export interface PlayerMarketListing {
  id: string;
  kind: 'item' | 'stone';
  item?: Item;
  stone?: ElementalStone;
  price: number;
  referencePrice: number;
  listedAt: number;
}

export interface MailMessage {
  id: string;
  title: string;
  body: string;
  gold?: number;
  item?: Item;
  stone?: ElementalStone;
  createdAt: number;
  claimed: boolean;
}

export interface AxialCoord {
  q: number;
  r: number;
}

export interface Stats {
  str: number;
  int: number;
  agi: number;
  vit: number;
  dex: number;
  luk: number;
}

export interface Skill {
  id: string;
  name: string;
  nameTh: string;
  description: string;
  mpCost: number;
  unlockLevel: number;
  multiplier: number;
  scalingStat: keyof Stats;
  effect?: 'heal' | 'shield' | 'crit' | 'burn';
  cooldown: number;
}

export interface ClassDefinition {
  id: ClassId;
  name: string;
  nameTh: string;
  race: string;
  element: ElementType;
  passiveName: string;
  passiveDesc: string;
  faction: string;
  homeland: string;
  role: string;
  backstory: string;
  worldConnection: string;
  color: string;
  icon: string;
  baseStats: Stats;
  baseHp: number;
  baseMp: number;
  skills: Skill[];
}

export interface Item {
  id: string;
  name: string;
  slot: EquipSlot;
  rarity: Rarity;
  levelReq: number;
  enhanceLevel: number;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  critBonus: number;
  fixedStats?: Partial<Stats>;
  randomStats?: Partial<Stats>;
  imbuedStone?: ElementalStone | null;
  classReq?: ClassId;
  value: number;
  icon: string;
}

export interface MonsterSignatureSkill {
  name: string;
  effect: 'heal' | 'shield' | 'poison' | 'burn' | 'chill' | 'drain' | 'double' | 'crit';
  description: string;
}

export interface MonsterTemplate {
  id: string;
  name: string;
  nameTh: string;
  biome: BiomeType;
  element: ElementType;
  level: number;
  maxHp: number;
  atk: number;
  def: number;
  expReward: number;
  goldReward: number;
  isBoss?: boolean;
  isWorldBoss?: boolean;
  signatureSkill: MonsterSignatureSkill;
  icon: string;
}

export interface ResourceNode {
  id: string;
  name: string;
  nameTh: string;
  biome: BiomeType;
  goldValue: number;
  expValue: number;
  icon: string;
  cooldownUntil: number;
}

export interface HexTile {
  key: string;
  q: number;
  r: number;
  biome: BiomeType;
  feature: HexFeature;
  level: number;
  name?: string;
  monsterId?: string;
  resourceId?: string;
  settlementId?: string;
  discovered: boolean;
  visited?: boolean;
  waypointUnlocked?: boolean;
  landmarkDiscovered?: boolean;
  landmarkLore?: string;
  respawnAt?: number;
}

export type QuestType = 'kill' | 'gather' | 'explore' | 'boss' | 'liberate';

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  giver: string;
  levelReq: number;
  type: QuestType;
  targetId?: string; // monsterId, resourceId, or biome
  targetCount: number;
  rewardExp: number;
  rewardGold: number;
  rewardItemRarity?: Rarity;
  isMain?: boolean;
  classReq?: ClassId;
}

export interface ActiveQuest {
  questId: string;
  progress: number;
  completed: boolean;
  turnedIn: boolean;
}

export interface PlayerState {
  name: string;
  classId: ClassId;
  level: number;
  exp: number;
  expToNext: number;
  jobLevel?: number;
  jobExp?: number;
  jobExpToNext?: number;
  gold: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  statPoints: number;
  skillPoints?: number;
  skillLevels?: Record<string, number>;
  stats: Stats;
  pos: AxialCoord;
  equipment: Record<EquipSlot, Item | null>;
  inventory: Item[];
  elementalStones?: ElementalStone[];
  storageCapacity?: number;
  storageSlots?: Array<StorageEntry | null>;
  storageExpansions?: number;
  marketListings?: PlayerMarketListing[];
  marketSaleHistory?: Record<string, number[]>;
  mailbox?: MailMessage[];
  potions: {
    hp: number;
    mp: number;
  };
  materials: Record<string, number>;
  quests: ActiveQuest[];
  killsTotal: number;
  currentZone: number;
  highestUnlockedZone: number;
  clearedZones: number[];
  zoneBossSeals: Record<number, string[]>;
  liberatedSettlements?: Record<number, string[]>;
  settlementDailyUsed?: Record<string, string>;
  stamina: number;
  maxStamina: number;
  lastStaminaTick: number;
  lastDailyClaimDate: string;
  bossSealKeys?: number;
  dailyElixirsUsed?: number;
  dailyElixirDate?: string;
  expeditionDays?: number;
  partyMembers?: Array<{ id: string; name: string; classId: ClassId; level: number; role: string }>;
  guild?: {
    name: string;
    level: number;
    exp: number;
    membersCount: number;
    lastCheckInDate: string;
  } | null;
  appearance?: HeroAppearance;
  unlockedCosmetics?: string[];
  cards: Record<string, OwnedCard>;
  claimedCardSets?: string[];
  gachaTickets: number;
}

export interface RemotePlayer {
  id: string;
  name: string;
  classId: ClassId;
  level: number;
  pos: AxialCoord;
  activity: string;
  color: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  channel: 'world' | 'system' | 'loot' | 'combat';
  text: string;
  timestamp: number;
}

export interface CombatState {
  tileKey: string;
  monster: MonsterTemplate;
  monsterHp: number;
  monsterMaxHp: number;
  monsterShield: number;
  turn: number;
  playerShield: number;
  playerStatus: {
    poisonTurns: number;
    burnTurns: number;
    chillTurns: number;
  };
  skillCooldowns: Record<string, number>;
  autoBattle: boolean;
  log: string[];
  outcome: 'ongoing' | 'victory' | 'defeat';
  liberationSettlementId?: string;
  rewards?: {
    exp: number;
    gold: number;
    item?: Item;
    card?: GachaCard;
    cardIsNew?: boolean;
    enhanceCores?: number;
    leveledUp?: boolean;
    liberatedTownName?: string;
  };
}

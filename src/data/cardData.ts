import { CardTier, GachaCard, OwnedCard } from '../types/game';

export const CARD_TIER_META: Record<
  CardTier,
  { label: string; color: string; glow: string; bg: string; rate: number }
> = {
  R: {
    label: 'R',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    bg: 'linear-gradient(155deg, rgba(14,116,144,0.45), rgba(15,23,42,0.95))',
    rate: 0.58,
  },
  SR: {
    label: 'SR',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.5)',
    bg: 'linear-gradient(155deg, rgba(16,95,70,0.52), rgba(20,17,14,0.96))',
    rate: 0.28,
  },
  SSR: {
    label: 'SSR',
    color: '#eab308',
    glow: 'rgba(234, 179, 8, 0.6)',
    bg: 'linear-gradient(155deg, rgba(161,98,7,0.55), rgba(20,17,14,0.96))',
    rate: 0.11,
  },
  UR: {
    label: 'UR',
    color: '#ef4444',
    glow: 'rgba(220, 38, 38, 0.72)',
    bg: 'linear-gradient(155deg, rgba(153,27,27,0.62), rgba(24,14,12,0.96))',
    rate: 0.03,
  },
};

export interface CardSetMeta {
  id: number;
  name: string;
  faction: string;
  zoneHint: string;
}

export const CARD_SETS: CardSetMeta[] = [
  { id: 1, name: 'Set I: Sunlit Ilyria', faction: 'Solhaven & Emerald Plains', zoneHint: 'Zone 1 / Gacha' },
  { id: 2, name: 'Set II: Duskbound Frontier', faction: 'Beyond the Creeping Dusk', zoneHint: 'Zone 2+ / Gacha' },
  { id: 3, name: 'Set III: Starlight Horizon', faction: 'Silver Spire Conclave', zoneHint: 'Zone 3+ / Gacha' },
  { id: 4, name: 'Set IV: Dawnbreaker Chronicles', faction: 'Keepers of the First Lantern', zoneHint: 'Zone 4+ / Gacha' },
  { id: 5, name: 'Set V: Ironpeak Hearthforge', faction: 'Ironpeak Dwarven Guild', zoneHint: 'Cinderhearth / Gacha' },
  { id: 6, name: 'Set VI: Emerald Grove Wardens', faction: 'Sylvan Woodland Kin', zoneHint: 'Emerald Plains / Gacha' },
  { id: 7, name: 'Set VII: Order of the Radiant Sun', faction: 'Solhaven Sanctuary', zoneHint: 'Solhaven / Gacha' },
  { id: 8, name: 'Set VIII: Sunscorch Caravan Guild', faction: 'Saffron Oasis & Quarry', zoneHint: 'Sunscorch Wastes / Gacha' },
  { id: 9, name: 'Set IX: Caldera Dawnfire', faction: 'Emberstone & Ignis Vigil', zoneHint: 'Obsidian Caldera / Gacha' },
  { id: 10, name: 'Set X: Aeneas’s Living Legend', faction: 'Liberated Towns of Ilyria', zoneHint: 'Endless Horizons / Gacha' },
];

// Core 12 flagship cards (preserving exact IDs so existing player saves stay intact)
const CORE_CARDS: GachaCard[] = [
  {
    id: 'card_slime',
    code: '#0001',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Emerald Slime',
    nameTh: 'Emerald Slime',
    tier: 'R',
    race: 'Aether Elemental',
    faction: 'Wilds of Emerald Plains',
    icon: '',
    art: './assets/cards/card-slime.jpg',
    monsterId: 'slime',
    lore: 'Drops from Emerald Slime (Emerald Plains)',
    storyLink: 'Condensation of raw Aether shards spilled during the Shattering, haunting the ruins of the Sylvan Kin.',
    bonusAtk: 2,
    bonusDef: 2,
    bonusHp: 18,
    bonusCrit: 0,
  },
  {
    id: 'card_wolf',
    code: '#0002',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Timber Wolf',
    nameTh: 'Timber Wolf',
    tier: 'R',
    race: 'Wildblood Beast',
    faction: 'Tainted Pack',
    icon: '',
    art: './assets/cards/card-wolf.jpg',
    monsterId: 'wolf',
    lore: 'Drops from Timber Wolf (Emerald Plains)',
    storyLink: 'Once loyal hunting companions of the Sylvan Kin Pathfinders before Aether storms drove their packs feral.',
    bonusAtk: 4,
    bonusDef: 1,
    bonusHp: 12,
    bonusCrit: 1,
  },
  {
    id: 'card_goblin',
    code: '#0003',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Goblin Raider',
    nameTh: 'Goblin Raider',
    tier: 'R',
    race: 'Ashkin Goblin',
    faction: 'Ravine Scavengers',
    icon: '',
    art: './assets/cards/card-goblin.jpg',
    monsterId: 'goblin',
    lore: 'Drops from Goblin Raider (Emerald Plains)',
    storyLink: 'Driven north from the volcanic borderlands when Ignis awoke, now plundering Solhaven supply roads.',
    bonusAtk: 5,
    bonusDef: 2,
    bonusHp: 15,
    bonusCrit: 1,
  },
  {
    id: 'card_spider',
    code: '#0004',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Venom Weaver',
    nameTh: 'Venom Weaver',
    tier: 'SR',
    race: 'Shadow Arachnid',
    faction: 'Whispering Mire Brood',
    icon: '',
    art: './assets/cards/card-spider.jpg',
    monsterId: 'spider',
    lore: 'Drops from Venom Weaver (Whispering Mire)',
    storyLink: 'Mutated in the creeping gray mists that dimmed the Starwood trails outside Timberfall Village.',
    bonusAtk: 7,
    bonusDef: 2,
    bonusHp: 22,
    bonusCrit: 2,
  },
  {
    id: 'card_treant',
    code: '#0005',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Cursed Treant',
    nameTh: 'Cursed Treant',
    tier: 'SR',
    race: 'Elder Spiritwood',
    faction: 'Fallen Starwood',
    icon: '',
    art: './assets/cards/card-treant.jpg',
    monsterId: 'treant',
    lore: 'Drops from Cursed Treant (Whispering Mire)',
    storyLink: 'Ancient grove guardians planted by the Astral Elves, twisted by grief when the Ley-Spire collapsed.',
    bonusAtk: 4,
    bonusDef: 6,
    bonusHp: 45,
    bonusCrit: 0,
  },
  {
    id: 'card_stalker',
    code: '#0006',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Dune Stalker',
    nameTh: 'Dune Stalker',
    tier: 'SR',
    race: 'Solar Chitinoid',
    faction: 'Sunscorch Swarm',
    icon: '',
    art: './assets/cards/card-stalker.jpg',
    monsterId: 'stalker',
    lore: 'Drops from Dune Stalker (Sunscorch Wastes)',
    storyLink: 'Apex predators of the Sunscorch Wastes whose amber venom boils from buried Khaz-Aether ley-lines.',
    bonusAtk: 9,
    bonusDef: 3,
    bonusHp: 26,
    bonusCrit: 2,
  },
  {
    id: 'card_golem',
    code: '#0007',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Sunstone Golem',
    nameTh: 'Sunstone Golem',
    tier: 'SSR',
    race: 'Runic Construct',
    faction: 'Khaz-Aether Relic',
    icon: '',
    art: './assets/cards/card-golem.jpg',
    monsterId: 'golem',
    lore: 'Drops from Sunstone Golem (Sunscorch Wastes)',
    storyLink: 'Forged by Obsidian-Born Runesmiths for the Sun Dynasty, now bound to the undead Pharaoh’s will.',
    bonusAtk: 8,
    bonusDef: 10,
    bonusHp: 75,
    bonusCrit: 1,
  },
  {
    id: 'card_crypt_lord',
    code: '#0008',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Warden of Echoes',
    nameTh: 'Warden of Echoes',
    tier: 'SSR',
    race: 'Spectral Astral Elf',
    faction: 'Crypt of Echoes',
    icon: '',
    art: './assets/cards/card-crypt-lord.jpg',
    monsterId: 'crypt_lord',
    lore: 'Drops from Crypt of Echoes Boss',
    storyLink: 'Once the High Archivist of the Astral Elves; he sealed himself inside the Crypt to contain the Shattering’s echo.',
    bonusAtk: 14,
    bonusDef: 6,
    bonusHp: 60,
    bonusCrit: 3,
  },
  {
    id: 'card_pharaoh',
    code: '#0009',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Pharaoh Lich',
    nameTh: 'Pharaoh Lich',
    tier: 'SSR',
    race: 'Undead Sovereign',
    faction: 'Sunken Obelisk Dynasty',
    icon: '',
    art: './assets/cards/card-pharaoh.jpg',
    monsterId: 'pharaoh',
    lore: 'Drops from Sunken Obelisk Boss',
    storyLink: 'Betrayed his alliance with the Khaz-Aether Dwarves to siphon the Aether Core, turning his kingdom to dust.',
    bonusAtk: 16,
    bonusDef: 8,
    bonusHp: 70,
    bonusCrit: 3,
  },
  {
    id: 'card_drake',
    code: '#0010',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Magma Drake',
    nameTh: 'Magma Drake',
    tier: 'SSR',
    race: 'Obsidian Dragonkin',
    faction: 'Caldera Brood',
    icon: '',
    art: './assets/cards/card-drake.jpg',
    monsterId: 'drake',
    lore: 'Drops from Magma Drake (Obsidian Caldera)',
    storyLink: 'Lesser kin of Ignis awakened by the volcanic rift; their scales are prized by Solhaven’s Runesmiths.',
    bonusAtk: 18,
    bonusDef: 7,
    bonusHp: 65,
    bonusCrit: 3,
  },
  {
    id: 'card_solhaven_hero',
    code: '#0011',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Aether Vanguard',
    nameTh: 'Aether Vanguard',
    tier: 'UR',
    race: 'Solari Human',
    faction: 'Order of the Sun-Shield',
    icon: '',
    art: './assets/avatar-vanguard.jpg',
    lore: 'Legendary UR Card (Gacha / Last Boss)',
    storyLink: 'The First Grandmaster of Solhaven who held the southern gate alone to bind Ignis inside the Caldera.',
    bonusAtk: 24,
    bonusDef: 16,
    bonusHp: 130,
    bonusCrit: 4,
  },
  {
    id: 'card_ignis',
    code: '#0012',
    setId: 1,
    setName: CARD_SETS[0].name,
    name: 'Ignis, Obsidian Wyrm',
    nameTh: 'Ignis, Obsidian Wyrm',
    tier: 'UR',
    race: 'Primordial Elder Wyrm',
    faction: 'Harbinger of the Rift',
    icon: '',
    art: './assets/cards/card-ignis.jpg',
    monsterId: 'ignis_boss',
    lore: 'Legendary UR Card (Last Boss / Gacha)',
    storyLink: 'Former draconic Warden of the Aether Core, corrupted by Void Sovereign Malakor to trigger the Hex Shattering.',
    bonusAtk: 32,
    bonusDef: 14,
    bonusHp: 150,
    bonusCrit: 5,
  },
];

// Procedural lore-rich expansion generator up to 1,000 cards (10 Sets x 100 Cards)
const ARCHETYPES = [
  { base: 'Slime', race: 'Aether Elemental', art: './assets/cards/card-slime.jpg', verb: 'congealed from fractured ley-shards' },
  { base: 'Dire Wolf', race: 'Wildblood Beast', art: './assets/cards/card-wolf.jpg', verb: 'howling across shattered hex borders' },
  { base: 'Raider', race: 'Ashkin Goblin', art: './assets/cards/card-goblin.jpg', verb: 'scavenging fallen Aether relics' },
  { base: 'Arachnid', race: 'Shadow Arachnid', art: './assets/cards/card-spider.jpg', verb: 'weaving cursed silk through rift-mists' },
  { base: 'Treant', race: 'Elder Spiritwood', art: './assets/cards/card-treant.jpg', verb: 'rooted deep in ancient Starwood memory' },
  { base: 'Scorpion', race: 'Solar Chitinoid', art: './assets/cards/card-stalker.jpg', verb: 'stalking buried Sun Dynasty ruins' },
  { base: 'Golem', race: 'Runic Construct', art: './assets/cards/card-golem.jpg', verb: 'bound by forgotten Khaz-Aether glyphs' },
  { base: 'Warden', race: 'Spectral Astral Elf', art: './assets/cards/card-crypt-lord.jpg', verb: 'keeping vigil over the Echoing Crypts' },
  { base: 'Lich', race: 'Undead Sovereign', art: './assets/cards/card-pharaoh.jpg', verb: 'commanding golden necromantic storms' },
  { base: 'Drake', race: 'Obsidian Dragonkin', art: './assets/cards/card-drake.jpg', verb: 'soaring above rivers of molten obsidian' },
  { base: 'Wyrm', race: 'Primordial Elder Wyrm', art: './assets/cards/card-ignis.jpg', verb: 'echoing Ignis’s ancient draconic roar' },
  { base: 'Vanguard', race: 'Solari Human', art: './assets/avatar-vanguard.jpg', verb: 'sworn to defend the banners of Solhaven' },
  { base: 'Arcanist', race: 'Astral Elf (Vael’thari)', art: './assets/avatar-arcanist.jpg', verb: 'channeling starlight from the fallen Spire' },
  { base: 'Pathfinder', race: 'Sylvan Kin (Wildblood)', art: './assets/avatar-pathfinder.jpg', verb: 'tracking corrupted prey across the wilds' },
  { base: 'Runesmith', race: 'Obsidian-Born Dwarf', art: './assets/avatar-runesmith.jpg', verb: 'tempering Aether-steel in volcanic fire' },
  { base: 'Greatsword Relic', race: 'Forged Artifact', art: './assets/item-sword.jpg', verb: 'tempered during the First Siege of Solhaven' },
  { base: 'Astral Staff', race: 'Arcane Artifact', art: './assets/item-staff.jpg', verb: 'crowned with a shard of the original Aether Core' },
  { base: 'Spirit Longbow', race: 'Sylvan Artifact', art: './assets/item-bow.jpg', verb: 'strung with luminous wind-threads of the Plains' },
  { base: 'Forge Warhammer', race: 'Khaz-Aether Artifact', art: './assets/item-hammer.jpg', verb: 'inscribed with wyrm-shattering dwarf runes' },
  { base: 'Aegis Plate', race: 'Citadel Relic', art: './assets/item-armor.jpg', verb: 'worn by champions who braved the Endless Rift' },
];

const PREFIXES_BY_SET: string[][] = [
  ['Verdant', 'Solhaven', 'Aether', 'Wild', 'Mist', 'Sunlit', 'Iron', 'Dawn', 'Meadow', 'Citadel'],
  ['Voidborn', 'Malakor’s', 'Null', 'Abyssal', 'Rift', 'Ebon', 'Hollow', 'Shadow', 'Fractured', 'Dread'],
  ['Astral', 'Starlit', 'Celestial', 'Nebula', 'Lunar', 'Comet', 'Ethereal', 'Twilight', 'Cosmic', 'Vael’thari'],
  ['Chronos', 'Temporal', 'Epoch', 'Shattered', 'Hourglass', 'Eternal', 'Paradox', 'Timeless', 'Aeon', 'Rift-Torn'],
  ['Khaz-Aether', 'Runeforged', 'Molten', 'Anvil', 'Obsidian', 'Deepforge', 'Gilded', 'Ironbound', 'Cinder', 'Titan'],
  ['Sylvan', 'Grove', 'Gale', 'Thorn', 'Emerald', 'Feral', 'Spirit', 'Canopy', 'Wildblood', 'Briar'],
  ['Solari', 'Radiant', 'Vanguard', 'Bastion', 'Oathbound', 'Golden', 'Valor', 'Templar', 'Aegis', 'Crown'],
  ['Pharaoh’s', 'Sunscorch', 'Obelisk', 'Mirage', 'Dune', 'Sarcophagus', 'Lapis', 'Solar', 'Tomb', 'Scarab'],
  ['Caldera', 'Ignis’s', 'Magma', 'Brimstone', 'Pyroclast', 'Ashscale', 'Infernal', 'Volcanic', 'Scorched', 'Wyrmfire'],
  ['Apotheosis', 'Mythic', 'Awakened', 'Eclipse', 'Primordial', 'Sovereign', 'Omega', 'Transcendent', 'Godslayer', 'Infinity'],
];

const EDITION_FILTERS = [
  undefined,
  'hue-rotate(24deg) saturate(1.18)',
  'hue-rotate(-28deg) contrast(1.08)',
  'hue-rotate(155deg) saturate(1.12)',
  'sepia(0.28) saturate(1.35) contrast(1.06)',
  'hue-rotate(-65deg) brightness(1.05)',
];

function buildFullThousandCards(): GachaCard[] {
  const list: GachaCard[] = [...CORE_CARDS];

  for (let idx = CORE_CARDS.length + 1; idx <= 1000; idx++) {
    const setIndex = Math.floor((idx - 1) / 100); // 0..9
    const setMeta = CARD_SETS[setIndex];
    const localNum = (idx - 1) % 100; // 0..99

    // Tier distribution per 100-card set: 3 UR, 11 SSR, 28 SR, 58 R
    let tier: CardTier = 'R';
    if (localNum >= 97) tier = 'UR';
    else if (localNum >= 86) tier = 'SSR';
    else if (localNum >= 58) tier = 'SR';

    const arch = ARCHETYPES[(idx * 7 + setIndex * 3) % ARCHETYPES.length];
    const prefixes = PREFIXES_BY_SET[setIndex];
    const prefix = prefixes[(idx + Math.floor(localNum / 10)) % prefixes.length];
    const rankSuffix =
      tier === 'UR' ? ' Sovereign' : tier === 'SSR' ? ' Champion' : tier === 'SR' ? ' Elite' : '';

    const tierScale = tier === 'UR' ? 4.5 : tier === 'SSR' ? 2.6 : tier === 'SR' ? 1.5 : 1.0;
    const setScale = 1 + setIndex * 0.14;
    const mult = tierScale * setScale;

    const code = `#${String(idx).padStart(4, '0')}`;
    const name = `${prefix} ${arch.base}${rankSuffix}`;

    list.push({
      id: `card_${String(idx).padStart(4, '0')}`,
      code,
      setId: setMeta.id,
      setName: setMeta.name,
      name,
      nameTh: name,
      tier,
      race: arch.race,
      faction: setMeta.faction,
      icon: '',
      art: arch.art,
      artFilter: EDITION_FILTERS[(setIndex + localNum) % EDITION_FILTERS.length],
      lore: `Found in ${setMeta.zoneHint}`,
      storyLink: `A ${tier}-tier ${arch.race} of ${setMeta.faction}, ${arch.verb} during the age of ${setMeta.name.replace(/^Set [IVX]+: /, '')}.`,
      bonusAtk: Math.max(1, Math.round((2 + (idx % 4)) * mult)),
      bonusDef: Math.max(1, Math.round((1 + ((idx + 1) % 3)) * mult)),
      bonusHp: Math.max(8, Math.round((10 + (idx % 6) * 2) * mult)),
      bonusCrit: tier === 'UR' ? 3 : tier === 'SSR' ? 2 : tier === 'SR' ? 1 : 0,
    });
  }

  return list;
}

export const GACHA_CARDS: GachaCard[] = buildFullThousandCards();

export const CARD_BY_ID: Record<string, GachaCard> = Object.fromEntries(
  GACHA_CARDS.map((c) => [c.id, c])
);

const CARDS_BY_TIER: Record<CardTier, GachaCard[]> = {
  R: GACHA_CARDS.filter((c) => c.tier === 'R'),
  SR: GACHA_CARDS.filter((c) => c.tier === 'SR'),
  SSR: GACHA_CARDS.filter((c) => c.tier === 'SSR'),
  UR: GACHA_CARDS.filter((c) => c.tier === 'UR'),
};

export function starsFromCount(count: number): number {
  if (count >= 10) return 5;
  if (count >= 6) return 4;
  if (count >= 3) return 3;
  if (count >= 2) return 2;
  return 1;
}

export function addCardToCollection(
  cards: Record<string, OwnedCard>,
  cardId: string
): { nextCards: Record<string, OwnedCard>; isNew: boolean; leveledStar: boolean; owned: OwnedCard } {
  const existing = cards[cardId];
  const nextCount = (existing?.count ?? 0) + 1;
  const nextStars = starsFromCount(nextCount);
  const owned: OwnedCard = { cardId, count: nextCount, stars: nextStars };
  return {
    nextCards: { ...cards, [cardId]: owned },
    isNew: !existing,
    leveledStar: Boolean(existing && nextStars > existing.stars),
    owned,
  };
}

export interface CardCollectionSetDef {
  id: string;
  name: string;
  category: 'Biome Bestiary' | 'Boss Pantheon' | 'Heroic Legends' | 'Codex Milestone' | 'Star Ascension';
  description: string;
  requiredCardIds?: string[];
  requiredUniqueCount?: number;
  requiredSsrPlusCount?: number;
  requiredTotalStars?: number;
  bonus: {
    atk: number;
    def: number;
    hp: number;
    crit: number;
    goldPct?: number;
    expPct?: number;
    skillDmgPct?: number;
  };
  claimReward: {
    gold: number;
    tickets: number;
    title: string;
  };
}

export const CARD_COLLECTION_SETS: CardCollectionSetDef[] = [
  {
    id: 'set_emerald_meadow',
    name: 'Emerald Meadow Bestiary',
    category: 'Biome Bestiary',
    description: 'Collect the three foundational creatures of the sunlit Emerald Plains.',
    requiredCardIds: ['card_slime', 'card_wolf', 'card_goblin'],
    bonus: { atk: 12, def: 6, hp: 60, crit: 2, goldPct: 10 },
    claimReward: { gold: 300, tickets: 1, title: 'Meadow Warden' },
  },
  {
    id: 'set_whispering_mire',
    name: 'Whispering Mire Coven',
    category: 'Biome Bestiary',
    description: 'Record the shadowed beasts and ancient guardian of the Whispering Mire.',
    requiredCardIds: ['card_spider', 'card_treant', 'card_crypt_lord'],
    bonus: { atk: 18, def: 10, hp: 90, crit: 4, skillDmgPct: 8 },
    claimReward: { gold: 550, tickets: 2, title: 'Mire Purifier' },
  },
  {
    id: 'set_sunscorch_dynasty',
    name: 'Sunscorch Dynasty Relics',
    category: 'Biome Bestiary',
    description: 'Unveil the desert stalkers, living golems, and sovereign of the Sunscorch Wastes.',
    requiredCardIds: ['card_stalker', 'card_golem', 'card_pharaoh'],
    bonus: { atk: 24, def: 14, hp: 130, crit: 4, expPct: 15 },
    claimReward: { gold: 900, tickets: 2, title: 'Sunstone Scholar' },
  },
  {
    id: 'set_obsidian_wyrms',
    name: 'Obsidian Caldera Wyrms',
    category: 'Boss Pantheon',
    description: 'Capture the chronicles of the drakes and Ignis, the Obsidian Wyrm.',
    requiredCardIds: ['card_drake', 'card_ignis'],
    bonus: { atk: 36, def: 18, hp: 160, crit: 6, skillDmgPct: 12 },
    claimReward: { gold: 1500, tickets: 3, title: 'Wyrmbreaker' },
  },
  {
    id: 'set_radiant_vanguard',
    name: 'Radiant Vanguard Legends',
    category: 'Heroic Legends',
    description: 'Unite Grandmaster Aether Vanguard (#0011) with any 3 SSR/UR Chronicle Cards.',
    requiredCardIds: ['card_solhaven_hero'],
    requiredSsrPlusCount: 3,
    bonus: { atk: 28, def: 20, hp: 180, crit: 5, skillDmgPct: 14 },
    claimReward: { gold: 1800, tickets: 3, title: 'Heir of Solhaven' },
  },
  {
    id: 'set_codex_10',
    name: 'Apprentice Archivist',
    category: 'Codex Milestone',
    description: 'Discover any 10 unique Dawnlight Chronicle Cards across Ilyria.',
    requiredUniqueCount: 10,
    bonus: { atk: 10, def: 8, hp: 80, crit: 2, expPct: 10 },
    claimReward: { gold: 400, tickets: 2, title: 'Chronicle Seeker' },
  },
  {
    id: 'set_codex_30',
    name: 'Grand Chronicler',
    category: 'Codex Milestone',
    description: 'Discover any 30 unique Chronicle Cards across the 10 Expansions.',
    requiredUniqueCount: 30,
    bonus: { atk: 26, def: 18, hp: 220, crit: 5, goldPct: 15, skillDmgPct: 10 },
    claimReward: { gold: 1200, tickets: 5, title: 'Grand Chronicler' },
  },
  {
    id: 'set_stars_25',
    name: 'Starlight Ascendant',
    category: 'Star Ascension',
    description: 'Accumulate 25 total Card Stars by collecting duplicates and ranking up cards.',
    requiredTotalStars: 25,
    bonus: { atk: 22, def: 14, hp: 150, crit: 6, skillDmgPct: 15 },
    claimReward: { gold: 1000, tickets: 4, title: 'Starlight Collector' },
  },
];

export interface CardSetProgress {
  set: CardCollectionSetDef;
  current: number;
  target: number;
  completed: boolean;
}

export function evaluateCardSets(cards: Record<string, OwnedCard>): CardSetProgress[] {
  const ownedList = Object.values(cards || {});
  const uniqueCount = ownedList.length;
  const totalStars = ownedList.reduce((sum, o) => sum + o.stars, 0);
  const ssrPlusCount = ownedList.filter((o) => {
    const def = CARD_BY_ID[o.cardId];
    return def && (def.tier === 'SSR' || def.tier === 'UR');
  }).length;

  return CARD_COLLECTION_SETS.map((set) => {
    if (set.requiredCardIds && set.requiredSsrPlusCount) {
      const reqOwned = set.requiredCardIds.filter((id) => Boolean(cards?.[id])).length;
      const ssrPart = Math.min(set.requiredSsrPlusCount, ssrPlusCount);
      const target = set.requiredCardIds.length + set.requiredSsrPlusCount;
      const current = reqOwned + ssrPart;
      return { set, current, target, completed: reqOwned === set.requiredCardIds.length && ssrPlusCount >= set.requiredSsrPlusCount };
    }
    if (set.requiredCardIds) {
      const current = set.requiredCardIds.filter((id) => Boolean(cards?.[id])).length;
      const target = set.requiredCardIds.length;
      return { set, current, target, completed: current >= target };
    }
    if (set.requiredUniqueCount) {
      const target = set.requiredUniqueCount;
      const current = Math.min(target, uniqueCount);
      return { set, current, target, completed: uniqueCount >= target };
    }
    if (set.requiredTotalStars) {
      const target = set.requiredTotalStars;
      const current = Math.min(target, totalStars);
      return { set, current, target, completed: totalStars >= target };
    }
    return { set, current: 0, target: 1, completed: false };
  });
}

export function computeCardCollectionBonus(cards: Record<string, OwnedCard>): {
  atk: number;
  def: number;
  hp: number;
  crit: number;
  goldPct: number;
  expPct: number;
  skillDmgPct: number;
  completedSetCount: number;
} {
  let atk = 0;
  let def = 0;
  let hp = 0;
  let crit = 0;
  let goldPct = 0;
  let expPct = 0;
  let skillDmgPct = 0;

  for (const owned of Object.values(cards || {})) {
    const defCard = CARD_BY_ID[owned.cardId];
    if (!defCard) continue;
    const starMult = 1 + (owned.stars - 1) * 0.45;
    atk += Math.round(defCard.bonusAtk * starMult);
    def += Math.round(defCard.bonusDef * starMult);
    hp += Math.round(defCard.bonusHp * starMult);
    crit += Math.round(defCard.bonusCrit * (1 + (owned.stars - 1) * 0.25));
  }

  const sets = evaluateCardSets(cards);
  let completedSetCount = 0;
  for (const prog of sets) {
    if (!prog.completed) continue;
    completedSetCount += 1;
    atk += prog.set.bonus.atk;
    def += prog.set.bonus.def;
    hp += prog.set.bonus.hp;
    crit += prog.set.bonus.crit;
    goldPct += prog.set.bonus.goldPct ?? 0;
    expPct += prog.set.bonus.expPct ?? 0;
    skillDmgPct += prog.set.bonus.skillDmgPct ?? 0;
  }

  return { atk, def, hp, crit, goldPct, expPct, skillDmgPct, completedSetCount };
}

export function rollMonsterCardDrop(monsterId: string, isBoss?: boolean, isWorldBoss?: boolean): GachaCard | undefined {
  const chance = isWorldBoss ? 1.0 : isBoss ? 0.65 : 0.34;
  if (Math.random() > chance) return undefined;
  // 60% chance for signature monster card, 40% chance for a surprise card from the 1,000-card Codex!
  if (Math.random() < 0.6) {
    const direct = CORE_CARDS.find((c) => c.monsterId === monsterId);
    if (direct) return direct;
  }
  return rollGachaCard(Boolean(isBoss));
}

export function rollGachaCard(guaranteeSRPlus = false): GachaCard {
  const r = Math.random();
  let tier: CardTier = 'R';
  if (guaranteeSRPlus) {
    if (r < 0.12) tier = 'UR';
    else if (r < 0.42) tier = 'SSR';
    else tier = 'SR';
  } else {
    if (r < CARD_TIER_META.UR.rate) tier = 'UR';
    else if (r < CARD_TIER_META.UR.rate + CARD_TIER_META.SSR.rate) tier = 'SSR';
    else if (r < CARD_TIER_META.UR.rate + CARD_TIER_META.SSR.rate + CARD_TIER_META.SR.rate) tier = 'SR';
    else tier = 'R';
  }

  const pool = CARDS_BY_TIER[tier];
  return pool[Math.floor(Math.random() * pool.length)] ?? GACHA_CARDS[0];
}

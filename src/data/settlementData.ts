import { AxialCoord, BiomeType, Rarity } from '../types/game';

export interface SettlementShopItem {
  id: string;
  label: string;
  desc: string;
  price: number;
  kind: 'potion_hp' | 'potion_mp' | 'material' | 'ticket' | 'gear' | 'daily_stamina';
  qty?: number;
  materialId?: string;
  gearRarity?: Rarity;
  staminaAmount?: number;
}

export interface SettlementBonus {
  atkPct?: number;
  defPct?: number;
  hp?: number;
  crit?: number;
  expPct?: number;
  goldPct?: number;
  skillDmgPct?: number;
}

export interface SettlementDefinition {
  id: string;
  name: string;
  shortName: string;
  category: string;
  biome: BiomeType;
  coord: AxialCoord;
  level: number;
  guardianMonsterId: string;
  guardianName: string;
  guardianTitle: string;
  guardianQuote: string;
  npcName: string;
  npcRole: string;
  shroudedStory: string;
  liberatedStory: string;
  blessingName: string;
  blessingDesc: string;
  bonus: SettlementBonus;
  liberationReward: {
    exp: number;
    gold: number;
    tickets: number;
  };
  shopItems: SettlementShopItem[];
}

export const ANCIENT_SETTLEMENTS: SettlementDefinition[] = [
  // ================= 1. EMERALD PLAINS =================
  {
    id: 'oakhaven_windmills',
    name: 'Oakhaven Windmills',
    shortName: 'OAKHAVEN',
    category: 'Windmill Fields',
    biome: 'plains',
    coord: { q: 2, r: -1 },
    level: 3,
    guardianMonsterId: 'wolf',
    guardianName: 'Dusk-Frenzied Millhound',
    guardianTitle: 'Scourge of the Grain Road',
    guardianQuote:
      'The sails have stopped turning and the millers hide behind bolted doors. Turn back, traveler—these fields belong to the Dusk!',
    npcName: 'Miller Bram',
    npcRole: 'Master Grain-Keeper',
    shroudedStory:
      'The wooden windmill sails stand motionless beneath a chill gray haze. Families huddle inside the granary while a Dusk-agitated hound stalks the wheat fields.',
    liberatedStory:
      'Golden wheat sways in the morning breeze once more as the great sails creak back to life! Bakers hand warm loaves to passing adventurers along the sunlit road.',
    blessingName: 'Harvest Wind Blessing',
    blessingDesc: '+4% EXP from all battles and +25 Max HP.',
    bonus: { expPct: 4, hp: 25 },
    liberationReward: { exp: 140, gold: 150, tickets: 1 },
    shopItems: [
      {
        id: 'oakhaven_bread',
        label: 'Warm Harvest Loaf (HP Potion x2)',
        desc: 'Freshly baked provisions from the reopened mill.',
        price: 40,
        kind: 'potion_hp',
        qty: 2,
      },
      {
        id: 'oakhaven_herbs',
        label: 'Sunlit Aether Herb x3',
        desc: 'Hand-picked along the golden wheat ridges.',
        price: 65,
        kind: 'material',
        materialId: 'herb',
        qty: 3,
      },
    ],
  },
  {
    id: 'aurelia_trade_quarter',
    name: 'Aurelia Trade Quarter',
    shortName: 'AURELIA',
    category: 'Ancient Trade Quarter',
    biome: 'plains',
    coord: { q: -1, r: 2 },
    level: 5,
    guardianMonsterId: 'goblin',
    guardianName: 'Dusk-Toll Brigand Chief',
    guardianTitle: 'Plunderer of the Southern Arch',
    guardianQuote:
      'No caravan passes the stone arcade without paying tribute to the Dusk! Drop your coin purse or draw steel!',
    npcName: 'Guildmistress Clara',
    npcRole: 'Aurelia Market Steward',
    shroudedStory:
      'Stall awnings hang torn across the cobbled square. Brigands emboldened by the Creeping Dusk hold the market gate, starving Solhaven’s southern trade route.',
    liberatedStory:
      'Lanterns glow along every limestone arch as merchants ring morning bells and roll out bright linen canopies. Laughter and bargaining echo across the square again.',
    blessingName: 'Merchant’s Ledger',
    blessingDesc: '+6% Gold from all battles and +3% ATK.',
    bonus: { goldPct: 6, atkPct: 3 },
    liberationReward: { exp: 210, gold: 240, tickets: 1 },
    shopItems: [
      {
        id: 'aurelia_ticket',
        label: 'Aurelia Chronicle Ticket x1',
        desc: 'Discounted Summon Ticket traded by traveling bookbinders.',
        price: 95,
        kind: 'ticket',
        qty: 1,
      },
      {
        id: 'aurelia_crate',
        label: 'Guild Merchant Relic (Rare)',
        desc: 'Guaranteed Rare gear inspected by Aurelia’s appraisers.',
        price: 210,
        kind: 'gear',
        gearRarity: 'rare',
      },
    ],
  },

  // ================= 2. WHISPERING MIRE =================
  {
    id: 'timberfall_village',
    name: 'Timberfall Village',
    shortName: 'TIMBERFALL',
    category: 'Logging Village',
    biome: 'forest',
    coord: { q: -3, r: 2 },
    level: 8,
    guardianMonsterId: 'spider',
    guardianName: 'Gloom-Silk Broodmother',
    guardianTitle: 'Weaver of the Silenced Sawmills',
    guardianQuote:
      'Axes fell silent when the gray mist rolled under the pines. Step into my web, little lantern-bearer!',
    npcName: 'Forester Rowan',
    npcRole: 'Timberfall Sawmaster',
    shroudedStory:
      'Thick mist drapes the water-powered sawmills and log cottages. Giant arachnids have spun gloomy silk across the timber bridge.',
    liberatedStory:
      'The scent of fresh pine and warm hearth-smoke fills the clearing! Woodcutters wave from the rebuilt bridge and supply sturdy Moonwood for Ilyria’s artisans.',
    blessingName: 'Heartwood Resilience',
    blessingDesc: '+4% DEF and +35 Max HP.',
    bonus: { defPct: 4, hp: 35 },
    liberationReward: { exp: 340, gold: 320, tickets: 1 },
    shopItems: [
      {
        id: 'timberfall_wood',
        label: 'Seasoned Moonwood Timber x4',
        desc: 'Fine lumber cut from fallen sunlit boughs for the Relic Forge.',
        price: 150,
        kind: 'material',
        materialId: 'moonwood',
        qty: 4,
      },
      {
        id: 'timberfall_copper',
        label: 'Sawmill Copper Ingots x4',
        desc: 'Salvaged fittings from the restored millworks.',
        price: 110,
        kind: 'material',
        materialId: 'copper',
        qty: 4,
      },
    ],
  },
  {
    id: 'verdant_apothecary',
    name: 'Verdant Apothecary Shrine',
    shortName: 'APOTHECARY',
    category: 'Herbal Sanctuary',
    biome: 'forest',
    coord: { q: -4, r: -1 },
    level: 10,
    guardianMonsterId: 'treant',
    guardianName: 'Blighted Root-Warden',
    guardianTitle: 'Sorrow of the Herb Gardens',
    guardianQuote:
      'The Dusk withered every petal we tended... Why do you still bring light to a grieving wood?',
    npcName: 'Sister Evelyn',
    npcRole: 'Keeper of the Herb Terrace',
    shroudedStory:
      'Stone mortar bowls lie overturned beside dried herb terraces. An ancient grove guardian twisted by grief blocks the shrine’s spring.',
    liberatedStory:
      'Sunbeams pierce the mossy arches once more! Aromatic steam rises from bronze cauldrons as herbalists brew soothing tonics for every passing fellowship.',
    blessingName: 'Shrine Vitality',
    blessingDesc: '+50 Max HP and +3% DEF.',
    bonus: { hp: 50, defPct: 3 },
    liberationReward: { exp: 460, gold: 390, tickets: 1 },
    shopItems: [
      {
        id: 'apothecary_tea',
        label: 'Daily Sunleaf Infusion (+20 STA)',
        desc: 'Once per day: soothing herbal draught restoring +20 Stamina & Full HP.',
        price: 35,
        kind: 'daily_stamina',
        staminaAmount: 20,
      },
      {
        id: 'apothecary_mp',
        label: 'Star-Dew MP Draught x3',
        desc: 'Distilled at the shrine’s clear spring.',
        price: 50,
        kind: 'potion_mp',
        qty: 3,
      },
    ],
  },

  // ================= 3. FROSTSPIRE TUNDRA =================
  {
    id: 'frosthook_hamlet',
    name: 'Frosthook Fishing Hamlet',
    shortName: 'FROSTHOOK',
    category: 'Ice-Fishing Hamlet',
    biome: 'tundra',
    coord: { q: -1, r: -4 },
    level: 10,
    guardianMonsterId: 'yeti',
    guardianName: 'Glacier-Dusk Prowler',
    guardianTitle: 'Terror of the Frozen Pier',
    guardianQuote:
      'The lake has frozen black under the Dusk! No lantern or fishing line survives this blizzard!',
    npcName: 'Captain Torvald',
    npcRole: 'Ice-Harbor Elder',
    shroudedStory:
      'Snowdrifts bury the wooden sleds and ice-fishing huts around the blue glacier lake. A ferocious prowler drives villagers away from their frozen piers.',
    liberatedStory:
      'Warm orange hearth-lights glow from every timber cabin! Fishers haul silver glacier trout across the sunlit ice and share hot broth with travelers.',
    blessingName: 'Northwind Steadiness',
    blessingDesc: '+4% ATK and +2% Crit Chance.',
    bonus: { atkPct: 4, crit: 2 },
    liberationReward: { exp: 480, gold: 410, tickets: 1 },
    shopItems: [
      {
        id: 'frosthook_shards',
        label: 'Glacial Shard Bundle x4',
        desc: 'Harvested from beneath the clear northern ice shelf.',
        price: 210,
        kind: 'material',
        materialId: 'frost_crystal',
        qty: 4,
      },
      {
        id: 'frosthook_stew',
        label: 'Daily Fisher’s Chowder (+20 STA)',
        desc: 'Once per day: hearty northern broth restoring +20 Stamina & Full HP.',
        price: 40,
        kind: 'daily_stamina',
        staminaAmount: 20,
      },
    ],
  },
  {
    id: 'starlight_archive',
    name: 'Starlight Archive',
    shortName: 'ARCHIVE',
    category: 'Ancient Library',
    biome: 'tundra',
    coord: { q: 1, r: -5 },
    level: 12,
    guardianMonsterId: 'ice_wraith',
    guardianName: 'Ash-Veil Archivist',
    guardianTitle: 'Shade of Forgotten Volumes',
    guardianQuote:
      'History ends in twilight. Close the doors and leave these scrolls to the frost!',
    npcName: 'Curator Soren',
    npcRole: 'High Scribe of Ilyria',
    shroudedStory:
      'Frost clings to the marble dome of Ilyria’s oldest library. A sorrowful wraith haunts the reading halls, keeping scholars from the Dawnlight Chronicles.',
    liberatedStory:
      'Crystal skylights flood the cedar bookshelves with crisp morning sun! Scholars reopen the archive, inspiring travelers with ancient martial and arcane wisdom.',
    blessingName: 'Scholar’s Insight',
    blessingDesc: '+6% EXP and +5% Skill DMG.',
    bonus: { expPct: 6, skillDmgPct: 5 },
    liberationReward: { exp: 620, gold: 490, tickets: 2 },
    shopItems: [
      {
        id: 'archive_ticket',
        label: 'Archival Summon Ticket x2',
        desc: 'Rare Chronicle plates preserved in the restored vaults.',
        price: 185,
        kind: 'ticket',
        qty: 2,
      },
      {
        id: 'archive_mp',
        label: 'Clarity Elixir (MP Potion x4)',
        desc: 'Refined by the Archive’s alchemical scribes.',
        price: 65,
        kind: 'potion_mp',
        qty: 4,
      },
    ],
  },

  // ================= 4. SHATTERED COAST & SEA =================
  {
    id: 'sapphire_harbor',
    name: 'Sapphire Harbor',
    shortName: 'SAPPHIRE',
    category: 'Ancient Port City',
    biome: 'coast',
    coord: { q: -4, r: 4 },
    level: 12,
    guardianMonsterId: 'siren',
    guardianName: 'Dusk-Tide Enchantress',
    guardianTitle: 'Singer of the Darkened Quay',
    guardianQuote:
      'The lighthouse is cold and the galleons sleep beneath the fog. Come listen to the twilight tide!',
    npcName: 'Harbormaster Nikos',
    npcRole: 'Keeper of the Quays',
    shroudedStory:
      'Fishing skiffs bob silently against darkened stone piers while an eerie fog smothers the harbor beacon.',
    liberatedStory:
      'White sails unfurl across sparkling turquoise water! Brass harbor bells chime as spice ships, pearl divers, and cheerful sailors bring the waterfront alive.',
    blessingName: 'Fair-Wind Commerce',
    blessingDesc: '+7% Gold and +3% Crit Chance.',
    bonus: { goldPct: 7, crit: 3 },
    liberationReward: { exp: 640, gold: 560, tickets: 1 },
    shopItems: [
      {
        id: 'sapphire_pearls',
        label: 'Abyssal Pearl Parcel x4',
        desc: 'Brought ashore by Sapphire Harbor’s free divers.',
        price: 250,
        kind: 'material',
        materialId: 'sea_pearl',
        qty: 4,
      },
      {
        id: 'sapphire_ticket',
        label: 'Sailor’s Chronicle Ticket x1',
        desc: 'A treasured card plate traded from distant islands.',
        price: 95,
        kind: 'ticket',
        qty: 1,
      },
    ],
  },
  {
    id: 'aqueduct_bastion',
    name: 'Aqueduct Bastion',
    shortName: 'AQUEDUCT',
    category: 'Aqueduct Fortress',
    biome: 'coast',
    coord: { q: -2, r: 6 },
    level: 15,
    guardianMonsterId: 'sea_drake',
    guardianName: 'Storm-Shroud Reef Drake',
    guardianTitle: 'Breaker of the Sea Arches',
    guardianQuote:
      'The stone arches groan beneath my waves! Your little bridge to the dawn ends here!',
    npcName: 'Engineer Callista',
    npcRole: 'Chief Aqueduct Warden',
    shroudedStory:
      'Salt-spray and creeping fog choke the colossal stone arches that carry fresh water from the coast toward the southern valleys.',
    liberatedStory:
      'Sunlit water rushes cleanly along the gleaming marble aqueduct! Sentries raise gold-and-emerald standards over the fortress arches.',
    blessingName: 'Aqueduct Bulwark',
    blessingDesc: '+5% DEF and +55 Max HP.',
    bonus: { defPct: 5, hp: 55 },
    liberationReward: { exp: 840, gold: 680, tickets: 2 },
    shopItems: [
      {
        id: 'aqueduct_gear',
        label: 'Bastion Forged Relic (Epic)',
        desc: 'Guaranteed Epic armor or weapon forged for coastal defenders.',
        price: 490,
        kind: 'gear',
        gearRarity: 'epic',
      },
      {
        id: 'aqueduct_spring',
        label: 'Daily Pure Aqueduct Draught (+25 STA)',
        desc: 'Once per day: crystal spring water restoring +25 Stamina & Full HP/MP.',
        price: 45,
        kind: 'daily_stamina',
        staminaAmount: 25,
      },
    ],
  },

  // ================= 5. SUNSCORCH WASTES =================
  {
    id: 'saffron_oasis',
    name: 'Saffron Caravan Oasis',
    shortName: 'SAFFRON',
    category: 'Caravan Oasis',
    biome: 'desert',
    coord: { q: 3, r: 1 },
    level: 15,
    guardianMonsterId: 'stalker',
    guardianName: 'Dusk-Sand Ravager',
    guardianTitle: 'Stalker of the Palm Wells',
    guardianQuote:
      'No caravan drinks from these palms while the Dusk claims the dunes!',
    npcName: 'Caravan Master Tariq',
    npcRole: 'Prince of the Spice Road',
    shroudedStory:
      'Silk tents sag in the ash-tinted desert wind as stranded merchants guard the last palm-ringed spring from encroaching beasts.',
    liberatedStory:
      'Lantern strings sway between date palms while music, saffron tea, and bustling spice caravans turn the desert oasis into a jewel of warmth!',
    blessingName: 'Oasis Hospitality',
    blessingDesc: '+6% Gold and +5% EXP.',
    bonus: { goldPct: 6, expPct: 5 },
    liberationReward: { exp: 860, gold: 740, tickets: 2 },
    shopItems: [
      {
        id: 'saffron_crystal',
        label: 'Solar Crystal Satchel x4',
        desc: 'Sun-charged desert crystals for legendary forging.',
        price: 310,
        kind: 'material',
        materialId: 'suncrystal',
        qty: 4,
      },
      {
        id: 'saffron_tea',
        label: 'Daily Spiced Oasis Tea (+25 STA)',
        desc: 'Once per day: fragrant desert blend restoring +25 Stamina & Full HP/MP.',
        price: 45,
        kind: 'daily_stamina',
        staminaAmount: 25,
      },
    ],
  },
  {
    id: 'sunvein_quarry',
    name: 'Sunvein Quarry',
    shortName: 'SUNVEIN',
    category: 'Ancient Ore Quarry',
    biome: 'desert',
    coord: { q: 5, r: -2 },
    level: 18,
    guardianMonsterId: 'golem',
    guardianName: 'Dusk-Bound Quarry Colossus',
    guardianTitle: 'Warden of the Sealed Shafts',
    guardianQuote:
      'The stone remembers only silence. Step back from the gilded veins!',
    npcName: 'Foreman Dain',
    npcRole: 'Ironpeak Master Miner',
    shroudedStory:
      'Pulley cranes stand idle above terraced sandstone cliffs while a cursed stone colossus blocks the richest sun-ore seams in Ilyria.',
    liberatedStory:
      'Rhythmic pickaxes and cheerful dwarven work-songs ring out under the bright desert sky! Cartloads of radiant ore roll back toward Solhaven’s forges.',
    blessingName: 'Sunstone Might',
    blessingDesc: '+6% ATK and +4% DEF.',
    bonus: { atkPct: 6, defPct: 4 },
    liberationReward: { exp: 1120, gold: 920, tickets: 2 },
    shopItems: [
      {
        id: 'sunvein_ore',
        label: 'Sunvein Solar Crystals x5',
        desc: 'Freshly cut golden crystals straight from the quarry face.',
        price: 370,
        kind: 'material',
        materialId: 'suncrystal',
        qty: 5,
      },
      {
        id: 'sunvein_gear',
        label: 'Quarry Masterwork Relic (Epic)',
        desc: 'Guaranteed Epic gear reinforced with Sunstone rivets.',
        price: 540,
        kind: 'gear',
        gearRarity: 'epic',
      },
    ],
  },

  // ================= 6. OBSIDIAN CALDERA =================
  {
    id: 'cinderhearth_smiths',
    name: 'Cinderhearth Smiths',
    shortName: 'CINDERHEARTH',
    category: 'Blacksmith Quarter',
    biome: 'volcano',
    coord: { q: -1, r: 6 },
    level: 21,
    guardianMonsterId: 'drake',
    guardianName: 'Ashen Anvil Drake',
    guardianTitle: 'Dusk-Scorched Plunderer',
    guardianQuote:
      'Your mortal anvils will crumble to cinders before the First Dawnfire ever wakes!',
    npcName: 'Master Forger Hilda',
    npcRole: 'Keeper of the Great Anvil',
    shroudedStory:
      'The volcanic bellows have gone cold under choking twilight ash. Legendary smiths shelter inside stone vaults waiting for someone to clear the ridge.',
    liberatedStory:
      'Golden sparks leap into the sky as hammer-beats thunder in joyful chorus! Cinderhearth’s masters temper legendary blades for the final march to the Caldera.',
    blessingName: 'Masterwork Temper',
    blessingDesc: '+7% ATK and +6% Skill DMG.',
    bonus: { atkPct: 7, skillDmgPct: 6 },
    liberationReward: { exp: 1450, gold: 1200, tickets: 2 },
    shopItems: [
      {
        id: 'cinderhearth_obs',
        label: 'Obsidian Core Ingot x4',
        desc: 'Tempered volcanic ore needed for Wyrmslayer weaponry.',
        price: 520,
        kind: 'material',
        materialId: 'obsidian_ore',
        qty: 4,
      },
      {
        id: 'cinderhearth_leg',
        label: 'Cinderhearth Masterpiece (Legendary)',
        desc: 'Guaranteed Legendary equipment forged on the Great Anvil!',
        price: 1250,
        kind: 'gear',
        gearRarity: 'legendary',
      },
    ],
  },
  {
    id: 'emberstone_baths',
    name: 'Emberstone Thermal Baths',
    shortName: 'EMBERSTONE',
    category: 'Mineral Thermal Baths',
    biome: 'volcano',
    coord: { q: 2, r: 5 },
    level: 22,
    guardianMonsterId: 'drake',
    guardianName: 'Dusk-Vent Wyvern',
    guardianTitle: 'Blight of the Warm Springs',
    guardianQuote:
      'No weary hero finds peace upon the Caldera slopes—only ash and endless dusk!',
    npcName: 'Matron Iris',
    npcRole: 'Thermal Spring Hostess',
    shroudedStory:
      'Carved limestone pools heated by natural volcanic springs lie empty beneath a heavy shroud of ash-gray mist.',
    liberatedStory:
      'Clear turquoise mineral steam curls gently into the sunlit air! Adventurers from every corner of Ilyria gather here to rest, trade stories, and heal their wounds.',
    blessingName: 'Thermal Spring Grace',
    blessingDesc: '+75 Max HP and +4% Crit Chance.',
    bonus: { hp: 75, crit: 4 },
    liberationReward: { exp: 1580, gold: 1300, tickets: 3 },
    shopItems: [
      {
        id: 'emberstone_soak',
        label: 'Daily Mineral Spring Soak (+35 STA)',
        desc: 'Once per day: rejuvenating hot-spring soak restoring +35 Stamina & Full HP/MP!',
        price: 0,
        kind: 'daily_stamina',
        staminaAmount: 35,
      },
      {
        id: 'emberstone_ticket',
        label: 'Bathhouse Storyteller Ticket x2',
        desc: 'Chronicle cards traded by resting travelers at the springs.',
        price: 180,
        kind: 'ticket',
        qty: 2,
      },
    ],
  },
];

export const SETTLEMENT_BY_ID: Record<string, SettlementDefinition> = Object.fromEntries(
  ANCIENT_SETTLEMENTS.map((s) => [s.id, s])
);

export interface AggregatedSettlementBonus {
  liberatedCount: number;
  totalCount: number;
  atkPct: number;
  defPct: number;
  hp: number;
  crit: number;
  expPct: number;
  goldPct: number;
  skillDmgPct: number;
}

export function computeSettlementBonuses(liberatedIds: string[] = []): AggregatedSettlementBonus {
  let atkPct = 0;
  let defPct = 0;
  let hp = 0;
  let crit = 0;
  let expPct = 0;
  let goldPct = 0;
  let skillDmgPct = 0;

  const uniqueIds = Array.from(new Set(liberatedIds));
  let liberatedCount = 0;

  for (const id of uniqueIds) {
    const def = SETTLEMENT_BY_ID[id];
    if (!def) continue;
    liberatedCount += 1;
    atkPct += def.bonus.atkPct ?? 0;
    defPct += def.bonus.defPct ?? 0;
    hp += def.bonus.hp ?? 0;
    crit += def.bonus.crit ?? 0;
    expPct += def.bonus.expPct ?? 0;
    goldPct += def.bonus.goldPct ?? 0;
    skillDmgPct += def.bonus.skillDmgPct ?? 0;
  }

  return {
    liberatedCount,
    totalCount: ANCIENT_SETTLEMENTS.length,
    atkPct,
    defPct,
    hp,
    crit,
    expPct,
    goldPct,
    skillDmgPct,
  };
}

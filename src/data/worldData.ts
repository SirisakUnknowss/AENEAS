import {
  BiomeType,
  ClassDefinition,
  ClassId,
  ElementalStone,
  EquipSlot,
  Item,
  MonsterTemplate,
  QuestDefinition,
  Rarity,
  Stats,
  StoneElement,
  StoneRarity,
} from '../types/game';

export const BIOME_META: Record<
  BiomeType,
  {
    name: string;
    nameTh: string;
    levelRange: string;
    fill: string;
    stroke: string;
    accent: string;
    description: string;
  }
> = {
  town: {
    name: 'Solhaven Sanctuary',
    nameTh: 'Solhaven Sanctuary',
    levelRange: 'Safe Haven',
    fill: '#d9c598',
    stroke: '#8a6b36',
    accent: '#c99c46',
    description: 'The sunlit hearth-city at the heart of Ilyria. Rest for free, gather companions, forge gear, and set out to liberate the 12 ancient towns.',
  },
  plains: {
    name: 'Emerald Plains',
    nameTh: 'Emerald Plains',
    levelRange: 'Lv.1–5',
    fill: '#b9ca8c',
    stroke: '#6c8745',
    accent: '#4d7c3f',
    description: 'Rolling green meadows, golden wheat fields, and old trade roads home to Oakhaven Windmills and Aurelia Trade Quarter.',
  },
  forest: {
    name: 'Whispering Mire',
    nameTh: 'Whispering Mire',
    levelRange: 'Lv.6–12',
    fill: '#7e9c7c',
    stroke: '#3f5f46',
    accent: '#2f6f4e',
    description: 'Deep pine canopies and mossy groves sheltering Timberfall Village, the Verdant Apothecary Shrine, and the Crypt of Echoes.',
  },
  tundra: {
    name: 'Frostspire Tundra',
    nameTh: 'Frostspire Tundra',
    levelRange: 'Lv.8–14',
    fill: '#d8e6ea',
    stroke: '#7da1b2',
    accent: '#38bdf8',
    description: 'Snow-swept northern glaciers and frozen lakes home to Frosthook Fishing Hamlet, the Starlight Archive, and the Hall of Rime.',
  },
  coast: {
    name: 'Shattered Coast & Sea',
    nameTh: 'Shattered Coast & Sea',
    levelRange: 'Lv.10–16',
    fill: '#89b9c6',
    stroke: '#3e7789',
    accent: '#0284c7',
    description: 'Sparkling turquoise coves and wave-carved reefs guarding Sapphire Harbor, Aqueduct Bastion, and the Abyssal Reef.',
  },
  desert: {
    name: 'Sunscorch Wastes',
    nameTh: 'Sunscorch Wastes',
    levelRange: 'Lv.13–20',
    fill: '#dfc287',
    stroke: '#a67b3c',
    accent: '#d97706',
    description: 'Golden dunes, caravan trade trails, Saffron Oasis, Sunvein Quarry, and the buried Sunken Obelisk.',
  },
  volcano: {
    name: 'Obsidian Caldera',
    nameTh: 'Obsidian Caldera',
    levelRange: 'Lv.20+',
    fill: '#75544d',
    stroke: '#a83c2c',
    accent: '#dc2626',
    description: 'Basalt forge ridges and warm mineral springs hosting Cinderhearth Smiths, Emberstone Thermal Baths, and Ignis’s vigil.',
  },
};

export const RARITY_META: Record<
  Rarity,
  { label: string; color: string; bg: string; multiplier: number }
> = {
  common: { label: 'Common', color: '#cbd5e1', bg: 'rgba(148,163,184,0.14)', multiplier: 1.0 },
  uncommon: { label: 'Uncommon', color: '#4ade80', bg: 'rgba(74,222,128,0.14)', multiplier: 1.3 },
  rare: { label: 'Rare', color: '#38bdf8', bg: 'rgba(56,189,248,0.16)', multiplier: 1.7 },
  epic: { label: 'Epic', color: '#f97316', bg: 'rgba(249,115,22,0.18)', multiplier: 2.25 },
  legendary: { label: 'Legendary', color: '#eab308', bg: 'rgba(234,179,8,0.22)', multiplier: 3.1 },
};

export const CLASSES: Record<ClassId, ClassDefinition> = {
  vanguard: {
    id: 'vanguard',
    name: 'Paladin',
    nameTh: 'Order of the Radiant Sun',
    race: 'Solari Human',
    element: 'Solar',
    passiveName: 'Bulwark of Solhaven',
    passiveDesc: 'Starts every battle with a Solar Shield (+15% Max HP) and gains +15% permanent DEF.',
    faction: 'Radiant Knights of Solhaven',
    homeland: 'Solhaven Sanctuary',
    role: 'Solar Paladin / Bastion',
    backstory:
      'Noble knights sworn beneath the sunlit banners of Solhaven, Solari Paladins wield sacred dawnlight and gilded steel to defend every realm from darkness.',
    worldConnection:
      'Sworn to honor the legacy of Aeneas’s fellowship and restore sunlit peace to all 12 towns across Ilyria.',
    color: '#d97706',
    icon: '',
    baseStats: { str: 10, int: 4, agi: 6, vit: 12, dex: 7, luk: 5 },
    baseHp: 145,
    baseMp: 50,
    skills: [
      {
        id: 'shield_bash',
        name: 'Shield Bash',
        nameTh: 'Shield Bash',
        description: 'Slam your Aether-steel shield for heavy physical damage and raise a protective barrier.',
        mpCost: 10,
        unlockLevel: 1,
        multiplier: 1.45,
        scalingStat: 'str',
        effect: 'shield',
        cooldown: 2,
      },
      {
        id: 'whirlwind',
        name: 'Solar Cleave',
        nameTh: 'Solar Cleave',
        description: 'Unleash a sweeping sun-forged greatsword arc that tears through enemy defenses.',
        mpCost: 18,
        unlockLevel: 3,
        multiplier: 2.1,
        scalingStat: 'str',
        cooldown: 3,
      },
      {
        id: 'iron_fortress',
        name: 'Iron Fortress',
        nameTh: 'Iron Fortress',
        description: 'Channel Solhaven’s oath to restore 38% HP and fortify your stance.',
        mpCost: 22,
        unlockLevel: 6,
        multiplier: 0.9,
        scalingStat: 'vit',
        effect: 'heal',
        cooldown: 4,
      },
    ],
  },
  arcanist: {
    id: 'arcanist',
    name: 'Frost Archmage',
    nameTh: 'Silver Spire Conclave',
    race: 'High Elf',
    element: 'Frost',
    passiveName: 'Starlight Conduit',
    passiveDesc: '+20% Max MP, regenerates +6 MP every turn, and deals +15% bonus Skill damage.',
    faction: 'High Elven Conclave',
    homeland: 'Frostspire Sanctuary',
    role: 'Frost Archmage / Burst',
    backstory:
      'Graceful High Elves of the Silver Spire who weave pure glacier starlight and crystal wards to cleanse corrupted lands and guide lost travelers.',
    worldConnection:
      'Journeys to purify the Whispering Mire, free the Warden of Echoes (#0008), and heal the ancient Cursed Treants (#0005).',
    color: '#0284c7',
    icon: '',
    baseStats: { str: 4, int: 13, agi: 7, vit: 8, dex: 8, luk: 6 },
    baseHp: 105,
    baseMp: 105,
    skills: [
      {
        id: 'arcane_bolt',
        name: 'Glacial Lance',
        nameTh: 'Glacial Lance',
        description: 'Fire a condensed spear of star-frost that pierces enemy resistance.',
        mpCost: 12,
        unlockLevel: 1,
        multiplier: 1.65,
        scalingStat: 'int',
        cooldown: 1,
      },
      {
        id: 'frost_nova',
        name: 'Frost Nova',
        nameTh: 'Frost Nova',
        description: 'Detonate crystalline frost around the target while encasing yourself in an ice ward.',
        mpCost: 20,
        unlockLevel: 3,
        multiplier: 2.0,
        scalingStat: 'int',
        effect: 'shield',
        cooldown: 3,
      },
      {
        id: 'meteor_storm',
        name: 'Comet Shatter',
        nameTh: 'Comet Shatter',
        description: 'Call down a cataclysm of frozen astral shards for devastating magic damage.',
        mpCost: 34,
        unlockLevel: 6,
        multiplier: 2.85,
        scalingStat: 'int',
        effect: 'burn',
        cooldown: 4,
      },
    ],
  },
  pathfinder: {
    id: 'pathfinder',
    name: 'Wind Ranger',
    nameTh: 'Emerald Wardens',
    race: 'Sylvan Wood Elf',
    element: 'Gale',
    passiveName: 'Windstrider’s Eye',
    passiveDesc: 'Grants +12% permanent Critical Chance and +20% stronger Critical Hits.',
    faction: 'Emerald Grove Wardens',
    homeland: 'Emerald Plains',
    role: 'Gale Archer / High Crit',
    backstory:
      'Swift, spirited Wood Elves blessed by the zephyrs of the Emerald Plains, guarding sunlit groves and guiding adventurers along ancient forest trails.',
    worldConnection:
      'Calms the Aether-maddened Timber Wolves (#0002) and drives Goblin Raiders (#0003) out of the verdant meadows.',
    color: '#16a34a',
    icon: '',
    baseStats: { str: 7, int: 5, agi: 13, vit: 7, dex: 12, luk: 8 },
    baseHp: 115,
    baseMp: 70,
    skills: [
      {
        id: 'piercing_shot',
        name: 'Piercing Gale',
        nameTh: 'Piercing Gale',
        description: 'Loose a wind-guided arrow with dramatically increased critical strike chance.',
        mpCost: 11,
        unlockLevel: 1,
        multiplier: 1.55,
        scalingStat: 'agi',
        effect: 'crit',
        cooldown: 2,
      },
      {
        id: 'venom_arrow',
        name: 'Briar Shot',
        nameTh: 'Briar Shot',
        description: 'Fire a thorn-laced shaft that shreds armor and deals heavy damage.',
        mpCost: 16,
        unlockLevel: 3,
        multiplier: 1.95,
        scalingStat: 'agi',
        effect: 'burn',
        cooldown: 3,
      },
      {
        id: 'starfall_volley',
        name: 'Tempest Volley',
        nameTh: 'Tempest Volley',
        description: 'Rain luminous gale arrows from above with lethal critical precision.',
        mpCost: 26,
        unlockLevel: 6,
        multiplier: 2.55,
        scalingStat: 'agi',
        effect: 'crit',
        cooldown: 4,
      },
    ],
  },
  runesmith: {
    id: 'runesmith',
    name: 'Forgeguard',
    nameTh: 'Halls of Ironpeak',
    race: 'Ironpeak Dwarf',
    element: 'Earth',
    passiveName: 'Ironpeak Mastery',
    passiveDesc: '+20% Bonus Gold from all battles & gathering, plus +25% bonus stats from equipped gear.',
    faction: 'Ironpeak Dwarven Guild',
    homeland: 'Ironpeak Citadel',
    role: 'Dwarf Forgemaster / Loot',
    backstory:
      'Stalwart Mountain Dwarves who craft radiant mithril armor and rune-carved warhammers for the Radiant Alliance, prized for courage and craftsmanship.',
    worldConnection:
      'Forged the sacred hammers capable of breaking the Pharaoh Lich’s (#0009) curse and shattering the obsidian scales of Ignis (#0012).',
    color: '#b45309',
    icon: '',
    baseStats: { str: 9, int: 9, agi: 5, vit: 9, dex: 8, luk: 7 },
    baseHp: 128,
    baseMp: 85,
    skills: [
      {
        id: 'rune_strike',
        name: 'Rune Strike',
        nameTh: 'Rune Strike',
        description: 'Ignite your warhammer with molten Khaz-Aether runes for a crushing blow.',
        mpCost: 12,
        unlockLevel: 1,
        multiplier: 1.55,
        scalingStat: 'str',
        cooldown: 2,
      },
      {
        id: 'aether_mend',
        name: 'Stoneheart Mend',
        nameTh: 'Stoneheart Mend',
        description: 'Invoke ancient forge-runes to restore 38% HP and steady your vitality.',
        mpCost: 18,
        unlockLevel: 3,
        multiplier: 1.0,
        scalingStat: 'int',
        effect: 'heal',
        cooldown: 3,
      },
      {
        id: 'shatter_hammer',
        name: 'Shatter Hammer',
        nameTh: 'Shatter Hammer',
        description: 'Unleash a tectonic rune-burst that cracks obsidian scales and stone alike.',
        mpCost: 28,
        unlockLevel: 6,
        multiplier: 2.5,
        scalingStat: 'int',
        cooldown: 4,
      },
    ],
  },
  pyromancer: {
    id: 'pyromancer',
    name: 'Dawn Seraph',
    nameTh: 'Choir of the Golden Dawn',
    race: 'Celestial Angel',
    element: 'Flame',
    passiveName: 'Sacred Solar Flame',
    passiveDesc: 'Every attack & skill sears foes with purifying dawnfire for +18% ATK bonus Flame damage.',
    faction: 'Celestial Valkyrie Host',
    homeland: 'Skyhaven Spire',
    role: 'Celestial Angel / Holy Burn',
    backstory:
      'Winged Celestials descended from Skyhaven Spire to shield mortal realms with purifying dawnlight and golden sun-spears.',
    worldConnection:
      'Sworn to cleanse the volcanic corruption of Ignis (#0012) and banish rogue Magma Drakes (#0010) from the southern skies.',
    color: '#ea580c',
    icon: '',
    baseStats: { str: 8, int: 12, agi: 6, vit: 6, dex: 8, luk: 6 },
    baseHp: 112,
    baseMp: 95,
    skills: [
      {
        id: 'ember_lash',
        name: 'Solar Lance',
        nameTh: 'Solar Lance',
        description: 'Strike with a blazing spear of dawnlight that purifies and sears enemy armor.',
        mpCost: 11,
        unlockLevel: 1,
        multiplier: 1.6,
        scalingStat: 'int',
        effect: 'burn',
        cooldown: 1,
      },
      {
        id: 'cinder_burst',
        name: 'Radiant Starburst',
        nameTh: 'Radiant Starburst',
        description: 'Unleash a blinding nova of celestial fire across the battlefield.',
        mpCost: 20,
        unlockLevel: 3,
        multiplier: 2.25,
        scalingStat: 'int',
        effect: 'burn',
        cooldown: 3,
      },
      {
        id: 'caldera_wrath',
        name: 'Heavenly Dawnfall',
        nameTh: 'Heavenly Dawnfall',
        description: 'Call down a pillar of sacred sunfire from the heavens to smite mighty bosses.',
        mpCost: 32,
        unlockLevel: 6,
        multiplier: 2.9,
        scalingStat: 'int',
        effect: 'burn',
        cooldown: 4,
      },
    ],
  },
  tidecaller: {
    id: 'tidecaller',
    name: 'Tide Oracle',
    nameTh: 'Pearl Shrine of the Sea',
    race: 'Sea Elf',
    element: 'Tide',
    passiveName: 'Tidal Blessing',
    passiveDesc: 'Automatically restores +6% Max HP at the end of every combat turn with soothing sea-light.',
    faction: 'Azure Coast Guardians',
    homeland: 'Pearl Sanctuary',
    role: 'Sea Elf Healer / Sustain',
    backstory:
      'Serene Sea Elf priestesses of the sunlit Pearl Sanctuary who bless voyages with calm seas and heal wounded heroes with luminous ocean waters.',
    worldConnection:
      'Journeys inland to reopen Sapphire Harbor, soothe the Sunscorch Wastes, and restore harmony to Ilyria’s waters.',
    color: '#0284c7',
    icon: '',
    baseStats: { str: 5, int: 11, agi: 6, vit: 10, dex: 7, luk: 7 },
    baseHp: 132,
    baseMp: 95,
    skills: [
      {
        id: 'riptide_surge',
        name: 'Azure Wave',
        nameTh: 'Azure Wave',
        description: 'Send a sparkling crest of sunlit ocean tide crashing into the foe.',
        mpCost: 11,
        unlockLevel: 1,
        multiplier: 1.5,
        scalingStat: 'int',
        cooldown: 1,
      },
      {
        id: 'coral_aegis',
        name: 'Pearl Aegis',
        nameTh: 'Pearl Aegis',
        description: 'Weave a shimmering sea-pearl barrier while striking with cleansing tidal force.',
        mpCost: 18,
        unlockLevel: 3,
        multiplier: 1.7,
        scalingStat: 'int',
        effect: 'shield',
        cooldown: 3,
      },
      {
        id: 'abyssal_tide',
        name: 'Oceanic Blessing',
        nameTh: 'Oceanic Blessing',
        description: 'Invoke a sacred tide that restores 38% HP and washes away enemy strength.',
        mpCost: 26,
        unlockLevel: 6,
        multiplier: 2.15,
        scalingStat: 'int',
        effect: 'heal',
        cooldown: 4,
      },
    ],
  },
  shadowblade: {
    id: 'shadowblade',
    name: 'Storm Champion',
    nameTh: 'Pantheon of the Sky',
    race: 'Celestial Demigod',
    element: 'Thunder',
    passiveName: 'Thunderlord’s Verdict',
    passiveDesc: 'Deals +30% Bonus Damage to enemies below 50% HP and restores 10% of damage dealt as vitality.',
    faction: 'Olympian Skywatch',
    homeland: 'Cloudspire Summit',
    role: 'Storm Demigod / Finisher',
    backstory:
      'Heroic storm-born demigods of Cloudspire Summit who descend on bolts of golden heaven-lightning to smite tyranny and protect the innocent.',
    worldConnection:
      'Answers Solhaven’s call to shatter the Pharaoh Lich’s (#0009) curse and challenge Void Sovereign Malakor in the Endless Realms.',
    color: '#eab308',
    icon: '',
    baseStats: { str: 9, int: 5, agi: 12, vit: 6, dex: 11, luk: 9 },
    baseHp: 108,
    baseMp: 75,
    skills: [
      {
        id: 'crimson_feint',
        name: 'Flash Bolt',
        nameTh: 'Flash Bolt',
        description: 'Blink forward in a streak of heaven-lightning for a high-crit skyblade strike.',
        mpCost: 10,
        unlockLevel: 1,
        multiplier: 1.6,
        scalingStat: 'agi',
        effect: 'crit',
        cooldown: 2,
      },
      {
        id: 'dusk_rend',
        name: 'Tempest Arc',
        nameTh: 'Tempest Arc',
        description: 'Unleash twin arcs of golden thunder that invigorate you with every blow.',
        mpCost: 18,
        unlockLevel: 3,
        multiplier: 2.15,
        scalingStat: 'agi',
        cooldown: 3,
      },
      {
        id: 'nightfall_exec',
        name: 'Thundergod’s Wrath',
        nameTh: 'Thundergod’s Wrath',
        description: 'Summon a thunderbolt from the sunlit heavens to vanquish wounded bosses.',
        mpCost: 28,
        unlockLevel: 6,
        multiplier: 2.75,
        scalingStat: 'agi',
        effect: 'crit',
        cooldown: 4,
      },
    ],
  },
  druid: {
    id: 'druid',
    name: 'Grove Archdruid',
    nameTh: 'Circle of the Living Wood',
    race: 'Sylvan Elder',
    element: 'Earth',
    passiveName: 'Heart of the Living Wood',
    passiveDesc: 'Grants +15% Max HP and restores +5% HP & +5 MP at the end of every battle turn.',
    faction: 'Emerald Ancient Circle',
    homeland: 'Whispering Glade',
    role: 'Nature Druid / Regen',
    backstory:
      'Ancient Sylvan guardians crowned with living oak branches who awaken the spirits of the forest to heal scarred lands and shelter travelers.',
    worldConnection:
      'Answers the cry of the Cursed Treants (#0005), vowing to lift the corruption from the Whispering Mire.',
    color: '#15803d',
    icon: '',
    baseStats: { str: 6, int: 11, agi: 6, vit: 11, dex: 7, luk: 6 },
    baseHp: 138,
    baseMp: 95,
    skills: [
      {
        id: 'living_roots',
        name: 'Living Roots',
        nameTh: 'Living Roots',
        description: 'Summon emerald oak roots from the earth to bind and strike the enemy.',
        mpCost: 11,
        unlockLevel: 1,
        multiplier: 1.5,
        scalingStat: 'int',
        cooldown: 1,
      },
      {
        id: 'bark_aegis',
        name: 'Ironwood Ward',
        nameTh: 'Ironwood Ward',
        description: 'Wrap yourself in radiant living bark while blasting the foe with nature energy.',
        mpCost: 18,
        unlockLevel: 3,
        multiplier: 1.75,
        scalingStat: 'int',
        effect: 'shield',
        cooldown: 3,
      },
      {
        id: 'grove_renewal',
        name: 'Wrath of Nature',
        nameTh: 'Wrath of Nature',
        description: 'Unleash sunlit forest spirits that heal 38% HP and smite dark beasts.',
        mpCost: 26,
        unlockLevel: 6,
        multiplier: 2.3,
        scalingStat: 'int',
        effect: 'heal',
        cooldown: 4,
      },
    ],
  },
  monk: {
    id: 'monk',
    name: 'Sunburst Monk',
    nameTh: 'Temple of the Golden Palm',
    race: 'Aether Human',
    element: 'Solar',
    passiveName: 'Golden Palm Flow',
    passiveDesc: '25% chance on every attack to unleash a follow-up Solar Palm (+55% ATK) and +8% DEF.',
    faction: 'Sunspire Monastery',
    homeland: 'Sunspire Peaks',
    role: 'Solar Martial / Combo',
    backstory:
      'Disciplined martial grandmasters of Sunspire Monastery who channel serene golden ki through their fists to defend villages with unmatched grace.',
    worldConnection:
      'Trains beside the Solhaven Paladins to guard mountain passes against Frostspire beasts and desert raiders.',
    color: '#f59e0b',
    icon: '',
    baseStats: { str: 10, int: 6, agi: 11, vit: 8, dex: 9, luk: 7 },
    baseHp: 126,
    baseMp: 75,
    skills: [
      {
        id: 'solar_palm',
        name: 'Solar Palm',
        nameTh: 'Solar Palm',
        description: 'Strike with a blazing open-palm ki blast that carries high critical precision.',
        mpCost: 10,
        unlockLevel: 1,
        multiplier: 1.55,
        scalingStat: 'str',
        effect: 'crit',
        cooldown: 2,
      },
      {
        id: 'zen_guard',
        name: 'Golden Lotus Guard',
        nameTh: 'Golden Lotus Guard',
        description: 'Focus radiant breath to raise a golden ki barrier and counterstrike.',
        mpCost: 16,
        unlockLevel: 3,
        multiplier: 1.85,
        scalingStat: 'str',
        effect: 'shield',
        cooldown: 3,
      },
      {
        id: 'hundred_fists',
        name: 'Dawn Flurry',
        nameTh: 'Dawn Flurry',
        description: 'Unleash a dazzling torrent of sunlit martial strikes that shatters heavy armor.',
        mpCost: 26,
        unlockLevel: 6,
        multiplier: 2.65,
        scalingStat: 'agi',
        effect: 'crit',
        cooldown: 4,
      },
    ],
  },
  chronomancer: {
    id: 'chronomancer',
    name: 'Starlight Sage',
    nameTh: 'Keepers of the First Light',
    race: 'Celestial Elder',
    element: 'Frost',
    passiveName: 'Keeper’s Illumination',
    passiveDesc: 'Deals +25% bonus Skill Damage and earns +25% Bonus EXP from all battles.',
    faction: 'Order of the Morning Lantern',
    homeland: 'Marble Observatory',
    role: 'Light Sage / Fast Level',
    backstory:
      'Benevolent white-bearded elders who carry the First Lantern of Solhaven, illuminating forgotten paths and accelerating the growth of Radiant heroes.',
    worldConnection:
      'Guards the oldest chronicles of Ilyria and guides ordinary travelers toward the First Dawnfire beyond the Creeping Dusk.',
    color: '#38bdf8',
    icon: '',
    baseStats: { str: 4, int: 14, agi: 6, vit: 8, dex: 9, luk: 7 },
    baseHp: 108,
    baseMp: 115,
    skills: [
      {
        id: 'illuminate_wave',
        name: 'Illuminate Wave',
        nameTh: 'Illuminate Wave',
        description: 'Release a sweeping wave of morning starlight that pierces enemy defenses.',
        mpCost: 12,
        unlockLevel: 1,
        multiplier: 1.7,
        scalingStat: 'int',
        cooldown: 1,
      },
      {
        id: 'chakra_blessing',
        name: 'Sanctuary Light',
        nameTh: 'Sanctuary Light',
        description: 'Bathe yourself in warm lantern light, restoring 38% HP while searing dark foes.',
        mpCost: 20,
        unlockLevel: 3,
        multiplier: 1.65,
        scalingStat: 'int',
        effect: 'heal',
        cooldown: 3,
      },
      {
        id: 'solar_eclipse',
        name: 'Celestial Radiance',
        nameTh: 'Celestial Radiance',
        description: 'Call down the full brilliance of the First Lantern for colossal magic damage.',
        mpCost: 34,
        unlockLevel: 6,
        multiplier: 2.95,
        scalingStat: 'int',
        effect: 'burn',
        cooldown: 4,
      },
    ],
  },
  valkyrie: {
    id: 'valkyrie',
    name: 'Sky Lancer',
    nameTh: 'Wings of the Azure Crest',
    race: 'Winged Valkyrie',
    element: 'Gale',
    passiveName: 'Skyward Charge',
    passiveDesc: 'Opening strike of every battle deals +45% bonus damage and grants +10% permanent Crit Chance.',
    faction: 'Cloudcrest Sky Knights',
    homeland: 'Cloudcrest Citadel',
    role: 'Sky Knight / First-Strike',
    backstory:
      'Fearless silver-armored Sky Lancers who patrol the sunlit skies above Ilyria, watching over caravan roads and diving to aid besieged towns.',
    worldConnection:
      'Scouts the Shattered Coast and Sunscorch Wastes from above, guiding the Radiant Alliance to hidden landmarks.',
    color: '#0ea5e9',
    icon: '',
    baseStats: { str: 9, int: 5, agi: 13, vit: 7, dex: 10, luk: 8 },
    baseHp: 118,
    baseMp: 75,
    skills: [
      {
        id: 'falcon_thrust',
        name: 'Falcon Thrust',
        nameTh: 'Falcon Thrust',
        description: 'Lunge forward with a winged silver spear for a swift high-crit strike.',
        mpCost: 10,
        unlockLevel: 1,
        multiplier: 1.6,
        scalingStat: 'agi',
        effect: 'crit',
        cooldown: 2,
      },
      {
        id: 'gale_barrier',
        name: 'Windwing Aegis',
        nameTh: 'Windwing Aegis',
        description: 'Spin your spear into a protective cyclone while slicing through enemies.',
        mpCost: 17,
        unlockLevel: 3,
        multiplier: 1.9,
        scalingStat: 'str',
        effect: 'shield',
        cooldown: 3,
      },
      {
        id: 'starfall_dive',
        name: 'Heavenly Dive',
        nameTh: 'Heavenly Dive',
        description: 'Soar into the golden clouds and plunge down with unstoppable critical force.',
        mpCost: 28,
        unlockLevel: 6,
        multiplier: 2.7,
        scalingStat: 'agi',
        effect: 'crit',
        cooldown: 4,
      },
    ],
  },
  alchemist: {
    id: 'alchemist',
    name: 'Rune Warden',
    nameTh: 'Guild of the Golden Elixir',
    race: 'Goldforge Dwarf',
    element: 'Flame',
    passiveName: 'Philosopher’s Tonic',
    passiveDesc: 'Earns +30% Bonus Gold from all battles and Potions restore +40% more HP & MP.',
    faction: 'Royal Artificer Guild',
    homeland: 'Goldforge Bastion',
    role: 'Rune Artificer / Gold & Potions',
    backstory:
      'Master Dwarven Rune-Knights and Royal Artificers who combine golden runic plate with alchemical Aether tonics to bankroll and sustain the alliance.',
    worldConnection:
      'Supplies Solhaven’s Apothecary and Forge with blessed Aether reagents harvested across the six elemental realms.',
    color: '#d97706',
    icon: '',
    baseStats: { str: 10, int: 9, agi: 5, vit: 10, dex: 8, luk: 9 },
    baseHp: 134,
    baseMp: 85,
    skills: [
      {
        id: 'elixir_blast',
        name: 'Aether Flask',
        nameTh: 'Aether Flask',
        description: 'Hurl a volatile golden Aether tonic that scorches enemies with runic flame.',
        mpCost: 11,
        unlockLevel: 1,
        multiplier: 1.55,
        scalingStat: 'int',
        effect: 'burn',
        cooldown: 1,
      },
      {
        id: 'golden_tonic',
        name: 'Royal Elixir',
        nameTh: 'Royal Elixir',
        description: 'Quaff a blessed Philosopher’s draft to restore 38% HP and strike back.',
        mpCost: 18,
        unlockLevel: 3,
        multiplier: 1.45,
        scalingStat: 'str',
        effect: 'heal',
        cooldown: 3,
      },
      {
        id: 'runic_overdrive',
        name: 'Goldforge Nova',
        nameTh: 'Goldforge Nova',
        description: 'Overcharge every golden rune on your armor into a devastating fiery shockwave.',
        mpCost: 28,
        unlockLevel: 6,
        multiplier: 2.65,
        scalingStat: 'str',
        effect: 'burn',
        cooldown: 4,
      },
    ],
  },
};

export const MONSTERS: Record<string, MonsterTemplate> = {
  slime: {
    id: 'slime',
    name: 'Emerald Slime',
    nameTh: 'Emerald Slime',
    biome: 'plains',
    element: 'Gale',
    level: 1,
    maxHp: 55,
    atk: 9,
    def: 2,
    expReward: 30,
    goldReward: 16,
    signatureSkill: { name: 'Aether Mend', effect: 'heal', description: 'Regenerates 18% HP from condensed Aether.' },
    icon: '',
  },
  wolf: {
    id: 'wolf',
    name: 'Timber Wolf',
    nameTh: 'Timber Wolf',
    biome: 'plains',
    element: 'Gale',
    level: 3,
    maxHp: 90,
    atk: 14,
    def: 4,
    expReward: 52,
    goldReward: 26,
    signatureSkill: { name: 'Gale Pounce', effect: 'crit', description: 'Lunges with wind-swift fangs for 1.5x Crit DMG.' },
    icon: '',
  },
  goblin: {
    id: 'goblin',
    name: 'Goblin Raider',
    nameTh: 'Goblin Raider',
    biome: 'plains',
    element: 'Earth',
    level: 5,
    maxHp: 135,
    atk: 19,
    def: 6,
    expReward: 82,
    goldReward: 42,
    signatureSkill: { name: 'Twin Dagger Ambush', effect: 'double', description: 'Slashes twice in rapid succession.' },
    icon: '',
  },
  spider: {
    id: 'spider',
    name: 'Venom Weaver',
    nameTh: 'Venom Weaver',
    biome: 'forest',
    element: 'Shadow',
    level: 7,
    maxHp: 195,
    atk: 26,
    def: 8,
    expReward: 125,
    goldReward: 65,
    signatureSkill: { name: 'Neurotoxin Fang', effect: 'poison', description: 'Inflicts Poison dealing damage over 3 turns.' },
    icon: '',
  },
  treant: {
    id: 'treant',
    name: 'Cursed Treant',
    nameTh: 'Cursed Treant',
    biome: 'forest',
    element: 'Earth',
    level: 10,
    maxHp: 285,
    atk: 34,
    def: 13,
    expReward: 185,
    goldReward: 95,
    signatureSkill: { name: 'Ironbark Roots', effect: 'heal', description: 'Draws earth sap to heal 20% HP.' },
    icon: '',
  },
  crypt_lord: {
    id: 'crypt_lord',
    name: 'Warden of Echoes',
    nameTh: 'Warden of Echoes',
    biome: 'forest',
    element: 'Shadow',
    level: 12,
    maxHp: 440,
    atk: 44,
    def: 16,
    expReward: 340,
    goldReward: 210,
    isBoss: true,
    signatureSkill: { name: 'Soul Echo', effect: 'drain', description: 'Saps player MP and strikes with spectral fire.' },
    icon: '',
  },
  yeti: {
    id: 'yeti',
    name: 'Frostmane Yeti',
    nameTh: 'Frostmane Yeti',
    biome: 'tundra',
    element: 'Frost',
    level: 9,
    maxHp: 260,
    atk: 31,
    def: 12,
    expReward: 170,
    goldReward: 90,
    signatureSkill: { name: 'Glacial Slam', effect: 'chill', description: 'Chills the hero, reducing ATK by 20% for 2 turns.' },
    icon: '',
  },
  ice_wraith: {
    id: 'ice_wraith',
    name: 'Ice Wraith',
    nameTh: 'Ice Wraith',
    biome: 'tundra',
    element: 'Frost',
    level: 12,
    maxHp: 340,
    atk: 41,
    def: 14,
    expReward: 245,
    goldReward: 130,
    signatureSkill: { name: 'Permafrost Ward', effect: 'shield', description: 'Encases itself in an Ice Shield absorbing damage.' },
    icon: '',
  },
  rime_boss: {
    id: 'rime_boss',
    name: 'Rime Sovereign',
    nameTh: 'Rime Sovereign',
    biome: 'tundra',
    element: 'Frost',
    level: 14,
    maxHp: 560,
    atk: 52,
    def: 19,
    expReward: 460,
    goldReward: 290,
    isBoss: true,
    signatureSkill: { name: 'Absolute Zero', effect: 'chill', description: 'Freezing storm that deals heavy damage and Chills.' },
    icon: '',
  },
  siren: {
    id: 'siren',
    name: 'Reef Siren',
    nameTh: 'Reef Siren',
    biome: 'coast',
    element: 'Tide',
    level: 11,
    maxHp: 310,
    atk: 38,
    def: 12,
    expReward: 220,
    goldReward: 115,
    signatureSkill: { name: 'Tidal Hymn', effect: 'heal', description: 'Sings a sea-chant restoring 22% HP.' },
    icon: '',
  },
  sea_drake: {
    id: 'sea_drake',
    name: 'Coral Sea Drake',
    nameTh: 'Coral Sea Drake',
    biome: 'coast',
    element: 'Tide',
    level: 14,
    maxHp: 430,
    atk: 48,
    def: 17,
    expReward: 310,
    goldReward: 170,
    signatureSkill: { name: 'Riptide Crush', effect: 'shield', description: 'Crashes with a water barrier absorbing incoming hits.' },
    icon: '',
  },
  kraken_boss: {
    id: 'kraken_boss',
    name: 'Abyssal Kraken',
    nameTh: 'Abyssal Kraken',
    biome: 'coast',
    element: 'Tide',
    level: 16,
    maxHp: 680,
    atk: 59,
    def: 22,
    expReward: 560,
    goldReward: 350,
    isBoss: true,
    signatureSkill: { name: 'Maelstrom Undertow', effect: 'double', description: 'Strikes twice with colossal abyssal tentacles.' },
    icon: '',
  },
  stalker: {
    id: 'stalker',
    name: 'Dune Stalker',
    nameTh: 'Dune Stalker',
    biome: 'desert',
    element: 'Earth',
    level: 14,
    maxHp: 420,
    atk: 50,
    def: 18,
    expReward: 290,
    goldReward: 155,
    signatureSkill: { name: 'Sandstorm Sting', effect: 'poison', description: 'Injects scorching desert venom over 3 turns.' },
    icon: '',
  },
  golem: {
    id: 'golem',
    name: 'Sunstone Golem',
    nameTh: 'Sunstone Golem',
    biome: 'desert',
    element: 'Earth',
    level: 17,
    maxHp: 580,
    atk: 60,
    def: 26,
    expReward: 410,
    goldReward: 225,
    signatureSkill: { name: 'Earthen Aegis', effect: 'shield', description: 'Raises a massive runic stone barrier.' },
    icon: '',
  },
  pharaoh: {
    id: 'pharaoh',
    name: 'Pharaoh Lich',
    nameTh: 'Pharaoh Lich',
    biome: 'desert',
    element: 'Solar',
    level: 20,
    maxHp: 820,
    atk: 74,
    def: 28,
    expReward: 680,
    goldReward: 420,
    isBoss: true,
    signatureSkill: { name: 'Solar Curse', effect: 'burn', description: 'Inflicts Solar Burn dealing fire damage over 3 turns.' },
    icon: '',
  },
  drake: {
    id: 'drake',
    name: 'Magma Drake',
    nameTh: 'Magma Drake',
    biome: 'volcano',
    element: 'Flame',
    level: 22,
    maxHp: 940,
    atk: 86,
    def: 34,
    expReward: 780,
    goldReward: 480,
    signatureSkill: { name: 'Molten Breath', effect: 'burn', description: 'Scorches the hero with magma burn for 3 turns.' },
    icon: '',
  },
  ignis_boss: {
    id: 'ignis_boss',
    name: 'Ignis, Obsidian Wyrm',
    nameTh: 'Ignis, Obsidian Wyrm',
    biome: 'volcano',
    element: 'Flame',
    level: 25,
    maxHp: 1650,
    atk: 112,
    def: 44,
    expReward: 1850,
    goldReward: 1400,
    isBoss: true,
    isWorldBoss: true,
    signatureSkill: { name: 'Cataclysmic Roar', effect: 'burn', description: 'Unleashes scorching caldera fire and ignites Burn.' },
    icon: '',
  },
};

export const RESOURCE_TEMPLATES: Record<
  string,
  { id: string; name: string; nameTh: string; biome: BiomeType; gold: number; exp: number; icon: string }
> = {
  herb: {
    id: 'herb',
    name: 'Aether Herb',
    nameTh: 'Aether Herb',
    biome: 'plains',
    gold: 18,
    exp: 20,
    icon: '',
  },
  copper: {
    id: 'copper',
    name: 'Copper Vein',
    nameTh: 'Copper Vein',
    biome: 'plains',
    gold: 25,
    exp: 24,
    icon: '',
  },
  moonwood: {
    id: 'moonwood',
    name: 'Moonwood Timber',
    nameTh: 'Moonwood Timber',
    biome: 'forest',
    gold: 55,
    exp: 58,
    icon: '',
  },
  frost_crystal: {
    id: 'frost_crystal',
    name: 'Glacial Shard',
    nameTh: 'Glacial Shard',
    biome: 'tundra',
    gold: 78,
    exp: 75,
    icon: '',
  },
  sea_pearl: {
    id: 'sea_pearl',
    name: 'Abyssal Pearl',
    nameTh: 'Abyssal Pearl',
    biome: 'coast',
    gold: 95,
    exp: 90,
    icon: '',
  },
  suncrystal: {
    id: 'suncrystal',
    name: 'Solar Crystal',
    nameTh: 'Solar Crystal',
    biome: 'desert',
    gold: 115,
    exp: 110,
    icon: '',
  },
  obsidian_ore: {
    id: 'obsidian_ore',
    name: 'Obsidian Core',
    nameTh: 'Obsidian Core',
    biome: 'volcano',
    gold: 220,
    exp: 210,
    icon: '',
  },
};

export const QUESTS: QuestDefinition[] = [
  {
    id: 'q_main_1',
    title: 'First Steps Beyond the Gate',
    description: 'Clear 2 Dusk-agitated Emerald Slimes on the Emerald Plains so Oakhaven farmers can walk the road safely.',
    giver: 'Captain Aris (Solhaven Watch)',
    levelReq: 1,
    type: 'kill',
    targetId: 'slime',
    targetCount: 2,
    rewardExp: 90,
    rewardGold: 80,
    rewardItemRarity: 'uncommon',
    isMain: true,
  },
  {
    id: 'q_liberate_plains',
    title: 'Relight the Plains Lanterns',
    description: 'Travel to Oakhaven Windmills (2, -1) or Aurelia Trade Quarter (-1, 2) and liberate 2 ancient towns from the Creeping Dusk.',
    giver: 'Mayor Helena (Solhaven Council)',
    levelReq: 2,
    type: 'liberate',
    targetId: 'any',
    targetCount: 2,
    rewardExp: 260,
    rewardGold: 220,
    rewardItemRarity: 'rare',
    isMain: true,
  },
  {
    id: 'q_liberate_six',
    title: 'Dawn Across Six Realms',
    description: 'Drive back the Creeping Dusk and restore prosperity to 6 ancient towns across Ilyria.',
    giver: 'Mayor Helena (Solhaven Council)',
    levelReq: 8,
    type: 'liberate',
    targetId: 'any',
    targetCount: 6,
    rewardExp: 920,
    rewardGold: 750,
    rewardItemRarity: 'epic',
    isMain: true,
  },
  {
    id: 'q_liberate_all',
    title: 'Aeneas’s Promise: Twelve Bright Cities',
    description: 'Liberate all 12 ancient towns across Ilyria so every harbor, quarry, archive, and bathhouse shines again.',
    giver: 'Keeper Aurelius (Order of the Morning Lantern)',
    levelReq: 15,
    type: 'liberate',
    targetId: 'any',
    targetCount: 12,
    rewardExp: 2800,
    rewardGold: 2200,
    rewardItemRarity: 'legendary',
    isMain: true,
  },
  {
    id: 'q_gather_1',
    title: 'Supplies for the Bastion',
    description: 'Harvest Aether Herbs or mine Copper Veins 2 times across the Emerald Plains.',
    giver: 'Alchemist Mira',
    levelReq: 1,
    type: 'gather',
    targetId: 'plains',
    targetCount: 2,
    rewardExp: 80,
    rewardGold: 95,
  },
  {
    id: 'q_kill_wolves',
    title: 'Frenzy of the Wildblood',
    description: 'Put 3 Aether-maddened Timber Wolves to rest before they overrun the Sylvan Kin camps.',
    giver: 'Scout Kael (Sylvan Kin)',
    levelReq: 2,
    type: 'kill',
    targetId: 'wolf',
    targetCount: 3,
    rewardExp: 170,
    rewardGold: 140,
    rewardItemRarity: 'rare',
  },
  {
    id: 'q_main_2',
    title: 'Into the Whispering Mire',
    description: 'Venture into the ruined Astral Elf woodland and slay 3 Venom Weavers.',
    giver: 'Captain Aris (Solari Order)',
    levelReq: 5,
    type: 'kill',
    targetId: 'spider',
    targetCount: 3,
    rewardExp: 420,
    rewardGold: 320,
    rewardItemRarity: 'rare',
    isMain: true,
  },
  {
    id: 'q_dungeon_crypt',
    title: 'Requiem for the Archivist',
    description: 'Enter the Crypt of Echoes and free the fallen Astral Elf Warden of Echoes from his curse.',
    giver: 'Archmage Lyra (Astral Elf)',
    levelReq: 9,
    type: 'boss',
    targetId: 'crypt_lord',
    targetCount: 1,
    rewardExp: 720,
    rewardGold: 550,
    rewardItemRarity: 'epic',
    isMain: true,
  },
  {
    id: 'q_desert_hunt',
    title: 'Relics of the Underforge',
    description: 'Subdue 2 rogue Sunstone Golems in the Sunscorch Wastes to recover Khaz-Aether rune cores.',
    giver: 'Master Zayd (Khaz-Aether)',
    levelReq: 13,
    type: 'kill',
    targetId: 'golem',
    targetCount: 2,
    rewardExp: 1050,
    rewardGold: 780,
    rewardItemRarity: 'epic',
  },
  {
    id: 'q_world_boss',
    title: 'Beyond the Creeping Dusk',
    description: 'March to the Obsidian Caldera (0, 8) and free Ignis, Guardian of the First Dawnfire, to open new horizons!',
    giver: 'High Commander of Solhaven',
    levelReq: 18,
    type: 'boss',
    targetId: 'ignis_boss',
    targetCount: 1,
    rewardExp: 3200,
    rewardGold: 2500,
    rewardItemRarity: 'legendary',
    isMain: true,
  },
  // 7 Lineage-Specific Story Quests
  {
    id: 'q_lineage_vanguard',
    title: 'Oath of the Southern Gate',
    description: '[Solari Human Lineage] Honor Grandmaster Aether Vanguard (#0011) by slaying 2 Goblin Raiders threatening Solhaven’s southern road.',
    giver: 'Marshal Valen (Sun-Shield Order)',
    levelReq: 1,
    type: 'kill',
    targetId: 'goblin',
    targetCount: 2,
    rewardExp: 240,
    rewardGold: 200,
    rewardItemRarity: 'rare',
    classReq: 'vanguard',
  },
  {
    id: 'q_lineage_arcanist',
    title: 'Ashes of the Starwood Spire',
    description: '[Astral Elf Lineage] Put 2 Cursed Treants to rest in the Whispering Mire to soothe the fallen Ley-Spire.',
    giver: 'Archmage Lyra (Starlight Conclave)',
    levelReq: 1,
    type: 'kill',
    targetId: 'treant',
    targetCount: 2,
    rewardExp: 520,
    rewardGold: 360,
    rewardItemRarity: 'epic',
    classReq: 'arcanist',
  },
  {
    id: 'q_lineage_pathfinder',
    title: 'Mercy for the Wildblood Pack',
    description: '[Sylvan Kin Lineage] Free 2 Aether-maddened Timber Wolves in the Emerald Plains from their torment.',
    giver: 'Elder Sylva (Grove Striders)',
    levelReq: 1,
    type: 'kill',
    targetId: 'wolf',
    targetCount: 2,
    rewardExp: 180,
    rewardGold: 160,
    rewardItemRarity: 'rare',
    classReq: 'pathfinder',
  },
  {
    id: 'q_lineage_runesmith',
    title: 'Reckoning of the Underforge',
    description: '[Khaz-Aether Lineage] Confront the traitor Pharaoh Lich at Sunken Obelisk to reclaim your clan’s honor.',
    giver: 'Forgemaster Brokk (Runebound Guild)',
    levelReq: 1,
    type: 'boss',
    targetId: 'pharaoh',
    targetCount: 1,
    rewardExp: 1450,
    rewardGold: 1100,
    rewardItemRarity: 'legendary',
    classReq: 'runesmith',
  },
  {
    id: 'q_lineage_pyromancer',
    title: 'Trial of Pure Flame',
    description: '[Cinderkin Lineage] Hunt 2 corrupted Magma Drakes on the Obsidian Caldera rim to reclaim draconic honor.',
    giver: 'Ash-Speaker Vael (Ember Exiles)',
    levelReq: 1,
    type: 'kill',
    targetId: 'drake',
    targetCount: 2,
    rewardExp: 1650,
    rewardGold: 1200,
    rewardItemRarity: 'legendary',
    classReq: 'pyromancer',
  },
  {
    id: 'q_lineage_tidecaller',
    title: 'Quench the Sunscorch',
    description: '[Tideborn Lineage] Subdue 2 Dune Stalkers in the Sunscorch Wastes before the desert heat reaches the coast.',
    giver: 'Oracle Nerissa (Sunken Coast)',
    levelReq: 1,
    type: 'kill',
    targetId: 'stalker',
    targetCount: 2,
    rewardExp: 820,
    rewardGold: 620,
    rewardItemRarity: 'epic',
    classReq: 'tidecaller',
  },
  {
    id: 'q_lineage_shadowblade',
    title: 'Thunder Over the Mire',
    description: '[Storm Demigod Lineage] Vanquish 2 Venom Weavers infesting the Whispering Mire border.',
    giver: 'Skywatch Herald (Solhaven)',
    levelReq: 1,
    type: 'kill',
    targetId: 'spider',
    targetCount: 2,
    rewardExp: 440,
    rewardGold: 340,
    rewardItemRarity: 'rare',
    classReq: 'shadowblade',
  },
  {
    id: 'q_lineage_druid',
    title: 'Heal the Living Wood',
    description: '[Grove Archdruid Lineage] Purify 2 Cursed Treants inside the Whispering Mire.',
    giver: 'Elder Leafsong (Emerald Circle)',
    levelReq: 1,
    type: 'kill',
    targetId: 'treant',
    targetCount: 2,
    rewardExp: 520,
    rewardGold: 380,
    rewardItemRarity: 'rare',
    classReq: 'druid',
  },
  {
    id: 'q_lineage_monk',
    title: 'Trial of the Golden Palm',
    description: '[Sunburst Monk Lineage] Defeat 3 Goblin Raiders on the Emerald Plains to protect travelers.',
    giver: 'Master Solen (Sunspire Monastery)',
    levelReq: 1,
    type: 'kill',
    targetId: 'goblin',
    targetCount: 3,
    rewardExp: 320,
    rewardGold: 260,
    rewardItemRarity: 'uncommon',
    classReq: 'monk',
  },
  {
    id: 'q_lineage_chronomancer',
    title: 'Relight the First Lantern',
    description: '[Starlight Sage Lineage] Subdue 2 Ice Wraiths in the Frostspire Tundra to recover starlight shards.',
    giver: 'Keeper Aurelius (Observatory)',
    levelReq: 1,
    type: 'kill',
    targetId: 'ice_wraith',
    targetCount: 2,
    rewardExp: 640,
    rewardGold: 450,
    rewardItemRarity: 'rare',
    classReq: 'chronomancer',
  },
  {
    id: 'q_lineage_valkyrie',
    title: 'Patrol the Azure Skies',
    description: '[Sky Lancer Lineage] Defeat 2 Coastal Sirens along the Shattered Coast & Sea.',
    giver: 'Wing Commander Lyra (Cloudcrest)',
    levelReq: 1,
    type: 'kill',
    targetId: 'siren',
    targetCount: 2,
    rewardExp: 720,
    rewardGold: 520,
    rewardItemRarity: 'epic',
    classReq: 'valkyrie',
  },
  {
    id: 'q_lineage_alchemist',
    title: 'Reagents of the Sunstone',
    description: '[Rune Warden Lineage] Harvest core dust from 2 Sunstone Golems in the Sunscorch Wastes.',
    giver: 'Grand Artificer Borin (Goldforge)',
    levelReq: 1,
    type: 'kill',
    targetId: 'golem',
    targetCount: 2,
    rewardExp: 960,
    rewardGold: 750,
    rewardItemRarity: 'epic',
    classReq: 'alchemist',
  },
];

const WEAPON_PREFIXES = ['Aether', 'Solar', 'Obsidian', 'Shadow', 'Runic', 'Crimson', 'Astral', 'Iron'];
const WEAPON_TYPES = ['Blade', 'Staff', 'Longbow', 'Warhammer', 'Greatsword', 'Halberd'];
const ARMOR_TYPES = ['Plate', 'Mantle', 'Brigandine', 'Aegis', 'Cloak', 'Cuirass'];

let itemCounter = 1;

export function rollRarity(level: number, guaranteedRarity?: Rarity): Rarity {
  if (guaranteedRarity) return guaranteedRarity;
  const r = Math.random();
  const bonus = Math.min(0.18, level * 0.008);
  if (r < 0.03 + bonus * 0.25) return 'legendary';
  if (r < 0.12 + bonus * 0.5) return 'epic';
  if (r < 0.30 + bonus) return 'rare';
  if (r < 0.62) return 'uncommon';
  return 'common';
}

const STAT_KEYS: Array<keyof Stats> = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];
const RING_TYPES = ['Ring', 'Signet', 'Band', 'Loop'];
const NECKLACE_TYPES = ['Necklace', 'Pendant', 'Amulet', 'Choker'];

export const ELEMENTAL_STONE_META: Record<
  StoneElement,
  { name: string; nameTh: string; color: string; glow: string }
> = {
  fire: { name: 'Fire Stone', nameTh: 'หินธาตุไฟ', color: '#f97316', glow: 'rgba(249, 115, 22, 0.55)' },
  water: { name: 'Water Stone', nameTh: 'หินธาตุน้ำ', color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.55)' },
  wind: { name: 'Wind Stone', nameTh: 'หินธาตุลม', color: '#34d399', glow: 'rgba(52, 211, 153, 0.55)' },
  earth: { name: 'Earth Stone', nameTh: 'หินธาตุดิน', color: '#eab308', glow: 'rgba(234, 179, 8, 0.55)' },
};

export const STONE_MAX_USES: Record<StoneRarity, number> = {
  common: 3,
  rare: 5,
  epic: 10,
  legendary: 20,
};

let stoneCounter = 1;

export function generateElementalStone(
  forcedElement?: StoneElement,
  forcedRarity?: StoneRarity,
  timingBonus = 0
): ElementalStone {
  const elements: StoneElement[] = ['fire', 'water', 'wind', 'earth'];
  const element = forcedElement ?? elements[Math.floor(Math.random() * elements.length)];
  const r = Math.random();
  const rarity: StoneRarity =
    forcedRarity ??
    (r < 0.04 + timingBonus * 0.06
      ? 'legendary'
      : r < 0.16 + timingBonus * 0.12
      ? 'epic'
      : r < 0.44 + timingBonus * 0.15
      ? 'rare'
      : 'common');

  const maxUses = STONE_MAX_USES[rarity];
  const statCount = rarity === 'legendary' ? 3 : rarity === 'epic' ? 2 : 1;
  const statRange = rarity === 'legendary' ? 6 : rarity === 'epic' ? 4 : rarity === 'rare' ? 3 : 1;
  const bonusStats: Partial<Stats> = {};
  for (let i = 0; i < statCount; i++) {
    const k = STAT_KEYS[Math.floor(Math.random() * STAT_KEYS.length)];
    bonusStats[k] = (bonusStats[k] ?? 0) + 1 + Math.floor(Math.random() * statRange);
  }
  const atkBonus =
    rarity === 'legendary' ? 18 : rarity === 'epic' ? 11 : rarity === 'rare' ? 6 : 3;
  const value =
    rarity === 'legendary' ? 450 : rarity === 'epic' ? 220 : rarity === 'rare' ? 95 : 40;
  const meta = ELEMENTAL_STONE_META[element];
  return {
    id: `stone_${Date.now()}_${stoneCounter++}_${Math.floor(Math.random() * 999)}`,
    element,
    rarity,
    name: `${RARITY_META[rarity].label} ${meta.name}`,
    usesLeft: maxUses,
    maxUses,
    atkBonus,
    bonusStats,
    value,
  };
}

export function generateItem(level: number, guaranteedRarity?: Rarity, forcedSlot?: EquipSlot): Item {
  const slots: EquipSlot[] = ['weapon', 'armor', 'ring', 'necklace'];
  const slot = forcedSlot ?? slots[Math.floor(Math.random() * slots.length)];
  const rarity = rollRarity(level, guaranteedRarity);
  const mult = RARITY_META[rarity].multiplier;
  const lvl = Math.max(1, level);

  const prefix = WEAPON_PREFIXES[Math.floor(Math.random() * WEAPON_PREFIXES.length)];
  let baseName = '';
  const icon = '';
  let atkBonus = 0;
  let defBonus = 0;
  let hpBonus = 0;
  let critBonus = 0;
  let fixedStats: Partial<Stats> | undefined;
  let randomStats: Partial<Stats> | undefined;

  if (slot === 'weapon') {
    baseName = `${prefix} ${WEAPON_TYPES[Math.floor(Math.random() * WEAPON_TYPES.length)]}`;
    atkBonus = Math.round((5 + lvl * 2.6) * mult);
    critBonus = rarity === 'legendary' ? 8 : rarity === 'epic' ? 5 : rarity === 'rare' ? 3 : 0;
  } else if (slot === 'armor') {
    baseName = `${prefix} ${ARMOR_TYPES[Math.floor(Math.random() * ARMOR_TYPES.length)]}`;
    defBonus = Math.round((3 + lvl * 1.7) * mult);
    hpBonus = Math.round((18 + lvl * 9) * mult);
  } else {
    const isRing = slot === 'ring';
    baseName = `${prefix} ${
      isRing
        ? RING_TYPES[Math.floor(Math.random() * RING_TYPES.length)]
        : NECKLACE_TYPES[Math.floor(Math.random() * NECKLACE_TYPES.length)]
    }`;
    atkBonus = Math.round((2 + lvl * 0.9) * mult);
    defBonus = Math.round((1 + lvl * 0.7) * mult);
    hpBonus = Math.round((8 + lvl * 4) * mult);
    critBonus = Math.round((1 + lvl * 0.25) * mult);

    // Fixed + Random STR/AGI/VIT/INT/DEX/LUK by rarity
    const fixedAmt = Math.max(1, Math.round((1 + lvl * 0.15) * mult));
    fixedStats = isRing ? { str: fixedAmt, dex: fixedAmt } : { int: fixedAmt, vit: fixedAmt };
    const randRolls =
      rarity === 'legendary' ? 3 : rarity === 'epic' ? 2 : rarity === 'rare' ? 2 : 1;
    const randMax =
      rarity === 'legendary' ? 5 : rarity === 'epic' ? 4 : rarity === 'rare' ? 3 : 2;
    randomStats = {};
    for (let i = 0; i < randRolls; i++) {
      const k = STAT_KEYS[Math.floor(Math.random() * STAT_KEYS.length)];
      randomStats[k] = (randomStats[k] ?? 0) + 1 + Math.floor(Math.random() * randMax);
    }
  }

  return {
    id: `item_${Date.now()}_${itemCounter++}_${Math.floor(Math.random() * 999)}`,
    name: baseName,
    slot,
    rarity,
    levelReq: Math.max(1, lvl - 1),
    enhanceLevel: 0,
    atkBonus,
    defBonus,
    hpBonus,
    critBonus,
    fixedStats,
    randomStats,
    value: Math.round((15 + lvl * 12) * mult),
    icon,
  };
}

/* ================= ENDLESS ZONE & LAST BOSS SCALING ================= */
export interface ZoneMeta {
  tier: number;
  name: string;
  nameTh: string;
  levelMin: number;
  levelMax: number;
  lastBossName: string;
  lastBossNameTh: string;
  lastBossIcon: string;
}

const ZONE_THEMES: Array<{ name: string; boss: string; icon: string }> = [
  {
    name: 'Sunlit Ilyria',
    boss: 'Ignis, Obsidian Wyrm',
    icon: '',
  },
  {
    name: 'Duskbound Frontier',
    boss: 'Malakor, Dusk Sovereign',
    icon: '',
  },
  {
    name: 'Starlight Horizon',
    boss: 'Aurelia, Celestial Leviathan',
    icon: '',
  },
  {
    name: 'Dawnbreaker Expanse',
    boss: 'Kronos, Lantern Archon',
    icon: '',
  },
];

export function getZoneMeta(zoneTier: number): ZoneMeta {
  const tier = Math.max(1, zoneTier);
  const levelMin = (tier - 1) * 25 + 1;
  const levelMax = tier * 25;
  const theme = ZONE_THEMES[(tier - 1) % ZONE_THEMES.length];
  const cycle = Math.floor((tier - 1) / ZONE_THEMES.length);
  const suffix = cycle > 0 ? ` +${cycle}` : '';

  return {
    tier,
    name: `${theme.name}${suffix}`,
    nameTh: `Zone ${tier}: ${theme.name}${suffix}`,
    levelMin,
    levelMax,
    lastBossName: `${theme.boss}${suffix}`,
    lastBossNameTh: `Last Boss: ${theme.boss}${suffix}`,
    lastBossIcon: theme.icon,
  };
}

export const REQUIRED_ZONE_BOSS_IDS = ['crypt_lord', 'rime_boss', 'kraken_boss', 'pharaoh'] as const;

export interface ForgeRecipe {
  id: string;
  name: string;
  slot: EquipSlot;
  rarity: Rarity;
  levelReq: number;
  goldCost: number;
  materials: Record<string, number>;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  critBonus: number;
}

export const FORGE_RECIPES: ForgeRecipe[] = [
  {
    id: 'craft_copper_blade',
    name: 'Solhaven Copper Greatsword',
    slot: 'weapon',
    rarity: 'rare',
    levelReq: 4,
    goldCost: 220,
    materials: { copper: 4, herb: 2 },
    atkBonus: 32,
    defBonus: 0,
    hpBonus: 20,
    critBonus: 4,
  },
  {
    id: 'craft_moonwood_aegis',
    name: 'Starwood Sentinel Plate',
    slot: 'armor',
    rarity: 'rare',
    levelReq: 8,
    goldCost: 480,
    materials: { moonwood: 5, copper: 3 },
    atkBonus: 0,
    defBonus: 28,
    hpBonus: 190,
    critBonus: 0,
  },
  {
    id: 'craft_frost_lance',
    name: 'Frostspire Glacial Staff',
    slot: 'weapon',
    rarity: 'epic',
    levelReq: 11,
    goldCost: 950,
    materials: { frost_crystal: 6, moonwood: 3 },
    atkBonus: 78,
    defBonus: 6,
    hpBonus: 60,
    critBonus: 6,
  },
  {
    id: 'craft_abyssal_relic',
    name: 'Abyssal Pearl Signet',
    slot: 'ring',
    rarity: 'epic',
    levelReq: 14,
    goldCost: 1350,
    materials: { sea_pearl: 6, frost_crystal: 4 },
    atkBonus: 38,
    defBonus: 22,
    hpBonus: 210,
    critBonus: 10,
  },
  {
    id: 'craft_sunstone_cuirass',
    name: 'Khaz-Aether Sunstone Cuirass',
    slot: 'armor',
    rarity: 'legendary',
    levelReq: 18,
    goldCost: 2400,
    materials: { suncrystal: 8, sea_pearl: 4 },
    atkBonus: 18,
    defBonus: 68,
    hpBonus: 540,
    critBonus: 4,
  },
  {
    id: 'craft_wyrmslayer',
    name: 'Obsidian Wyrmslayer Warhammer',
    slot: 'weapon',
    rarity: 'legendary',
    levelReq: 22,
    goldCost: 3800,
    materials: { obsidian_ore: 8, suncrystal: 6 },
    atkBonus: 175,
    defBonus: 16,
    hpBonus: 180,
    critBonus: 12,
  },
];

export function scaleMonsterForZone(base: MonsterTemplate, zoneTier: number): MonsterTemplate {
  const tier = Math.max(1, zoneTier);
  if (tier === 1) return base;

  const levelOffset = (tier - 1) * 25;
  // Progressively steeper Endless Zone scaling so each new Zone takes longer to conquer!
  const statMult = Math.pow(2.35, tier - 1);
  const atkMult = Math.pow(1.9, tier - 1);
  const defMult = Math.pow(1.75, tier - 1);
  const rewardMult = Math.pow(1.95, tier - 1);
  const zoneMeta = getZoneMeta(tier);

  if (base.isWorldBoss) {
    return {
      ...base,
      name: zoneMeta.lastBossName,
      nameTh: zoneMeta.lastBossName,
      icon: zoneMeta.lastBossIcon,
      level: zoneMeta.levelMax,
      maxHp: Math.round(base.maxHp * statMult),
      atk: Math.round(base.atk * atkMult),
      def: Math.round(base.def * defMult),
      expReward: Math.round(base.expReward * rewardMult),
      goldReward: Math.round(base.goldReward * rewardMult),
    };
  }

  return {
    ...base,
    name: `${base.name} [Z${tier}]`,
    nameTh: `${base.name} [Z${tier}]`,
    level: base.level + levelOffset,
    maxHp: Math.round(base.maxHp * statMult),
    atk: Math.round(base.atk * atkMult),
    def: Math.round(base.def * defMult),
    expReward: Math.round(base.expReward * rewardMult),
    goldReward: Math.round(base.goldReward * rewardMult),
  };
}

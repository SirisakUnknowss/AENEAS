import { BiomeType, ClassId } from '../types/game';

export interface BossDialogueEntry {
  bossId: string;
  epithet: string;
  defaultQuote: string;
  raceQuotes: Partial<Record<ClassId, string>>;
}

export const BOSS_DIALOGUES: Record<string, BossDialogueEntry> = {
  crypt_lord: {
    bossId: 'crypt_lord',
    epithet: 'Fallen Archivist of the Starwood Lantern',
    defaultQuote:
      'Turn back, traveler. I locked these woodland vaults with my own spirit so the Creeping Dusk would never reach Timberfall or Solhaven.',
    raceQuotes: {
      arcanist:
        'Child of the Silver Spire... You still carry the clear starlight of our homeland. Strike true, and free me from three centuries of gloom.',
      vanguard:
        'A shield-bearer of Solhaven? Tell the townsfolk that the Starwood held its watch—even when our lanterns finally failed.',
      pathfinder:
        'Warden of the green trails... Even the oldest roots weep beneath the Dusk. Put this weary memory to rest so the woods may bloom again.',
      druid:
        'Speaker of the Living Wood... Let the forest remember sunlight once more.',
    },
  },
  pharaoh: {
    bossId: 'pharaoh',
    epithet: 'Khem-Ra, Monarch of the Sunscorch Crown',
    defaultQuote:
      'Ordinary mortals dare cross my golden sands with a borrowed lantern? I hoarded the sunfire to outlive the Dusk—and none shall take it back!',
    raceQuotes: {
      runesmith:
        'An Ironpeak mason? Your forebears carved my sandstone halls—now test your hammer against the Sunstone Golems who guard them!',
      vanguard:
        'Solhaven’s faithful still march on foot for farmers and merchants. Show me if ordinary courage can outshine a fallen king!',
      tidecaller:
        'An oracle of the coast? Not all the waters of Ilyria could cool the ambition that scorched these caravan roads!',
      alchemist:
        'A Goldforge artificer! Come see what happens when greed outruns wisdom.',
    },
  },
  rime_boss: {
    bossId: 'rime_boss',
    epithet: 'Frozen Sentinel of the Hall of Rime',
    defaultQuote:
      'No hearth-fire survives beyond the northern ridge. Let the blizzard hush your footsteps, traveler!',
    raceQuotes: {
      arcanist:
        'A scholar of the Silver Spire? Our permafrost is older than your archives—kneel to the Endless Winter!',
      pyromancer:
        'Dawnlight flame in my frozen hall? Bring your warmth, Seraph, and see if it can thaw a century of frost!',
      chronomancer:
        'Bearer of the First Lantern... So someone still remembers the northern road.',
    },
  },
  kraken_boss: {
    bossId: 'kraken_boss',
    epithet: 'Dread Sovereign of the Abyssal Reef',
    defaultQuote:
      'The Dusk darkened the deep trenches and silenced the harbor bells. No ship shall sail Sapphire Harbor again!',
    raceQuotes: {
      tidecaller:
        'Priestess of the Pearl Sanctuary... The calm tides are gone. Only the storm rules these reefs now!',
      valkyrie:
        'Sky Lancer from above the clouds—your wings cannot shelter every fisher along this coast!',
    },
  },
  ignis_boss: {
    bossId: 'ignis_boss',
    epithet: 'Bound Guardian of the First Dawnfire',
    defaultQuote:
      'THREE HUNDRED YEARS IN ASH AND CREEPING DUSK! If an ordinary traveler has walked all of Ilyria to relight the First Dawnfire—then prove your resolve in flame!',
    raceQuotes: {
      vanguard:
        'Another knight of Solhaven? Your founder stood upon this very ridge so the villages below could sleep in peace. Show me that heart still beats in you!',
      pyromancer:
        'Kindred of the Golden Dawn... You refused the Dusk’s despair. Burn away my chains, and return the sunrise to Ilyria!',
      runesmith:
        'An Ironpeak hammer! Only the smiths who forged the Dawn Beacons can break my obsidian shackles. Strike true and end my vigil!',
      tidecaller:
        'Oracle of the sunlit sea... Your waters taste like the memory of a whole, peaceful world. Quench my torment!',
      arcanist:
        'High Elf of the Silver Spire... Let clear frost meet ancient fire and shatter the First Seal!',
      pathfinder:
        'Wind of the Emerald Plains, carried all the way to the Caldera. Let us see if a steadfast arrow can wake the dawn!',
      shadowblade:
        'Champion of the Sky... You answer the prayers of every darkened town. Break my chains and face the Dusk beyond the Rift!',
    },
  },
};

export function getBossIntro(
  bossId: string,
  classId: ClassId,
  zoneTier: number
): { epithet: string; quote: string } | null {
  if (zoneTier > 1 && bossId === 'ignis_boss') {
    return {
      epithet: `Dusk Sovereign of Horizon ${zoneTier}`,
      quote:
        'You relit the First Dawnfire of Ilyria, yet deeper frontiers still lie beneath the Creeping Dusk. Prove your fellowship can carry the light even further!',
    };
  }
  const entry = BOSS_DIALOGUES[bossId];
  if (!entry) return null;
  return {
    epithet: entry.epithet,
    quote: entry.raceQuotes[classId] ?? entry.defaultQuote,
  };
}

export interface StoryAct {
  id: string;
  actNumber: string;
  title: string;
  subtitle: string;
  unlockBiome: BiomeType;
  unlockHint: string;
  summary: string;
  body: string;
}

export const WORLD_CHRONICLE_ACTS: StoryAct[] = [
  {
    id: 'act_1',
    actNumber: 'ACT I',
    title: 'A Lantern in Ordinary Hands',
    subtitle: 'Solhaven Sanctuary & Emerald Plains',
    unlockBiome: 'plains',
    unlockHint: 'Explore the Emerald Plains to unlock',
    summary: 'When the old Dawn Beacons dim, an ordinary traveler steps beyond the gates of Solhaven.',
    body: 'As the Creeping Dusk steals across the continent of Ilyria, the trade roads beyond Solhaven Sanctuary fall eerily quiet. Millers at Oakhaven Windmills shutter their sails, merchants in the Aurelia Trade Quarter speak of restless beasts, and ordinary folk wonder if the age of heroes has passed. Carrying little more than courage and a traveler’s lantern, you set out onto the Emerald Plains—proving that the light returns wherever ordinary people refuse to give up on one another.',
  },
  {
    id: 'act_2',
    actNumber: 'ACT II',
    title: 'Songs Beneath the Canopy',
    subtitle: 'Whispering Mire & Northern Roads',
    unlockBiome: 'forest',
    unlockHint: 'Step into the Whispering Mire to unlock',
    summary: 'Woodcutters, herbalists, and northern fishers wait for the road back to sunlit days.',
    body: 'West of Solhaven lies the Whispering Mire—once the sunlit Starwood where elven scholars, herbalists, and logging families lived in quiet harmony. When the Dusk crept beneath the boughs, ancient trees turned sorrowful and the High Archivist sealed himself within the Crypt of Echoes to hold back the gloom. Liberating Timberfall Village and the Verdant Apothecary Shrine brings laughter back to the forest trails and opens the way toward the snowy northern ridges.',
  },
  {
    id: 'act_3',
    actNumber: 'ACT III',
    title: 'Harbors & Golden Caravans',
    subtitle: 'Shattered Coast & Sunscorch Wastes',
    unlockBiome: 'desert',
    unlockHint: 'Step into the Sunscorch Wastes to unlock',
    summary: 'Sea bells and desert caravan trails reawaken as forgotten towns push back the Dusk.',
    body: 'Along the southwest shore, Sapphire Harbor and the towering Aqueduct Bastion kept Ilyria’s trade alive until sea-storms and gloom silenced their lighthouses. To the east, Pharaoh Khem-Ra’s greed once drained the Sunscorch Wastes of its sunfire, leaving Saffron Caravan Oasis and Sunvein Quarry stranded in twilight. Step by step, your fellowship clears the roads, restores the waterworks, and returns prosperity to merchants, sailors, and stonecutters alike.',
  },
  {
    id: 'act_4',
    actNumber: 'ACT IV',
    title: 'Beyond the Creeping Dusk',
    subtitle: 'Obsidian Caldera & Horizons Ahead',
    unlockBiome: 'volcano',
    unlockHint: 'Reach the Obsidian Caldera to unlock',
    summary: 'Relight the First Dawnfire at (0, 8) and carry hope to distant realms still waiting for morning.',
    body: 'At the southern rim of Ilyria lies the Obsidian Caldera—home to the resilient smiths of Cinderhearth and the warm springs of Emberstone Thermal Baths. Above them waits Ignis, the once-noble Guardian of the First Dawnfire, bound in chains by three centuries of encroaching gloom. Freeing Ignis at (0, 8) is both an act of mercy and a promise: as dawn breaks over all twelve towns of Ilyria, new frontiers beyond the horizon call for your party’s light.',
  },
];

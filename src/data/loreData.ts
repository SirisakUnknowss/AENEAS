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
    epithet: 'Fallen High Archivist of the Starwood',
    defaultQuote:
      'Turn back, Hex-Walker. I sealed these vaults with my own soul so the screaming echo of the Rift would never reach Solhaven.',
    raceQuotes: {
      arcanist:
        'Child of the Starlight Conclave... You still carry the frost of our lost Spire. Strike true, and release me from three centuries of echoes.',
      vanguard:
        'A Sun-Shield of Solhaven? Tell your Citadel that the Starwood held its line—even after the living abandoned us.',
      pathfinder:
        'Wildblood hunter... Even the roots of our forest weep with Aether rot. Put this ancient memory to rest.',
      shadowblade:
        'A Duskborn blade in the sacred dark. You walk through shadows I died to contain.',
    },
  },
  pharaoh: {
    bossId: 'pharaoh',
    epithet: 'Khem-Ra, Usurper of the Seventh Crack',
    defaultQuote:
      'Mortals crawl through the ashes of my ambition and dare call it a curse! The Aether Core was meant to crown a god!',
    raceQuotes: {
      runesmith:
        'You dare return, Khaz-Aether stone-forger? Your dwarf runes built my Obelisk—and now your own Sunstone Golems shall bury you!',
      vanguard:
        'Solhaven’s little knights still cling to their broken banners. Bow before the true sovereign of the Sunscorch!',
      tidecaller:
        'A creature of the fading seas? Not all the oceans of Aetheria could quench the golden fire I stole from the Core!',
      shadowblade:
        'So Solhaven sent an assassin of the Silent Watch. My spies already whispered of your coming, Duskborn.',
    },
  },
  rime_boss: {
    bossId: 'rime_boss',
    epithet: 'Frozen Monarch of the Hall of Rime',
    defaultQuote:
      'All warmth dies beyond the northern ridge. Let the glacier claim your oath, Hex-Walker!',
    raceQuotes: {
      arcanist:
        'A cousin of the Starlight Conclave? Our frost predates your fallen Spire—kneel to Absolute Zero!',
      pyromancer:
        'Cinderkin flame in my frozen halls? Your embers will hiss and vanish beneath the permafrost!',
    },
  },
  kraken_boss: {
    bossId: 'kraken_boss',
    epithet: 'Terror of the Abyssal Reef',
    defaultQuote:
      'The Shattering tore open the deep trenches. Now the tide comes to drag Solhaven beneath the waves!',
    raceQuotes: {
      tidecaller:
        'Little Tideborn mystic... The coral sanctuaries are gone. Only the Maelstrom rules these waters now!',
    },
  },
  ignis_boss: {
    bossId: 'ignis_boss',
    epithet: 'Bound Warden of the Shattered Core',
    defaultQuote:
      'THREE HUNDRED YEARS OF CHAINS AND VOID WHISPERS! If you have come to break the First Seal, Hex-Walker—then prove your strength in fire!',
    raceQuotes: {
      vanguard:
        'Another Sun-Shield of Solhaven? Your Grandmaster stood upon this very caldera—and his oath cracked the mountain! Show me if his fire still burns in you!',
      pyromancer:
        'Little ember of my own blood... You refused the Void’s song. Good. Burn away my chains, Cinderkin, or ash shall swallow us both!',
      runesmith:
        'A Khaz-Aether hammer! Only the forge-lords who shaped the Lattice can crack my obsidian scales. Strike me down and end my vigil!',
      tidecaller:
        'Tideborn mystic... Your waters sting like memory of a whole world. Douse my torment and open the Rift beyond!',
      arcanist:
        'Astral Elf... The Starlight Spire fell when my sanity broke. Let frost meet magma and shatter the First Seal!',
      pathfinder:
        'Wind of the Emerald Plains, carried all the way to the Caldera. Let us see if a mortal arrow can pierce primordial obsidian!',
      shadowblade:
        'You smell of Malakor’s whispers, Duskborn—yet you hunt them. Slay me, and face the Void Sovereign waiting in Zone 2!',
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
      epithet: `Rift Sovereign of Zone ${zoneTier}`,
      quote:
        'You broke the First Seal and stepped into the Endless Rift. Every fractured timeline converges here—and none have survived its sovereign!',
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
    title: 'The Flickering Bastion',
    subtitle: 'Solhaven Sanctuary & Emerald Plains',
    unlockBiome: 'plains',
    unlockHint: 'Explore the Emerald Plains to unlock',
    summary: 'The last keystone fortress holds back the drifting hexes as beasts grow restless.',
    body: 'Three centuries after the Night of the Seventh Crack, the great Aether Spire of Solhaven begins to flicker. Across the Emerald Plains, Aether shards congeal into fierce Emerald Slimes, Timber Wolves once bonded to the Sylvan Kin howl in madness, and Ashkin Goblin Raiders flee northward from the volcanic rim. As a newly sworn Hex-Walker, your first duty is to stabilize the borderlands and awaken the ancient Hex-Anchor Waypoints.',
  },
  {
    id: 'act_2',
    actNumber: 'ACT II',
    title: 'Elegy of the Starwood',
    subtitle: 'Whispering Mire & Crypt of Echoes',
    unlockBiome: 'forest',
    unlockHint: 'Step into the Whispering Mire to unlock',
    summary: 'The drowned homeland of the Astral Elves hides a tragic sacrifice.',
    body: 'West of Solhaven lies the Whispering Mire—once the radiant Starwood tended by the Astral Elves. When the Hexagonal Lattice shattered, the Ley-Spire collapsed into cursed mist, twisting elder trees into Cursed Treants. Deep within the Crypt of Echoes, the High Archivist did not betray his people; he bound his own soul to the vault as the Warden of Echoes to keep the Rift’s madness from swallowing Solhaven.',
  },
  {
    id: 'act_3',
    actNumber: 'ACT III',
    title: 'The Golden Betrayal',
    subtitle: 'Sunscorch Wastes & Sunken Obelisk',
    unlockBiome: 'desert',
    unlockHint: 'Step into the Sunscorch Wastes to unlock',
    summary: 'The true culprit behind the Hex Shattering rules an empire of dust.',
    body: 'Beyond the eastern dunes rise the monuments of the Sun Dynasty, built in an ancient pact with the Khaz-Aether Dwarves. Here the truth of the Seventh Crack is carved in scorched gold: Pharaoh Khem-Ra betrayed the Runesmiths and pierced the Aether Core to claim immortality. His arrogance tore open the Endless Rift, cursed his kingdom to sand, and enslaved the dwarven Sunstone Golems under his undead reign as the Pharaoh Lich.',
  },
  {
    id: 'act_4',
    actNumber: 'ACT IV',
    title: 'The Wyrm’s Burden & The Endless Rift',
    subtitle: 'Obsidian Caldera & Beyond Zone 1',
    unlockBiome: 'volcano',
    unlockHint: 'Reach the Obsidian Caldera to unlock',
    summary: 'Slaying Ignis frees a tormented guardian—and opens the infinite Echo Realms.',
    body: 'At the southern scar of the continent waits Ignis, the Obsidian Wyrm—once the noble draconic Warden of the Aether Core. Corrupted by whispers from Void Sovereign Malakor across the Rift, Ignis burned his own sanity to hold the First Seal closed while Grandmaster Aether Vanguard held the Solhaven gate. To defeat Ignis at (0, 8) is an act of mercy and courage—breaking the First Seal and unveiling the Endless Rift Zones beyond.',
  },
];

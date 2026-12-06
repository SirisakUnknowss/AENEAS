import { ANCIENT_SETTLEMENTS } from '../data/settlementData';
import { getZoneMeta } from '../data/worldData';
import { AxialCoord, BiomeType, HexFeature, HexTile } from '../types/game';

export const HEX_SIZE = 46;
export const MAP_RADIUS = 8; // 217 hexes across 6 Elemental Regions!

export function hexKey(q: number, r: number): string {
  return `${q},${r}`;
}

export function hexDistance(a: AxialCoord, b: AxialCoord): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  const ds = -a.q - a.r - (-b.q - b.r);
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(ds));
}

export function axialToPixel(q: number, r: number, size = HEX_SIZE): { x: number; y: number } {
  const x = size * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r);
  const y = size * ((3 / 2) * r);
  return { x, y };
}

export function hexCorners(cx: number, cy: number, size = HEX_SIZE): Array<{ x: number; y: number }> {
  const corners: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 6; i++) {
    const angleDeg = 60 * i - 30;
    const angleRad = (Math.PI / 180) * angleDeg;
    corners.push({
      x: cx + size * Math.cos(angleRad),
      y: cy + size * Math.sin(angleRad),
    });
  }
  return corners;
}

export function getNeighbors(coord: AxialCoord): AxialCoord[] {
  const dirs: AxialCoord[] = [
    { q: 1, r: 0 },
    { q: 1, r: -1 },
    { q: 0, r: -1 },
    { q: -1, r: 0 },
    { q: -1, r: 1 },
    { q: 0, r: 1 },
  ];
  return dirs.map((d) => ({ q: coord.q + d.q, r: coord.r + d.r }));
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateWorldMap(zoneTier = 1): Record<string, HexTile> {
  const tier = Math.max(1, zoneTier);
  const levelOffset = (tier - 1) * 25;
  const zoneMeta = getZoneMeta(tier);
  const seed = 20261201 + tier * 7919;
  const rand = seededRandom(seed);
  const tiles: Record<string, HexTile> = {};

  const townCoord = hexKey(0, 0);

  // Waypoints across all 6 Elemental Regions
  const waypointCoords: Record<string, { name: string; biome: BiomeType }> = {
    [hexKey(0, -4)]: { name: `Waypoint: Frostspire Pass Z${tier}`, biome: 'tundra' },
    [hexKey(-4, 1)]: { name: `Waypoint: Mire Edge Z${tier}`, biome: 'forest' },
    [hexKey(-3, 5)]: { name: `Waypoint: Sapphire Cove Z${tier}`, biome: 'coast' },
    [hexKey(4, 0)]: { name: `Waypoint: Sunscorch Oasis Z${tier}`, biome: 'desert' },
    [hexKey(0, 6)]: { name: `Waypoint: Caldera Gate Z${tier}`, biome: 'volcano' },
  };

  // Discoverable Adventure Landmarks (grant Exploration EXP + Gold on first visit!)
  const landmarks: Record<string, { name: string; biome: BiomeType; lore: string }> = {
    [hexKey(1, -2)]: {
      name: 'Millbrook Watchtower',
      biome: 'plains',
      lore: 'An old Solari stone watchtower overlooking the northern river bend.',
    },
    [hexKey(-2, 1)]: {
      name: 'Sun-Ring Standing Stones',
      biome: 'plains',
      lore: 'Ancient Sylvan Kin monoliths humming with dormant Aether resonance.',
    },
    [hexKey(2, -5)]: {
      name: 'Frostspire Glacier',
      biome: 'tundra',
      lore: 'A towering wall of blue glacial ice preserving pre-Shattering starlight.',
    },
    [hexKey(-3, -1)]: {
      name: 'Hollow Oak Shrine',
      biome: 'forest',
      lore: 'A mossy Astral Elf shrine where starwood pilgrims once left offerings.',
    },
    [hexKey(-2, 4)]: {
      name: 'Stormbreak Lighthouse',
      biome: 'coast',
      lore: 'A weathered coastal beacon guiding Tideborn ships through the Shattered Sea.',
    },
    [hexKey(3, -2)]: {
      name: 'Mirage Oasis',
      biome: 'desert',
      lore: 'A hidden palm sanctuary fed by an underground Khaz-Aether spring.',
    },
    [hexKey(1, 5)]: {
      name: 'Cinderbridge Gate',
      biome: 'volcano',
      lore: 'The scorched basalt arch where Grandmaster Aether Vanguard made his final stand.',
    },
  };

  // 4 Regional Dungeons + 1 Last Boss Citadel
  const dungeons: Record<string, { name: string; biome: BiomeType; monsterId: string; level: number }> = {
    [hexKey(-5, 1)]: {
      name: `Dungeon: Crypt of Echoes (Z${tier})`,
      biome: 'forest',
      monsterId: 'crypt_lord',
      level: 12 + levelOffset,
    },
    [hexKey(0, -6)]: {
      name: `Dungeon: Hall of Rime (Z${tier})`,
      biome: 'tundra',
      monsterId: 'rime_boss',
      level: 14 + levelOffset,
    },
    [hexKey(-4, 6)]: {
      name: `Dungeon: Abyssal Reef (Z${tier})`,
      biome: 'coast',
      monsterId: 'kraken_boss',
      level: 16 + levelOffset,
    },
    [hexKey(5, -1)]: {
      name: `Dungeon: Sunken Obelisk (Z${tier})`,
      biome: 'desert',
      monsterId: 'pharaoh',
      level: 20 + levelOffset,
    },
  };

  // 12 Ancient Towns & Settlements across all 6 Regions (Shrouded in Dusk -> Liberated & Prosperous)
  const settlementsByKey: Record<string, (typeof ANCIENT_SETTLEMENTS)[number]> = {};
  for (const s of ANCIENT_SETTLEMENTS) {
    settlementsByKey[hexKey(s.coord.q, s.coord.r)] = s;
  }

  const worldBossKey = hexKey(0, 8);

  for (let q = -MAP_RADIUS; q <= MAP_RADIUS; q++) {
    const r1 = Math.max(-MAP_RADIUS, -q - MAP_RADIUS);
    const r2 = Math.min(MAP_RADIUS, -q + MAP_RADIUS);
    for (let r = r1; r <= r2; r++) {
      const key = hexKey(q, r);
      const dist = hexDistance({ q: 0, r: 0 }, { q, r });

      // True Continent Geography across 6 Elemental Regions
      let biome: BiomeType = 'plains';
      if (key === townCoord) {
        biome = 'town';
      } else if (dist <= 2) {
        biome = 'plains';
      } else if (r <= -3) {
        biome = 'tundra'; // North: Snow & Ice
      } else if (r >= 5 && q >= -1) {
        biome = 'volcano'; // South: Obsidian Caldera
      } else if (q <= -2 && r >= 3) {
        biome = 'coast'; // Southwest: Shattered Coast & Sea
      } else if (q < 0) {
        biome = 'forest'; // West: Whispering Mire
      } else {
        biome = 'desert'; // East: Sunscorch Wastes
      }

      if (waypointCoords[key]) biome = waypointCoords[key].biome;
      if (landmarks[key]) biome = landmarks[key].biome;
      if (settlementsByKey[key]) biome = settlementsByKey[key].biome;
      if (dungeons[key]) biome = dungeons[key].biome;
      if (key === worldBossKey) biome = 'volcano';

      let feature: HexFeature = 'none';
      let monsterId: string | undefined;
      let resourceId: string | undefined;
      let settlementId: string | undefined;
      let name: string | undefined;
      let landmarkLore: string | undefined;
      let level = 1 + levelOffset;

      if (key === townCoord) {
        feature = 'town';
        name = tier === 1 ? 'Solhaven Sanctuary' : `Solhaven Outpost (Z${tier})`;
        level = 1 + levelOffset;
      } else if (settlementsByKey[key]) {
        const st = settlementsByKey[key];
        feature = 'settlement';
        settlementId = st.id;
        name = st.name;
        monsterId = st.guardianMonsterId;
        level = st.level + levelOffset;
      } else if (waypointCoords[key]) {
        feature = 'waypoint';
        name = waypointCoords[key].name;
        level = dist * 2 + levelOffset;
      } else if (landmarks[key]) {
        feature = 'landmark';
        name = landmarks[key].name;
        landmarkLore = landmarks[key].lore;
        level = Math.max(1, dist * 2) + levelOffset;
      } else if (dungeons[key]) {
        feature = 'dungeon';
        name = dungeons[key].name;
        monsterId = dungeons[key].monsterId;
        level = dungeons[key].level;
      } else if (key === worldBossKey) {
        feature = 'world_boss';
        name = zoneMeta.lastBossNameTh;
        monsterId = 'ignis_boss';
        level = zoneMeta.levelMax;
      } else {
        const roll = rand();
        if (biome === 'plains') {
          if (roll < 0.42) {
            feature = 'monster';
            if (dist <= 1) {
              monsterId = 'slime';
              level = 1 + levelOffset;
            } else if (dist === 2) {
              monsterId = roll < 0.2 ? 'slime' : 'wolf';
              level = (monsterId === 'slime' ? 1 : 3) + levelOffset;
            } else {
              monsterId = roll < 0.2 ? 'wolf' : 'goblin';
              level = (monsterId === 'wolf' ? 3 : 5) + levelOffset;
            }
          } else if (roll < 0.65) {
            feature = 'resource';
            resourceId = rand() < 0.55 ? 'herb' : 'copper';
            level = 1 + levelOffset;
          } else {
            level = Math.max(1, dist) + levelOffset;
          }
        } else if (biome === 'forest') {
          if (roll < 0.48) {
            feature = 'monster';
            monsterId = dist <= 5 ? 'spider' : 'treant';
            level = (monsterId === 'spider' ? 7 : 10) + levelOffset;
          } else if (roll < 0.68) {
            feature = 'resource';
            resourceId = 'moonwood';
            level = 8 + levelOffset;
          } else {
            level = 8 + levelOffset;
          }
        } else if (biome === 'tundra') {
          if (roll < 0.48) {
            feature = 'monster';
            monsterId = dist <= 5 ? 'yeti' : 'ice_wraith';
            level = (monsterId === 'yeti' ? 9 : 12) + levelOffset;
          } else if (roll < 0.68) {
            feature = 'resource';
            resourceId = 'frost_crystal';
            level = 10 + levelOffset;
          } else {
            level = 10 + levelOffset;
          }
        } else if (biome === 'coast') {
          if (roll < 0.48) {
            feature = 'monster';
            monsterId = dist <= 5 ? 'siren' : 'sea_drake';
            level = (monsterId === 'siren' ? 11 : 14) + levelOffset;
          } else if (roll < 0.68) {
            feature = 'resource';
            resourceId = 'sea_pearl';
            level = 12 + levelOffset;
          } else {
            level = 12 + levelOffset;
          }
        } else if (biome === 'desert') {
          if (roll < 0.48) {
            feature = 'monster';
            monsterId = dist <= 5 ? 'stalker' : 'golem';
            level = (monsterId === 'stalker' ? 14 : 17) + levelOffset;
          } else if (roll < 0.68) {
            feature = 'resource';
            resourceId = 'suncrystal';
            level = 15 + levelOffset;
          } else {
            level = 15 + levelOffset;
          }
        } else if (biome === 'volcano') {
          if (roll < 0.52) {
            feature = 'monster';
            monsterId = 'drake';
            level = 22 + levelOffset;
          } else if (roll < 0.7) {
            feature = 'resource';
            resourceId = 'obsidian_ore';
            level = 21 + levelOffset;
          } else {
            level = 21 + levelOffset;
          }
        }
      }

      tiles[key] = {
        key,
        q,
        r,
        biome,
        feature,
        level,
        name,
        monsterId,
        resourceId,
        settlementId,
        landmarkLore,
        discovered: dist <= 2 || key === worldBossKey,
        visited: key === townCoord,
        waypointUnlocked: key === townCoord,
      };
    }
  }

  return tiles;
}

export function revealAround(
  tiles: Record<string, HexTile>,
  center: AxialCoord,
  radius = 2
): Record<string, HexTile> {
  const next = { ...tiles };
  let changed = false;
  const centerKey = hexKey(center.q, center.r);
  if (next[centerKey] && (!next[centerKey].visited || !next[centerKey].discovered)) {
    next[centerKey] = { ...next[centerKey], discovered: true, visited: true };
    changed = true;
  }
  for (const key of Object.keys(next)) {
    const t = next[key];
    if (!t.discovered && hexDistance(center, { q: t.q, r: t.r }) <= radius) {
      next[key] = { ...t, discovered: true };
      changed = true;
    }
  }
  return changed ? next : tiles;
}

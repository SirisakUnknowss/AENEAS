import { ClassId, Item } from '../types/game';

export const CLASS_AVATAR: Record<ClassId, string> = {
  vanguard: './assets/avatar-vanguard.jpg',
  arcanist: './assets/avatar-arcanist.jpg',
  pathfinder: './assets/avatar-pathfinder.jpg',
  runesmith: './assets/avatar-runesmith.jpg',
  pyromancer: './assets/avatar-pyromancer.jpg',
  tidecaller: './assets/avatar-tidecaller.jpg',
  shadowblade: './assets/avatar-shadowblade.jpg',
  druid: './assets/avatar-druid.jpg',
  monk: './assets/avatar-monk.jpg',
  chronomancer: './assets/avatar-chronomancer.jpg',
  valkyrie: './assets/avatar-valkyrie.jpg',
  alchemist: './assets/avatar-alchemist.jpg',
};

export const TITLE_BG_ART = './assets/title-bg.jpg';
export const WORLD_MAP_ART = './assets/world-map-aetheria.jpg';

export const UI_ART = {
  panelFrame: './assets/ui/panel-frame.jpg',
  parchmentBg: './assets/ui/parchment-bg.jpg',
};

export const MAP_FEATURE_ART = {
  waypoint: './assets/tiles/map-waypoint.jpg',
  landmark: './assets/tiles/map-landmark.jpg',
  resource: './assets/tiles/map-resource.jpg',
  settlementShrouded: './assets/tiles/settlement-shrouded.jpg',
  settlementRadiant: './assets/tiles/tile-town.jpg',
};

export const TILE_ART: Record<string, string> = {
  town: './assets/tiles/tile-town.jpg',
  plains: './assets/title-bg.jpg',
  forest: './assets/cards/card-treant.jpg',
  tundra: './assets/avatar-arcanist.jpg',
  coast: './assets/avatar-tidecaller.jpg',
  desert: './assets/cards/card-golem.jpg',
  volcano: './assets/cards/card-drake.jpg',
};

export const MONSTER_ART: Record<string, string> = {
  slime: './assets/cards/card-slime.jpg',
  wolf: './assets/cards/card-wolf.jpg',
  goblin: './assets/cards/card-goblin.jpg',
  spider: './assets/cards/card-spider.jpg',
  treant: './assets/cards/card-treant.jpg',
  crypt_lord: './assets/cards/card-crypt-lord.jpg',
  yeti: './assets/cards/card-golem.jpg',
  ice_wraith: './assets/cards/card-crypt-lord.jpg',
  rime_boss: './assets/avatar-arcanist.jpg',
  siren: './assets/avatar-tidecaller.jpg',
  sea_drake: './assets/cards/card-drake.jpg',
  kraken_boss: './assets/cards/card-ignis.jpg',
  stalker: './assets/cards/card-stalker.jpg',
  golem: './assets/cards/card-golem.jpg',
  pharaoh: './assets/cards/card-pharaoh.jpg',
  drake: './assets/cards/card-drake.jpg',
  ignis_boss: './assets/cards/card-ignis.jpg',
};

// 4-frame horizontal sprite sheets ([IDLE | WINDUP | ATTACK_SWING | HIT])
export const HERO_SPRITE_SHEET: Partial<Record<ClassId, string>> = {
  vanguard: './assets/sprites/sheet-hero-vanguard.png',
  arcanist: './assets/sprites/sheet-hero-arcanist.png',
  pathfinder: './assets/sprites/sheet-hero-pathfinder.png',
  runesmith: './assets/sprites/sheet-hero-runesmith.png',
  pyromancer: './assets/sprites/sheet-hero-pyromancer.png',
  tidecaller: './assets/sprites/sheet-hero-tidecaller.png',
  shadowblade: './assets/sprites/sheet-hero-shadowblade.png',
  druid: './assets/sprites/sheet-hero-druid.png',
  monk: './assets/sprites/sheet-hero-monk.png',
  chronomancer: './assets/sprites/sheet-hero-chronomancer.png',
  valkyrie: './assets/sprites/sheet-hero-valkyrie.png',
  alchemist: './assets/sprites/sheet-hero-alchemist.png',
};

export const MONSTER_SPRITE_SHEET: Record<string, string> = {
  wolf: './assets/sprites/sheet-monster-wolf.png',
  slime: './assets/sprites/sheet-monster-slime.png',
  treant: './assets/sprites/sheet-monster-treant.png',
  spider: './assets/sprites/sheet-monster-spider.png',
  goblin: './assets/sprites/sheet-monster-goblin.png',
  crypt_lord: './assets/sprites/sheet-monster-crypt_lord.png',
  yeti: './assets/sprites/sheet-monster-yeti.png',
  ice_wraith: './assets/sprites/sheet-monster-ice_wraith.png',
  rime_boss: './assets/sprites/sheet-monster-rime_boss.png',
  siren: './assets/sprites/sheet-monster-siren.png',
  sea_drake: './assets/sprites/sheet-monster-sea_drake.png',
  kraken_boss: './assets/sprites/sheet-monster-kraken_boss.png',
  stalker: './assets/sprites/sheet-monster-stalker.png',
  golem: './assets/sprites/sheet-monster-golem.png',
  pharaoh: './assets/sprites/sheet-monster-pharaoh.png',
  drake: './assets/sprites/sheet-monster-drake.png',
  ignis_boss: './assets/sprites/sheet-monster-ignis_boss.png',
};

// Single-pose full-body transparent fallback sprites
export const HERO_BATTLE_SPRITE: Partial<Record<ClassId, string>> = {
  vanguard: './assets/sprites/hero-vanguard.png',
};

export const MONSTER_BATTLE_SPRITE: Record<string, string> = {
  spider: './assets/sprites/monster-spider.png',
  slime: './assets/sprites/monster-slime.png',
  golem: './assets/sprites/monster-golem.png',
};

export const ARENA_BACKDROP_ART: Record<string, string> = {
  forest: './assets/arenas/arena-forest.jpg',
  plains: './assets/arenas/arena-plains.jpg',
  tundra: './assets/arenas/arena-tundra.jpg',
  coast: './assets/arenas/arena-coast.jpg',
  desert: './assets/arenas/arena-desert.jpg',
  volcano: './assets/arenas/arena-volcano.jpg',
  town: './assets/arenas/arena-plains.jpg',
};

export function getItemImage(item: Item): string {
  if (item.slot === 'armor') return './assets/item-armor.jpg';
  if (item.slot === 'ring' || item.slot === 'necklace') return './assets/item-accessory.jpg';

  const lower = item.name.toLowerCase();
  if (lower.includes('staff') || lower.includes('arcanist') || lower.includes('pyromancer') || lower.includes('tidecaller')) {
    return './assets/item-staff.jpg';
  }
  if (lower.includes('bow') || lower.includes('pathfinder')) return './assets/item-bow.jpg';
  if (lower.includes('hammer') || lower.includes('runesmith') || lower.includes('halberd')) {
    return './assets/item-hammer.jpg';
  }
  return './assets/item-sword.jpg';
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CloudFog, Compass, Gem, Sun, Swords } from './GameIcons';
import { CLASS_AVATAR, MAP_FEATURE_ART, MONSTER_ART, TILE_ART, UI_ART, WORLD_MAP_ART } from '../data/artAssets';
import { SETTLEMENT_BY_ID } from '../data/settlementData';
import {
  BIOME_META,
  CLASSES,
  MONSTERS,
  QUESTS,
  RESOURCE_TEMPLATES,
  scaleMonsterForZone,
} from '../data/worldData';
import { axialToPixel, HEX_SIZE, hexCorners, hexDistance } from '../engine/hexMath';
import { AxialCoord, BiomeType, HexTile, PlayerState, RemotePlayer } from '../types/game';

interface HexMapCanvasProps {
  tiles: Record<string, HexTile>;
  player: PlayerState;
  remotePlayers: RemotePlayer[];
  selectedTileKey: string | null;
  onSelectTile: (tile: HexTile) => void;
  onMoveToTile: (tile: HexTile) => void;
  centerRequestCounter: number;
}

const canvasImageCache: Record<string, HTMLImageElement> = {};

function getLoadedImage(src: string | undefined): HTMLImageElement | null {
  if (!src) return null;
  let img = canvasImageCache[src];
  if (!img) {
    img = new Image();
    img.src = src;
    canvasImageCache[src] = img;
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

const BIOME_3D_STYLE: Record<
  BiomeType,
  { elevation: number; sideLight: string; sideDark: string; tint: string; imgAlpha: number }
> = {
  town: { elevation: 8, sideLight: '#9c7c48', sideDark: '#6b5129', tint: 'rgba(217,197,152,0.12)', imgAlpha: 1.0 },
  plains: { elevation: 5, sideLight: '#6b8042', sideDark: '#47572a', tint: 'rgba(163,191,108,0.42)', imgAlpha: 0.72 },
  forest: { elevation: 6, sideLight: '#3f5e42', sideDark: '#263c28', tint: 'rgba(72,115,78,0.42)', imgAlpha: 0.76 },
  tundra: { elevation: 8, sideLight: '#8eaec0', sideDark: '#5d7c8f', tint: 'rgba(218,236,245,0.62)', imgAlpha: 0.55 },
  coast: { elevation: 2, sideLight: '#3b7387', sideDark: '#234c5c', tint: 'rgba(92,168,188,0.52)', imgAlpha: 0.65 },
  desert: { elevation: 5, sideLight: '#b08645', sideDark: '#7d5a26', tint: 'rgba(224,188,120,0.44)', imgAlpha: 0.75 },
  volcano: { elevation: 8, sideLight: '#5c3b34', sideDark: '#361f1b', tint: 'rgba(115,52,40,0.34)', imgAlpha: 0.85 },
};

function drawCircularPortrait(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number,
  borderColor: string,
  lineWidth = 2.2
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const scale = Math.max((radius * 2) / iw, (radius * 2) / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, cx - dw / 2, cy - dh * 0.42, dw, dh);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

// Draw a 3D extruded beveled hex prism (top face + 3 visible south-facing vertical side walls)
function draw3DHexExtrusion(
  ctx: CanvasRenderingContext2D,
  corners: Array<{ x: number; y: number }>,
  depth: number,
  sideLight: string,
  sideDark: string
) {
  // Pointy-top hex corners: 0=right-bottom(30°), 1=bottom(90°), 2=left-bottom(150°), 3=left-top(210°), 4=top(270°), 5=right-top(330°)
  // Visible south-facing walls are edges: (2 -> 1) [left-bottom] and (1 -> 0) [right-bottom]
  const drawWall = (a: { x: number; y: number }, b: { x: number; y: number }, fill: string) => {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(b.x, b.y + depth);
    ctx.lineTo(a.x, a.y + depth);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 24, 14, 0.45)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  };

  // Soft cast drop shadow beneath the 3D slab
  ctx.save();
  ctx.beginPath();
  corners.forEach((c, idx) => {
    const sx = c.x + 2;
    const sy = c.y + depth + 3;
    if (idx === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(28, 19, 10, 0.28)';
  ctx.fill();
  ctx.restore();

  // Left-facing lower bevel wall (catches warm light)
  drawWall(corners[2], corners[1], sideLight);
  // Right-facing lower bevel wall (in shadow)
  drawWall(corners[1], corners[0], sideDark);
}

function draw3DCarvedFogTile(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  corners: Array<{ x: number; y: number }>,
  parchmentImg: HTMLImageElement | null
) {
  // Raised 3D carved parchment/stone slab
  draw3DHexExtrusion(ctx, corners, 8, '#a68b5e', '#765e3a');

  // Top face clipped with real generated antique parchment texture + directional 3D shading
  ctx.save();
  ctx.beginPath();
  corners.forEach((c, idx) => {
    if (idx === 0) ctx.moveTo(c.x, c.y);
    else ctx.lineTo(c.x, c.y);
  });
  ctx.closePath();
  ctx.clip();

  if (parchmentImg) {
    ctx.drawImage(parchmentImg, cx - HEX_SIZE * 1.15, cy - HEX_SIZE * 1.15, HEX_SIZE * 2.3, HEX_SIZE * 2.3);
  } else {
    ctx.fillStyle = '#e5d1a7';
    ctx.fillRect(cx - HEX_SIZE, cy - HEX_SIZE, HEX_SIZE * 2, HEX_SIZE * 2);
  }

  // Directional 3D lighting overlay
  const topGrad = ctx.createLinearGradient(cx - 35, cy - 35, cx + 35, cy + 35);
  topGrad.addColorStop(0, 'rgba(255, 250, 234, 0.34)');
  topGrad.addColorStop(0.55, 'rgba(220, 195, 148, 0.08)');
  topGrad.addColorStop(1, 'rgba(92, 68, 36, 0.32)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(cx - HEX_SIZE, cy - HEX_SIZE, HEX_SIZE * 2, HEX_SIZE * 2);
  ctx.restore();

  // Crisp 3D top-left highlight bevel & bottom-right shadow bevel
  ctx.beginPath();
  ctx.moveTo(corners[2].x, corners[2].y);
  ctx.lineTo(corners[3].x, corners[3].y);
  ctx.lineTo(corners[4].x, corners[4].y);
  ctx.lineTo(corners[5].x, corners[5].y);
  ctx.strokeStyle = 'rgba(255, 251, 240, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(corners[5].x, corners[5].y);
  ctx.lineTo(corners[0].x, corners[0].y);
  ctx.lineTo(corners[1].x, corners[1].y);
  ctx.lineTo(corners[2].x, corners[2].y);
  ctx.strokeStyle = 'rgba(92, 68, 36, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export const HexMapCanvas: React.FC<HexMapCanvasProps> = ({
  tiles,
  player,
  remotePlayers,
  selectedTileKey,
  onSelectTile,
  onMoveToTile,
  centerRequestCounter,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: typeof window !== 'undefined' && window.innerWidth <= 768 ? 0.96 : 1.08 });
  const cameraRef = useRef(camera);
  cameraRef.current = camera;
  const targetCamRef = useRef<{ x: number; y: number } | null>(null);
  const [hoveredTile, setHoveredTile] = useState<HexTile | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ dragging: false, moved: false, startX: 0, startY: 0, camX: 0, camY: 0, pointerId: -1 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ initialDist: number; initialZoom: number; midX: number; midY: number; camX: number; camY: number } | null>(null);

  // Preload all painted portraits, monsters, terrain textures, UI parchment, and map emblems
  useEffect(() => {
    Object.values(CLASS_AVATAR).forEach((src) => getLoadedImage(src));
    Object.values(MONSTER_ART).forEach((src) => getLoadedImage(src));
    Object.values(TILE_ART).forEach((src) => getLoadedImage(src));
    Object.values(MAP_FEATURE_ART).forEach((src) => getLoadedImage(src));
    getLoadedImage(UI_ART.parchmentBg);
    getLoadedImage(WORLD_MAP_ART);
  }, []);

  // Sort tiles top-to-bottom (Painter's Algorithm) so 3D extruded walls overlap realistically!
  const sortedTiles = useMemo(() => {
    return Object.values(tiles).sort((a, b) => {
      const pa = axialToPixel(a.q, a.r, HEX_SIZE);
      const pb = axialToPixel(b.q, b.r, HEX_SIZE);
      return pa.y - pb.y || pa.x - pb.x;
    });
  }, [tiles]);

  // Smoothly pan camera to hero when centering or moving
  useEffect(() => {
    const p = axialToPixel(player.pos.q, player.pos.r, HEX_SIZE);
    targetCamRef.current = { x: -p.x * cameraRef.current.zoom, y: -p.y * cameraRef.current.zoom };
  }, [centerRequestCounter, player.pos.q, player.pos.r]);

  const activeQuestTargets = new Set<string>();
  for (const aq of player.quests) {
    if (!aq.completed && !aq.turnedIn) {
      const def = QUESTS.find((q) => q.id === aq.questId);
      if (def?.targetId) activeQuestTargets.add(def.targetId);
    }
  }

  const pickTileAt = (clientX: number, clientY: number): HexTile | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left - rect.width / 2;
    const sy = clientY - rect.top - rect.height / 2;
    const wx = (sx - camera.x) / camera.zoom;
    const wy = (sy - camera.y) / camera.zoom;

    let closest: HexTile | null = null;
    let bestDist = HEX_SIZE * 0.96;
    for (const tile of sortedTiles) {
      const p = axialToPixel(tile.q, tile.r, HEX_SIZE);
      const d = Math.hypot(wx - p.x, wy - p.y);
      if (d < bestDist) {
        bestDist = d;
        closest = tile;
      }
    }
    return closest;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let animId = 0;

    const render = (now: number) => {
      const dpr = window.devicePixelRatio || 1;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Real Generated Antique Parchment Table Backdrop!
      const parchmentImg = getLoadedImage(UI_ART.parchmentBg);
      if (parchmentImg) {
        ctx.drawImage(parchmentImg, 0, 0, w, h);
        const vig = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, Math.max(w, h) * 0.78);
        vig.addColorStop(0, 'rgba(255, 248, 230, 0.08)');
        vig.addColorStop(1, 'rgba(54, 38, 18, 0.45)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      } else {
        const grad = ctx.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, Math.max(w, h) * 0.8);
        grad.addColorStop(0, '#eddcb9');
        grad.addColorStop(0.7, '#d6bc8c');
        grad.addColorStop(1, '#ae8d59');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Smooth camera glide when centering/moving
      if (targetCamRef.current && !dragRef.current.dragging && !pinchRef.current) {
        const cur = cameraRef.current;
        const dx = targetCamRef.current.x - cur.x;
        const dy = targetCamRef.current.y - cur.y;
        if (Math.hypot(dx, dy) < 1.5) {
          const finalX = targetCamRef.current.x;
          const finalY = targetCamRef.current.y;
          targetCamRef.current = null;
          setCamera((c) => ({ ...c, x: finalX, y: finalY }));
        } else {
          setCamera((c) => ({ ...c, x: c.x + dx * 0.16, y: c.y + dy * 0.16 }));
        }
      }

      ctx.translate(w / 2 + camera.x, h / 2 + camera.y);
      ctx.scale(camera.zoom, camera.zoom);

      const pulse = 0.5 + 0.5 * Math.sin(now / 360);
      const nowMs = Date.now();
      const liberatedIds = new Set(player.liberatedSettlements?.[player.currentZone] ?? []);

      // PASS 1: Render 3D Extruded Beveled Hex Slabs in Y-sorted order
      for (const tile of sortedTiles) {
        const { x, y } = axialToPixel(tile.q, tile.r, HEX_SIZE);

        if (!tile.discovered) {
          // Undiscovered: Raised 3D carved parchment slab using real generated parchment texture!
          const fogY = y - 3;
          const fogCorners = hexCorners(x, fogY, HEX_SIZE - 1.4);
          draw3DCarvedFogTile(ctx, x, fogY, fogCorners, parchmentImg);
          continue;
        }

        const style3d = BIOME_3D_STYLE[tile.biome];
        const liftY = y - style3d.elevation * 0.45;
        const corners = hexCorners(x, liftY, HEX_SIZE - 1.2);
        const biome = BIOME_META[tile.biome];

        // 3D Extruded Biome Side Walls
        draw3DHexExtrusion(ctx, corners, style3d.elevation, style3d.sideLight, style3d.sideDark);

        // Top Face Clip
        ctx.save();
        ctx.beginPath();
        corners.forEach((c, idx) => {
          if (idx === 0) ctx.moveTo(c.x, c.y);
          else ctx.lineTo(c.x, c.y);
        });
        ctx.closePath();
        ctx.fillStyle = biome.fill;
        ctx.fill();
        ctx.clip();

        // Render Seamless Jigsaw Piece of the Hand-Painted Ilyria World Map!
        // - Visited hexes or Liberated towns: Full vibrant crystal-clear color
        // - Discovered (unvisited) hexes: Muted grayscale teaser
        const worldMapImg = getLoadedImage(WORLD_MAP_ART);
        const isLiberatedSettlement =
          tile.feature === 'settlement' && Boolean(tile.settlementId && liberatedIds.has(tile.settlementId));
        const isShroudedSettlement = tile.feature === 'settlement' && !isLiberatedSettlement;
        const isVisited = Boolean(tile.visited || tile.biome === 'town' || isLiberatedSettlement);
        const WORLD_HALF = 660;

        if (worldMapImg) {
          ctx.save();
          if (isShroudedSettlement) {
            ctx.filter = 'grayscale(75%) brightness(0.68) contrast(1.05)';
          } else if (!isVisited) {
            ctx.filter = 'grayscale(88%) brightness(0.84) contrast(0.94)';
          }
          // Draw the continuous World Map aligned to world coordinates so every hex connects like a jigsaw!
          const elevShift = liftY - y;
          ctx.drawImage(
            worldMapImg,
            -WORLD_HALF,
            -WORLD_HALF + elevShift,
            WORLD_HALF * 2,
            WORLD_HALF * 2
          );
          ctx.restore();

          if (isShroudedSettlement) {
            // Creeping Dusk slate-charcoal veil over unliberated ancient towns (zero purple)
            ctx.fillStyle = 'rgba(26, 32, 38, 0.42)';
            ctx.fillRect(x - HEX_SIZE, liftY - HEX_SIZE, HEX_SIZE * 2, HEX_SIZE * 2);
          } else if (isLiberatedSettlement) {
            // Warm sunlit golden aura over liberated radiant towns
            ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
            ctx.fillRect(x - HEX_SIZE, liftY - HEX_SIZE, HEX_SIZE * 2, HEX_SIZE * 2);
          } else if (!isVisited) {
            // Subtle cool-sepia mist glaze on unstepped hexes so visited vs unvisited is unmistakably clear
            ctx.fillStyle = 'rgba(42, 46, 52, 0.24)';
            ctx.fillRect(x - HEX_SIZE, liftY - HEX_SIZE, HEX_SIZE * 2, HEX_SIZE * 2);
          }
        } else {
          ctx.fillStyle = isVisited ? biome.fill : '#9ca3af';
          ctx.fillRect(x - HEX_SIZE, liftY - HEX_SIZE, HEX_SIZE * 2, HEX_SIZE * 2);
        }

        // Subtle 3D top-left sunlit sheen
        const sheen = ctx.createLinearGradient(x - 36, liftY - 36, x + 36, liftY + 36);
        sheen.addColorStop(0, 'rgba(255, 250, 232, 0.22)');
        sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
        sheen.addColorStop(1, 'rgba(20, 14, 8, 0.24)');
        ctx.fillStyle = sheen;
        ctx.fillRect(x - HEX_SIZE, liftY - HEX_SIZE, HEX_SIZE * 2, HEX_SIZE * 2);
        ctx.restore();

        // Crisp 3D rim outline
        ctx.beginPath();
        corners.forEach((c, idx) => {
          if (idx === 0) ctx.moveTo(c.x, c.y);
          else ctx.lineTo(c.x, c.y);
        });
        ctx.closePath();
        ctx.strokeStyle =
          tile.key === selectedTileKey
            ? '#9e2a2b'
            : hoveredTile?.key === tile.key
            ? '#fffbeb'
            : 'rgba(255, 248, 228, 0.6)';
        ctx.lineWidth =
          tile.key === selectedTileKey ? 3 : hoveredTile?.key === tile.key ? 2.4 : 1.25;
        ctx.stroke();

        // Adjacent reachable highlight
        const distFromPlayer = hexDistance(player.pos, { q: tile.q, r: tile.r });
        if (distFromPlayer === 1) {
          ctx.strokeStyle = 'rgba(230, 194, 120, 0.85)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Quest target pulse
        const isQuestTile =
          (tile.monsterId && activeQuestTargets.has(tile.monsterId)) ||
          (tile.feature === 'resource' && activeQuestTargets.has(tile.biome));
        if (isQuestTile) {
          ctx.strokeStyle = `rgba(217, 119, 6, ${0.6 + pulse * 0.4})`;
          ctx.lineWidth = 2.8;
          ctx.stroke();
        }
      }

      // PASS 2: Landmarks, Ancient Settlements, Town Label, Monsters, Bosses & Resources
      for (const tile of sortedTiles) {
        if (!tile.discovered) continue;
        const { x, y } = axialToPixel(tile.q, tile.r, HEX_SIZE);
        const style3d = BIOME_3D_STYLE[tile.biome];
        const liftY = y - style3d.elevation * 0.45;
        const onCooldown = tile.respawnAt && tile.respawnAt > nowMs;

        if (tile.feature === 'town') {
          ctx.fillStyle = 'rgba(28, 21, 14, 0.9)';
          ctx.fillRect(x - 30, liftY + 14, 60, 14);
          ctx.strokeStyle = '#c99c46';
          ctx.lineWidth = 1;
          ctx.strokeRect(x - 30, liftY + 14, 60, 14);
          ctx.font = '700 8.5px "Cinzel", serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#f6e7c8';
          ctx.fillText('SOLHAVEN', x, liftY + 21);
        } else if (tile.feature === 'settlement' && tile.settlementId) {
          const st = SETTLEMENT_BY_ID[tile.settlementId];
          const liberated = liberatedIds.has(tile.settlementId);
          const townImg = getLoadedImage(
            liberated ? MAP_FEATURE_ART.settlementRadiant : MAP_FEATURE_ART.settlementShrouded
          );

          // Radiant dawn halo for liberated towns; subtle dusk pulse ring for shrouded towns
          ctx.beginPath();
          ctx.arc(x, liftY - 4, (liberated ? 18 : 17) + pulse * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = liberated
            ? `rgba(234, 179, 8, ${0.45 + pulse * 0.4})`
            : `rgba(148, 163, 184, ${0.35 + pulse * 0.3})`;
          ctx.lineWidth = liberated ? 2.4 : 1.8;
          ctx.stroke();

          if (townImg) {
            drawCircularPortrait(
              ctx,
              townImg,
              x,
              liftY - 4,
              15.5,
              liberated ? '#e6c278' : '#64748b',
              2.5
            );
          }

          const labelText = st?.shortName ?? 'TOWN';
          const boxW = Math.max(48, labelText.length * 6.2 + 10);
          ctx.fillStyle = liberated ? 'rgba(20, 62, 42, 0.94)' : 'rgba(30, 36, 42, 0.94)';
          ctx.fillRect(x - boxW / 2, liftY + 11, boxW, 13);
          ctx.strokeStyle = liberated ? '#e6c278' : '#94a3b8';
          ctx.lineWidth = 1;
          ctx.strokeRect(x - boxW / 2, liftY + 11, boxW, 13);
          ctx.font = '700 7.6px "Cinzel", serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = liberated ? '#fef08a' : '#cbd5e1';
          ctx.fillText(labelText, x, liftY + 17.5);
        } else if (tile.feature === 'waypoint') {
          const wpImg = getLoadedImage(MAP_FEATURE_ART.waypoint);
          if (wpImg) {
            drawCircularPortrait(
              ctx,
              wpImg,
              x,
              liftY - 4,
              15,
              tile.waypointUnlocked ? '#38bdf8' : '#a8a29e',
              2.4
            );
          }
          ctx.fillStyle = 'rgba(28, 21, 14, 0.88)';
          ctx.fillRect(x - 22, liftY + 11, 44, 12);
          ctx.font = '700 8px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = tile.waypointUnlocked ? '#bae6fd' : '#e2e8f0';
          ctx.fillText(tile.waypointUnlocked ? 'WARP' : 'ANCHOR', x, liftY + 17);
        } else if (tile.feature === 'landmark') {
          const lmImg = getLoadedImage(MAP_FEATURE_ART.landmark);
          if (lmImg) {
            drawCircularPortrait(
              ctx,
              lmImg,
              x,
              liftY - 4,
              15.5,
              tile.landmarkDiscovered ? '#e6c278' : '#b91c1c',
              2.4
            );
          }
          ctx.fillStyle = tile.landmarkDiscovered ? 'rgba(28, 21, 14, 0.9)' : 'rgba(158, 42, 43, 0.95)';
          ctx.fillRect(x - 26, liftY + 11, 52, 12);
          ctx.font = '700 7.8px "Cinzel", serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#fef3c7';
          ctx.fillText(tile.landmarkDiscovered ? 'EXPLORED' : 'DISCOVER!', x, liftY + 17);
        } else if (tile.feature === 'world_boss' && tile.monsterId) {
          const m = scaleMonsterForZone(MONSTERS[tile.monsterId], player.currentZone);
          const bossImg = getLoadedImage(MONSTER_ART[tile.monsterId]);
          if (bossImg) {
            drawCircularPortrait(ctx, bossImg, x, liftY - 4, 17, '#e6c278', 2.8);
          }
          ctx.fillStyle = 'rgba(153, 27, 27, 0.95)';
          ctx.fillRect(x - 27, liftY + 11, 54, 13);
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#fef08a';
          ctx.fillText(`LAST ${m.level}`, x, liftY + 17.5);
        } else if (tile.feature === 'dungeon' && tile.monsterId) {
          const m = scaleMonsterForZone(MONSTERS[tile.monsterId], player.currentZone);
          const dngImg = getLoadedImage(MONSTER_ART[tile.monsterId]);
          if (dngImg) {
            drawCircularPortrait(ctx, dngImg, x, liftY - 5, 15, '#e6c278', 2.4);
          }
          ctx.fillStyle = 'rgba(69, 26, 3, 0.92)';
          ctx.fillRect(x - 22, liftY + 10, 44, 12);
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#fde68a';
          ctx.fillText(`DNG ${m.level}`, x, liftY + 16.5);
        } else if (tile.feature === 'monster' && tile.monsterId && !onCooldown) {
          const m = scaleMonsterForZone(MONSTERS[tile.monsterId], player.currentZone);
          const mImg = getLoadedImage(MONSTER_ART[tile.monsterId]);
          if (mImg) {
            drawCircularPortrait(
              ctx,
              mImg,
              x,
              liftY - 5,
              13.5,
              m.level > player.level + 3 ? '#b91c1c' : '#f6e7c8',
              2.2
            );
          }
          ctx.fillStyle = 'rgba(28, 21, 14, 0.9)';
          ctx.fillRect(x - 18, liftY + 10, 36, 12);
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = m.level > player.level + 3 ? '#fca5a5' : '#fde68a';
          ctx.fillText(`Lv.${m.level}`, x, liftY + 16.5);
        } else if (tile.feature === 'resource' && tile.resourceId && !onCooldown) {
          const resImg = getLoadedImage(MAP_FEATURE_ART.resource);
          if (resImg) {
            drawCircularPortrait(ctx, resImg, x, liftY - 1, 12.5, '#e6c278', 1.8);
          }
        }
      }

      // Remote MMO adventurers
      for (const rp of remotePlayers) {
        const t = tiles[`${rp.pos.q},${rp.pos.r}`];
        if (!t || !t.discovered) continue;
        const { x, y } = axialToPixel(rp.pos.q, rp.pos.r, HEX_SIZE);
        const liftY = y - BIOME_3D_STYLE[t.biome].elevation * 0.45;
        const offsetX = 16;
        const offsetY = -14;

        const botImg = getLoadedImage(CLASS_AVATAR[rp.classId]);
        if (botImg) {
          drawCircularPortrait(ctx, botImg, x + offsetX, liftY + offsetY, 8.5, '#f6e7c8', 1.8);
        }
        ctx.fillStyle = 'rgba(28, 21, 14, 0.85)';
        ctx.fillRect(x + offsetX - 24, liftY + offsetY - 20, 48, 11);
        ctx.font = '600 8px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f6e7c8';
        ctx.fillText(rp.name, x + offsetX, liftY + offsetY - 14.5);
      }

      // Local Hero Medallion
      const pPix = axialToPixel(player.pos.q, player.pos.r, HEX_SIZE);
      const curTile = tiles[`${player.pos.q},${player.pos.r}`];
      const heroY = pPix.y - (curTile ? BIOME_3D_STYLE[curTile.biome].elevation * 0.45 : 3);
      const cls = CLASSES[player.classId];

      ctx.beginPath();
      ctx.arc(pPix.x, heroY, 19 + pulse * 4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(158, 42, 43, ${0.6 + pulse * 0.4})`;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      const heroImg = getLoadedImage(CLASS_AVATAR[player.classId]);
      if (heroImg) {
        drawCircularPortrait(ctx, heroImg, pPix.x, heroY, 16, '#f6e7c8', 2.8);
      } else {
        ctx.beginPath();
        ctx.arc(pPix.x, heroY, 15, 0, Math.PI * 2);
        ctx.fillStyle = cls.color;
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(28, 21, 14, 0.94)';
      ctx.fillRect(pPix.x - 36, heroY - 34, 72, 13);
      ctx.font = '700 9px "Cinzel", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e6c278';
      ctx.fillText(player.name, pPix.x, heroY - 27.5);

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [tiles, sortedTiles, player, remotePlayers, camera, selectedTileKey, hoveredTile]);

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    targetCamRef.current = null;
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    setCamera((c) => ({
      ...c,
      zoom: Math.min(2.1, Math.max(0.55, c.zoom * factor)),
    }));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    targetCamRef.current = null;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      // Begin pinch-to-zoom
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = {
        initialDist: Math.max(10, dist),
        initialZoom: cameraRef.current.zoom,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
        camX: cameraRef.current.x,
        camY: cameraRef.current.y,
      };
      dragRef.current.dragging = false;
      dragRef.current.moved = true;
      setHoveredTile(null);
      return;
    }

    if (e.pointerType === 'touch') {
      setHoveredTile(null);
    }

    dragRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      camX: cameraRef.current.x,
      camY: cameraRef.current.y,
      pointerId: e.pointerId,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch-to-zoom + pan
    if (activePointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const scale = dist / pinchRef.current.initialDist;
      const nextZoom = Math.min(2.1, Math.max(0.55, pinchRef.current.initialZoom * scale));
      setCamera({
        x: pinchRef.current.camX + (midX - pinchRef.current.midX),
        y: pinchRef.current.camY + (midY - pinchRef.current.midY),
        zoom: nextZoom,
      });
      return;
    }

    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect && e.pointerType !== 'touch') {
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }

    if (dragRef.current.dragging && dragRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const threshold = e.pointerType === 'touch' ? 12 : 5;
      if (Math.hypot(dx, dy) > threshold) {
        dragRef.current.moved = true;
      }
      if (dragRef.current.moved) {
        setCamera((c) => ({
          ...c,
          x: dragRef.current.camX + dx,
          y: dragRef.current.camY + dy,
        }));
      }
    } else if (e.pointerType === 'mouse') {
      setHoveredTile(pickTileAt(e.clientX, e.clientY));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    const wasMoved = dragRef.current.moved;
    const isSamePointer = dragRef.current.pointerId === e.pointerId;
    if (isSamePointer) {
      dragRef.current.dragging = false;
    }
    if (isSamePointer && !wasMoved && activePointersRef.current.size === 0) {
      const tile = pickTileAt(e.clientX, e.clientY);
      if (tile) {
        onSelectTile(tile);
        if (tile.discovered) {
          onMoveToTile(tile);
        }
      }
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) pinchRef.current = null;
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.dragging = false;
    }
  };

  const hoveredSettlement = hoveredTile?.settlementId
    ? SETTLEMENT_BY_ID[hoveredTile.settlementId]
    : null;
  const hoveredSettlementLiberated = Boolean(
    hoveredSettlement &&
      (player.liberatedSettlements?.[player.currentZone] ?? []).includes(hoveredSettlement.id)
  );
  const hoveredMonster =
    hoveredTile?.monsterId && hoveredTile.feature !== 'settlement'
      ? scaleMonsterForZone(MONSTERS[hoveredTile.monsterId], player.currentZone)
      : null;
  const hoveredResource = hoveredTile?.resourceId ? RESOURCE_TEMPLATES[hoveredTile.resourceId] : null;
  const distToHover = hoveredTile
    ? hexDistance(player.pos, { q: hoveredTile.q, r: hoveredTile.r } as AxialCoord)
    : 0;

  return (
    <div ref={containerRef} className="hex-canvas-wrap">
      <canvas
        ref={canvasRef}
        className="hex-canvas"
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={() => {
          if (activePointersRef.current.size === 0) {
            dragRef.current.dragging = false;
          }
          setHoveredTile(null);
        }}
      />

      <div className="map-zoom-controls">
        <button
          type="button"
          className="icon-btn"
          title="Zoom In"
          aria-label="Zoom in"
          onClick={() => setCamera((c) => ({ ...c, zoom: Math.min(2.1, c.zoom * 1.18) }))}
        >
          +
        </button>
        <button
          type="button"
          className="icon-btn"
          title="Zoom Out"
          aria-label="Zoom out"
          onClick={() => setCamera((c) => ({ ...c, zoom: Math.max(0.55, c.zoom * 0.85) }))}
        >
          −
        </button>
        <button
          type="button"
          className="icon-btn"
          title="Center on Hero"
          aria-label="Center map on hero"
          onClick={() => {
            const p = axialToPixel(player.pos.q, player.pos.r, HEX_SIZE);
            targetCamRef.current = { x: -p.x * cameraRef.current.zoom, y: -p.y * cameraRef.current.zoom };
          }}
        >
          ◎
        </button>
      </div>

      {hoveredTile && (
        <div
          className="hex-tooltip"
          style={{
            left: Math.min(mousePos.x + 16, (containerRef.current?.clientWidth ?? 800) - 220),
            top: Math.max(12, mousePos.y - 14),
          }}
        >
          {!hoveredTile.discovered ? (
            <div className="tt-title inline-ic">
              <CloudFog size={14} /> Uncharted
            </div>
          ) : (
            <div>
              <div className="tt-title">
                {hoveredTile.name ?? BIOME_META[hoveredTile.biome].name}
              </div>
              {hoveredSettlement && (
                <div className={`tt-badge ${hoveredSettlementLiberated ? 'resource' : 'danger'} inline-ic`}>
                  {hoveredSettlementLiberated ? <Sun size={13} /> : <CloudFog size={13} />}
                  {hoveredSettlementLiberated
                    ? `Liberated • ${hoveredSettlement.blessingName}`
                    : `Shrouded • Lv.${hoveredSettlement.level + (player.currentZone - 1) * 25}`}
                </div>
              )}
              {hoveredTile.feature === 'landmark' && (
                <div className="tt-badge resource inline-ic">
                  <Compass size={13} /> {hoveredTile.landmarkDiscovered ? 'Explored' : 'Discover (+EXP/G)'}
                </div>
              )}
              {hoveredMonster && (
                <div className="tt-badge danger inline-ic">
                  <Swords size={13} /> {hoveredMonster.name} • Lv.{hoveredMonster.level}
                </div>
              )}
              {hoveredResource && (
                <div className="tt-badge resource inline-ic">
                  <Gem size={13} /> +{hoveredResource.gold}G • +{hoveredResource.exp} EXP
                </div>
              )}
              <div className="tt-hint">
                {distToHover === 0
                  ? 'Here'
                  : hoveredTile.waypointUnlocked
                  ? 'Tap to Warp'
                  : 'Tap to Move'}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

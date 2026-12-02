import { AxialCoord, ChatMessage, ClassId, HexTile, RemotePlayer } from '../types/game';
import { getNeighbors, hexKey } from './hexMath';

export interface MMOTransport {
  connect(onPlayers: (players: RemotePlayer[]) => void, onChat: (msg: ChatMessage) => void): () => void;
  sendChat(sender: string, text: string): void;
  broadcastPosition(pos: AxialCoord, level: number): void;
}

const BOT_SEED: Array<{ name: string; classId: ClassId; level: number; pos: AxialCoord; color: string }> = [
  { name: 'LyraVael', classId: 'arcanist', level: 8, pos: { q: -3, r: 1 }, color: '#a78bfa' },
  { name: 'KaelWind', classId: 'pathfinder', level: 4, pos: { q: 1, r: -2 }, color: '#4ade80' },
  { name: 'IronSol', classId: 'vanguard', level: 15, pos: { q: 4, r: 0 }, color: '#f87171' },
  { name: 'ThornForge', classId: 'runesmith', level: 11, pos: { q: -2, r: 3 }, color: '#fbbf24' },
  { name: 'AshBlade', classId: 'vanguard', level: 21, pos: { q: 0, r: 6 }, color: '#fb7185' },
  { name: 'MiraStar', classId: 'arcanist', level: 3, pos: { q: -1, r: -1 }, color: '#38bdf8' },
];

const CHAT_LINES = [
  'LFM Crypt of Echoes dungeon! Need 1 Solari Vanguard tank.',
  'Just pulled an Epic Greatsword from a Timber Wolf pack!',
  'Careful in Sunscorch Wastes—Pharaoh Lich hits like a truck.',
  'Buying Solar Crystals in Solhaven Sanctuary, whisper me!',
  'Hit +6 enhancement on my Runic Warhammer!',
  'Ignis, Obsidian Wyrm is up at (0, 8). Defeat him to unlock Zone 2!',
  'The Astral Elf lore behind Warden of Echoes is so cool.',
  'Tip: Unlock Waypoints so you can fast-travel straight to farming zones.',
];

export class SimulatedMMOTransport implements MMOTransport {
  private tiles: Record<string, HexTile>;
  private bots: RemotePlayer[];
  private onChatCb?: (msg: ChatMessage) => void;

  constructor(tiles: Record<string, HexTile>) {
    this.tiles = tiles;
    this.bots = BOT_SEED.map((b, i) => ({
      id: `bot_${i}`,
      name: b.name,
      classId: b.classId,
      level: b.level,
      pos: { ...b.pos },
      activity: 'Farming',
      color: b.color,
    }));
  }

  connect(onPlayers: (players: RemotePlayer[]) => void, onChat: (msg: ChatMessage) => void): () => void {
    this.onChatCb = onChat;
    onPlayers([...this.bots]);

    onChat({
      id: `sys_welcome_${Date.now()}`,
      sender: 'SYSTEM',
      channel: 'system',
      text: 'Welcome to Aetheria: Hex Realms! 6 adventurers are currently exploring this realm.',
      timestamp: Date.now(),
    });

    const moveTimer = window.setInterval(() => {
      this.bots = this.bots.map((bot) => {
        if (Math.random() < 0.4) return bot;
        const validNeighbors = getNeighbors(bot.pos).filter((n) => Boolean(this.tiles[hexKey(n.q, n.r)]));
        if (validNeighbors.length === 0) return bot;
        const pick = validNeighbors[Math.floor(Math.random() * validNeighbors.length)];
        const targetTile = this.tiles[hexKey(pick.q, pick.r)];
        const activity =
          targetTile.feature === 'monster'
            ? 'In Combat'
            : targetTile.feature === 'resource'
            ? 'Gathering'
            : targetTile.feature === 'town'
            ? 'Resting in Solhaven'
            : 'Exploring';
        return {
          ...bot,
          pos: pick,
          activity,
        };
      });
      onPlayers([...this.bots]);
    }, 3200);

    const chatTimer = window.setInterval(() => {
      const bot = this.bots[Math.floor(Math.random() * this.bots.length)];
      const line = CHAT_LINES[Math.floor(Math.random() * CHAT_LINES.length)];
      onChat({
        id: `bot_chat_${Date.now()}_${Math.random()}`,
        sender: `[Lv.${bot.level}] ${bot.name}`,
        channel: 'world',
        text: line,
        timestamp: Date.now(),
      });
    }, 11500);

    return () => {
      window.clearInterval(moveTimer);
      window.clearInterval(chatTimer);
    };
  }

  sendChat(sender: string, text: string): void {
    const trimmed = text.trim();
    if (!trimmed || !this.onChatCb) return;
    this.onChatCb({
      id: `me_${Date.now()}`,
      sender,
      channel: 'world',
      text: trimmed,
      timestamp: Date.now(),
    });
  }

  broadcastPosition(_pos: AxialCoord, _level: number): void {
    // Ready to swap with WebSocket / Cloudflare Durable Objects / Supabase Realtime
  }
}

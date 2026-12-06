import React from 'react';

export interface GameIconProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  color?: string;
  strokeWidth?: number;
}

function makeIcon(iconName: string): React.FC<GameIconProps> {
  const IconComp: React.FC<GameIconProps> = ({ size = 16, className = '', style }) => {
    const px = Math.max(14, Math.round(size * 1.22));
    return (
      <img
        src={`./assets/icons/${iconName}.png`}
        alt=""
        aria-hidden="true"
        draggable={false}
        width={px}
        height={px}
        className={`game-icon ${className}`.trim()}
        style={{ width: px, height: px, ...style }}
      />
    );
  };
  IconComp.displayName = `GameIcon(${iconName})`;
  return IconComp;
}

export const ArrowLeft = makeIcon('ArrowLeft');
export const Backpack = makeIcon('Backpack');
export const BedDouble = makeIcon('BedDouble');
export const BookOpen = makeIcon('BookOpen');
export const Bot = makeIcon('Bot');
export const Castle = makeIcon('Castle');
export const CheckCircle2 = makeIcon('CheckCircle2');
export const ChevronLeft = makeIcon('ChevronLeft');
export const ChevronRight = makeIcon('ChevronRight');
export const CloudFog = makeIcon('CloudFog');
export const Coins = makeIcon('Coins');
export const Compass = makeIcon('Compass');
export const Crown = makeIcon('Crown');
export const Dices = makeIcon('Dices');
export const Dna = makeIcon('Dna');
export const Droplet = makeIcon('Droplet');
export const Flag = makeIcon('Flag');
export const Flame = makeIcon('Flame');
export const FlaskConical = makeIcon('FlaskConical');
export const Footprints = makeIcon('Footprints');
export const Gem = makeIcon('Gem');
export const Gift = makeIcon('Gift');
export const Hammer = makeIcon('Hammer');
export const Heart = makeIcon('Heart');
export const Home = makeIcon('Home');
export const Layers = makeIcon('Layers');
export const Lock = makeIcon('Lock');
export const Map = makeIcon('Map');
export const MapPin = makeIcon('MapPin');
export const MessageSquare = makeIcon('MessageSquare');
export const Moon = makeIcon('Moon');
export const Mountain = makeIcon('Mountain');
export const Play = makeIcon('Play');
export const RefreshCw = makeIcon('RefreshCw');
export const RotateCcw = makeIcon('RotateCcw');
export const ScrollText = makeIcon('ScrollText');
export const Search = makeIcon('Search');
export const Send = makeIcon('Send');
export const Shield = makeIcon('Shield');
export const Skull = makeIcon('Skull');
export const Snowflake = makeIcon('Snowflake');
export const Sparkles = makeIcon('Sparkles');
export const StarEmpty = makeIcon('StarEmpty');
export const StarFilled = makeIcon('StarFilled');
export const Sun = makeIcon('Sun');
export const Swords = makeIcon('Swords');
export const Ticket = makeIcon('Ticket');
export const Trophy = makeIcon('Trophy');
export const User = makeIcon('User');
export const Users = makeIcon('Users');
export const Wind = makeIcon('Wind');
export const X = makeIcon('X');
export const Zap = makeIcon('Zap');

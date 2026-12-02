import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Dna,
  Droplet,
  Flame,
  Heart,
  Mountain,
  Moon,
  Shield,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Wind,
  Zap,
} from './GameIcons';
import { CLASS_AVATAR, TITLE_BG_ART } from '../data/artAssets';
import { CLASSES } from '../data/worldData';
import { ClassId, ElementType } from '../types/game';

interface HeroSelectScreenProps {
  onBack: () => void;
  onConfirm: (name: string, classId: ClassId) => void;
}

export function ElementIcon({ element, size = 14 }: { element: ElementType; size?: number }) {
  switch (element) {
    case 'Solar':
      return <Sun size={size} color="#f59e0b" />;
    case 'Frost':
      return <Snowflake size={size} color="#38bdf8" />;
    case 'Gale':
      return <Wind size={size} color="#22c55e" />;
    case 'Earth':
      return <Mountain size={size} color="#ca8a04" />;
    case 'Flame':
      return <Flame size={size} color="#ef4444" />;
    case 'Tide':
      return <Droplet size={size} color="#0ea5e9" />;
    case 'Thunder':
      return <Zap size={size} color="#f59e0b" />;
    case 'Shadow':
      return <Moon size={size} color="#cbd5e1" />;
  }
}

export const HeroSelectScreen: React.FC<HeroSelectScreenProps> = ({
  onBack,
  onConfirm,
}) => {
  const allClasses = Object.values(CLASSES);
  const [selectedId, setSelectedId] = useState<ClassId>('vanguard');
  const [heroName, setHeroName] = useState('AetherHero');

  const cls = CLASSES[selectedId];

  return (
    <div className="hero-select-screen">
      <img src={TITLE_BG_ART} alt="" className="select-bg-img" aria-hidden="true" />
      <div className="select-bg-scrim" />

      <div className="select-container">
        <header className="select-header">
          <button type="button" className="fantasy-btn iron-subtle sm" onClick={onBack}>
            <ArrowLeft size={15} /> Main Menu
          </button>
          <div className="select-title-block">
            <h1>CHOOSE YOUR RADIANT CHAMPION</h1>
            <p>12 Noble Heroes of Light — Humans, Elves, Dwarves, Angels, Druids &amp; Demigods</p>
          </div>
          <div style={{ width: 112 }} />
        </header>

        {/* 7-HERO ROSTER STRIP */}
        <div className="roster-strip" role="listbox" aria-label="Playable Lineages">
          {allClasses.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active}
                className={`roster-card ${active ? 'active' : ''}`}
                style={{
                  borderColor: active ? item.color : undefined,
                  boxShadow: active ? `0 0 22px ${item.color}55` : undefined,
                }}
                onClick={() => setSelectedId(item.id)}
              >
                <img src={CLASS_AVATAR[item.id]} alt={item.name} className="roster-img" />
                <div className="roster-element-chip" style={{ borderColor: item.color }}>
                  <ElementIcon element={item.element} size={12} />
                  <span>{item.element}</span>
                </div>
                <div className="roster-scrim">
                  <div className="roster-name">{item.name}</div>
                  <div className="roster-race">{item.race}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* SELECTED HERO SPOTLIGHT */}
        <div className="select-spotlight">
          <div className="spotlight-left">
            <div className="spotlight-frame" style={{ borderColor: cls.color }}>
              <img src={CLASS_AVATAR[cls.id]} alt={cls.name} className="spotlight-img" />
              <div className="spotlight-elem-banner" style={{ borderColor: cls.color }}>
                <ElementIcon element={cls.element} size={15} />
                <span>{cls.element} Affinity</span>
              </div>
            </div>

            <div className="spotlight-stat-bar">
              <div className="sp-stat">
                <span className="inline-ic"><Swords size={12} color="#f87171" /> STR</span>
                <strong>{cls.baseStats.str}</strong>
              </div>
              <div className="sp-stat">
                <span className="inline-ic"><Sparkles size={12} color="#38bdf8" /> INT</span>
                <strong>{cls.baseStats.int}</strong>
              </div>
              <div className="sp-stat">
                <span className="inline-ic"><Zap size={12} color="#4ade80" /> AGI</span>
                <strong>{cls.baseStats.agi}</strong>
              </div>
              <div className="sp-stat">
                <span className="inline-ic"><Heart size={12} color="#eab308" /> VIT</span>
                <strong>{cls.baseStats.vit}</strong>
              </div>
            </div>
          </div>

          <div className="spotlight-right">
            <div className="spotlight-head">
              <div>
                <h2 className="spotlight-class-title">
                  {cls.name} <span className="spotlight-role">— {cls.role}</span>
                </h2>
                <div className="lore-tags-row" style={{ marginTop: 6 }}>
                  <span className="lore-chip inline-ic"><Dna size={12} /> {cls.race}</span>
                  <span className="lore-chip inline-ic"><Shield size={12} /> {cls.faction}</span>
                  <span className="lore-chip inline-ic"><Compass size={12} /> {cls.homeland}</span>
                </div>
              </div>
            </div>

            {/* LATENT PASSIVE POWER */}
            <div className="latent-power-box" style={{ borderColor: cls.color }}>
              <div className="latent-label">
                <ElementIcon element={cls.element} size={14} />
                <span>LATENT POWER — {cls.passiveName.toUpperCase()}</span>
              </div>
              <p className="latent-desc">{cls.passiveDesc}</p>
            </div>

            {/* STORY & WORLD TIE */}
            <div className="spotlight-lore-box">
              <div className="inline-ic" style={{ color: '#e6c278', fontWeight: 700, fontSize: '0.78rem', marginBottom: 4 }}>
                <BookOpen size={13} /> CHRONICLE & WORLD TIE
              </div>
              <p className="lore-text">{cls.backstory}</p>
              <p className="lore-link-text">{cls.worldConnection}</p>
            </div>

            {/* 3 CLASS SKILLS */}
            <div className="spotlight-skills-row">
              {cls.skills.map((sk) => (
                <div key={sk.id} className="sp-skill-chip">
                  <div className="sp-skill-name">{sk.name}</div>
                  <div className="muted small">Lv.{sk.unlockLevel} • {sk.mpCost} MP</div>
                </div>
              ))}
            </div>

            {/* NAME INPUT + START */}
            <div className="spotlight-confirm-row">
              <input
                type="text"
                className="fantasy-input"
                maxLength={18}
                value={heroName}
                onChange={(e) => setHeroName(e.target.value)}
                placeholder="Enter Hero Name..."
                aria-label="Hero Name"
              />
              <button
                type="button"
                className="fantasy-btn gold-primary"
                onClick={() => onConfirm(heroName.trim() || 'AetherHero', selectedId)}
              >
                <Swords size={16} />
                <span>BEGIN ADVENTURE</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

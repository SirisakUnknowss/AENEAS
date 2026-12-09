import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';
import {
  ArrowLeft,
  Dna,
  Droplet,
  Flame,
  Heart,
  Mountain,
  Moon,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Wind,
  Zap,
} from './GameIcons';
import { CLASS_AVATAR, TITLE_BG_ART } from '../data/artAssets';
import { CLASSES } from '../data/worldData';
import { soundFx } from '../engine/soundFx';
import { ClassId, ElementType } from '../types/game';
import { ModalDialog } from './ModalDialog';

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
  const [heroName, setHeroName] = useState('Aeneas');
  const [flipped, setFlipped] = useState(false);
  const [showInfoPopup, setShowInfoPopup] = useState(false);

  const cls = CLASSES[selectedId];

  const handleSelectHero = (id: ClassId) => {
    soundFx.playTap();
    setSelectedId(id);
    setFlipped(false);
  };

  const statRows = [
    { label: 'STR', val: cls.baseStats.str, color: '#f87171', icon: <Swords size={12} color="#f87171" /> },
    { label: 'INT', val: cls.baseStats.int, color: '#38bdf8', icon: <Sparkles size={12} color="#38bdf8" /> },
    { label: 'AGI', val: cls.baseStats.agi, color: '#4ade80', icon: <Zap size={12} color="#4ade80" /> },
    { label: 'VIT', val: cls.baseStats.vit, color: '#eab308', icon: <Heart size={12} color="#eab308" /> },
  ];

  return (
    <div className="hero-select-screen">
      <img src={TITLE_BG_ART} alt="" className="select-bg-img" aria-hidden="true" />
      <div className="select-bg-scrim" />

      <div className="select-container">
        <header className="select-header">
          <button type="button" className="fantasy-btn iron-subtle sm" onClick={onBack}>
            <ArrowLeft size={15} /> Back
          </button>
          <div className="select-title-block">
            <h1>CHOOSE HERO</h1>
          </div>
          <div className="select-header-spacer" />
        </header>

        {/* SELECTED HERO SPOTLIGHT — ON TOP! */}
        <div className="select-spotlight compact-spotlight">
          {/* LEFT: 3D FLIP CARD (Front = Art, Back = Base Stats) */}
          <div className="spotlight-left">
            <button
              type="button"
              className={`hero-flip-card ${flipped ? 'is-flipped' : ''}`}
              onClick={() => {
                soundFx.playTap();
                setFlipped((f) => !f);
              }}
              aria-label={flipped ? 'Show hero artwork' : 'Flip card to view hero stats'}
            >
              <div className="hero-flip-inner">
                {/* FRONT: HERO ARTWORK */}
                <div className="hero-flip-face hero-flip-front" style={{ borderColor: cls.color }}>
                  <img src={CLASS_AVATAR[cls.id]} alt={cls.name} className="spotlight-img" />
                  <span className="flip-hint-pill">
                    <RotateCw size={12} /> Stats
                  </span>
                  <div className="spotlight-elem-banner" style={{ borderColor: cls.color }}>
                    <ElementIcon element={cls.element} size={14} />
                    <span>{cls.element}</span>
                  </div>
                </div>

                {/* BACK: STATS & PASSIVE */}
                <div className="hero-flip-face hero-flip-back" style={{ borderColor: cls.color }}>
                  <div className="flip-back-head">
                    <strong>{cls.name}</strong>
                    <span className="flip-hint-pill static">
                      <RotateCw size={11} /> Art
                    </span>
                  </div>
                  <div className="flip-stat-bars">
                    {statRows.map((st) => (
                      <div key={st.label} className="flip-stat-row">
                        <span className="inline-ic flip-stat-lbl">
                          {st.icon} {st.label}
                        </span>
                        <div className="flip-stat-track">
                          <div
                            className="flip-stat-fill"
                            style={{
                              width: `${Math.min(100, Math.round((st.val / 15) * 100))}%`,
                              background: st.color,
                            }}
                          />
                        </div>
                        <strong className="flip-stat-num">{st.val}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="flip-passive-mini">
                    <span className="flip-passive-tag">{cls.passiveName}</span>
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* RIGHT: CLEAN SUMMARY + POPUP BUTTON + PLAY */}
          <div className="spotlight-right">
            <div className="spotlight-head">
              <div>
                <h2 className="spotlight-class-title">
                  {cls.name} <span className="spotlight-role">• {cls.role}</span>
                </h2>
                <div className="lore-tags-row" style={{ marginTop: 6 }}>
                  <span className="lore-chip inline-ic"><Dna size={12} /> {cls.race}</span>
                  <span className="lore-chip inline-ic"><ElementIcon element={cls.element} size={12} /> {cls.element}</span>
                </div>
              </div>
            </div>

            <div className="spotlight-quick-btns">
              <button
                type="button"
                className="btn subtle"
                onClick={() => {
                  soundFx.playTap();
                  setFlipped((f) => !f);
                }}
              >
                <RotateCw size={14} /> {flipped ? 'Show Art' : 'Flip Stats'}
              </button>
              <button
                type="button"
                className="btn subtle"
                onClick={() => {
                  soundFx.playTap();
                  setShowInfoPopup(true);
                }}
              >
                <Sparkles size={14} /> Skills
              </button>
            </div>

            {/* NAME INPUT + START */}
            <div className="spotlight-confirm-row">
              <input
                type="text"
                className="fantasy-input"
                maxLength={18}
                value={heroName}
                onChange={(e) => setHeroName(e.target.value)}
                placeholder="Hero Name..."
                aria-label="Hero Name"
              />
              <button
                type="button"
                className="fantasy-btn gold-primary"
                onClick={() => {
                  soundFx.playVictory();
                  onConfirm(heroName.trim() || 'Aeneas', selectedId);
                }}
              >
                <Swords size={16} />
                <span>PLAY</span>
              </button>
            </div>
          </div>
        </div>

        {/* 12-HERO ROSTER STRIP — BELOW SPOTLIGHT! */}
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
                onClick={() => handleSelectHero(item.id)}
              >
                <img src={CLASS_AVATAR[item.id]} alt={item.name} className="roster-img" loading="lazy" decoding="async" />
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
      </div>

      {/* HERO SKILLS POPUP */}
      <ModalDialog
        open={showInfoPopup}
        title={`${cls.name} — Skills`}
        onClose={() => setShowInfoPopup(false)}
        maxWidth="460px"
      >
        <div className="hero-info-popup">
          <div className="latent-power-box" style={{ borderColor: cls.color }}>
            <div className="latent-label">
              <ElementIcon element={cls.element} size={14} />
              <span>{cls.passiveName}</span>
            </div>
            <p className="latent-desc">{cls.passiveDesc}</p>
          </div>

          <div className="popup-skill-list" style={{ marginTop: 10 }}>
            {cls.skills.map((sk) => (
              <div key={sk.id} className="sp-skill-chip">
                <div className="sp-skill-head">
                  <span className="sp-skill-name">{sk.name}</span>
                  <span className="muted small">Lv.{sk.unlockLevel} • {sk.mpCost} MP • CD {sk.cooldown}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ModalDialog>
    </div>
  );
};

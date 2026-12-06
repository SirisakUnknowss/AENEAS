import React, { useState } from 'react';
import { BookOpen, Compass, Play, Shield, Swords } from './GameIcons';
import { CLASS_AVATAR, TITLE_BG_ART } from '../data/artAssets';
import { CLASSES } from '../data/worldData';
import { PlayerState } from '../types/game';

interface MainMenuProps {
  savedPlayer: PlayerState | null;
  onStartNew: () => void;
  onContinue: () => void;
  onOpenWiki: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  savedPlayer,
  onStartNew,
  onContinue,
  onOpenWiki,
}) => {
  const [showLore, setShowLore] = useState(false);
  const savedCls = savedPlayer ? CLASSES[savedPlayer.classId] : null;

  return (
    <div className="fantasy-title-screen">
      <img src={TITLE_BG_ART} alt="Solhaven Sanctuary of Ilyria" className="title-bg-img" />
      <div className="title-vignette" />
      <div className="title-embers" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="title-content">
        <div className="title-crest">
          <div className="crest-ornament">
            <Shield size={20} color="#e6c278" />
            <span>THE RADIANT ALLIANCE OF SOLHAVEN</span>
            <Swords size={20} color="#e6c278" />
          </div>
          <h1 className="title-logo">AENEAS</h1>
          <div className="title-sub">BEYOND THE CREEPING DUSK</div>
        </div>

        <div className="title-menu-panel">
          {savedPlayer && savedCls && (
            <button type="button" className="fantasy-btn gold-primary continue-btn" onClick={onContinue}>
              <img
                src={CLASS_AVATAR[savedPlayer.classId]}
                alt={savedCls.name}
                className="continue-thumb"
              />
              <div className="continue-meta">
                <span className="continue-label">CONTINUE JOURNEY</span>
                <span className="continue-sub">
                  {savedPlayer.name} • Lv.{savedPlayer.level} {savedCls.race} ({savedCls.element}) • Zone {savedPlayer.currentZone}
                </span>
              </div>
              <Play size={18} />
            </button>
          )}

          <button
            type="button"
            className={`fantasy-btn ${savedPlayer ? 'iron-secondary' : 'gold-primary'}`}
            onClick={onStartNew}
          >
            <Swords size={18} />
            <span>START ADVENTURE — CHOOSE YOUR HERO</span>
          </button>

          <button
            type="button"
            className="fantasy-btn iron-subtle"
            onClick={onOpenWiki}
          >
            <Compass size={17} />
            <span>ADVENTURER&apos;S WIKI &amp; GUIDE</span>
          </button>

          <button
            type="button"
            className="fantasy-btn iron-subtle"
            onClick={() => setShowLore((s) => !s)}
          >
            <BookOpen size={17} />
            <span>{showLore ? 'HIDE WORLD CHRONICLE' : 'WORLD CHRONICLE'}</span>
          </button>
        </div>

        {showLore && (
          <div className="title-lore-scroll">
            <div className="scroll-head">
              <Compass size={16} color="#e6c278" />
              <strong>BEYOND THE CREEPING DUSK</strong>
            </div>
            <p>
              Across the sunlit continent of <strong>Ilyria</strong>, twelve ancient towns once thrived along
              its roads, harbors, and valleys. When the <strong>Creeping Dusk</strong> began to dim the old
              Dawn Beacons from the southern Caldera, gates closed and markets fell silent—waiting for ordinary
              travelers brave enough to carry a lantern back into the gloom.
            </p>
            <p>
              Choose one of <strong>12 Radiant Heroes</strong>, gather steadfast companions in Solhaven Plaza,
              liberate all <strong>12 ancient towns</strong> back into sunlit prosperity, and record all 1,000
              Dawnlight Chronicles of Ilyria.
            </p>
          </div>
        )}

        <footer className="title-footer">
          <span>12 RADIANT HEROES</span>
          <span>•</span>
          <span>12 ANCIENT TOWNS TO LIBERATE</span>
          <span>•</span>
          <span>1,000 DAWNLIGHT CHRONICLE CARDS</span>
        </footer>
      </div>
    </div>
  );
};

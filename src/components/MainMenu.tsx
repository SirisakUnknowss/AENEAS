import React from 'react';
import { Compass, Play, Shield, Swords } from './GameIcons';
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
  const savedCls = savedPlayer ? CLASSES[savedPlayer.classId] : null;

  return (
    <div className="fantasy-title-screen">
      <img src={TITLE_BG_ART} alt="Solhaven Sanctuary of Ilyria" className="title-bg-img" fetchPriority="high" decoding="async" />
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
            <Shield size={18} color="#e6c278" />
            <span>ILIRYA</span>
            <Swords size={18} color="#e6c278" />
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
                <span className="continue-label">CONTINUE</span>
                <span className="continue-sub">
                  {savedPlayer.name} • Lv.{savedPlayer.level} • Z{savedPlayer.currentZone}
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
            <span>{savedPlayer ? 'NEW ADVENTURE' : 'PLAY'}</span>
          </button>

          <button
            type="button"
            className="fantasy-btn iron-subtle"
            onClick={onOpenWiki}
          >
            <Compass size={16} />
            <span>WIKI</span>
          </button>
        </div>
      </div>
    </div>
  );
};

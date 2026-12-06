import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Compass, Crown, Dna, Lock, Shield, Sparkles } from './GameIcons';
import { CLASS_AVATAR } from '../data/artAssets';
import { WORLD_CHRONICLE_ACTS } from '../data/loreData';
import { CLASSES } from '../data/worldData';
import { BiomeType, HexTile, PlayerState } from '../types/game';
import { ModalDialog } from './ModalDialog';

interface ChronicleModalProps {
  open: boolean;
  player: PlayerState;
  tiles: Record<string, HexTile>;
  onClose: () => void;
}

export const ChronicleModal: React.FC<ChronicleModalProps> = ({
  open,
  player,
  tiles,
  onClose,
}) => {
  const [tab, setTab] = useState<'acts' | 'lineage'>('acts');
  const cls = CLASSES[player.classId];

  // Determine which biomes the player has visited/explored (exclude pre-revealed world boss beacon)
  const discoveredBiomes = new Set<BiomeType>();
  for (const t of Object.values(tiles)) {
    if (t.visited || (t.discovered && t.biome === 'plains')) {
      discoveredBiomes.add(t.biome);
    }
  }
  const unlockedActsCount = WORLD_CHRONICLE_ACTS.filter((a) =>
    discoveredBiomes.has(a.unlockBiome)
  ).length;

  return (
    <ModalDialog
      open={open}
      title={`World Chronicle — Ilyria & The Creeping Dusk (${unlockedActsCount}/${WORLD_CHRONICLE_ACTS.length} Acts)`}
      onClose={onClose}
      maxWidth="780px"
    >
      <div className="card-modal-top">
        <div className="tab-switcher">
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'acts' ? 'active' : ''}`}
            onClick={() => setTab('acts')}
          >
            <BookOpen size={14} /> The Four Acts ({unlockedActsCount}/{WORLD_CHRONICLE_ACTS.length})
          </button>
          <button
            type="button"
            className={`tab-btn inline-ic ${tab === 'lineage' ? 'active' : ''}`}
            onClick={() => setTab('lineage')}
          >
            <Dna size={14} /> {cls.race} Chronicle
          </button>
        </div>

        <span className="muted small inline-ic">
          <Compass size={13} color="#e6c278" /> Explore new biomes to unlock lost Acts
        </span>
      </div>

      {tab === 'acts' ? (
        <div className="chronicle-list">
          {/* Prologue: Beyond the Creeping Dusk */}
          <div className="chronicle-prologue">
            <div className="chronicle-act-head">
              <span className="quest-tag main">PROLOGUE</span>
              <strong>The Creeping Dusk &amp; The Promise of Aeneas</strong>
            </div>
            <p className="lore-text">
              For generations, twelve vibrant towns linked the six regions of <strong>Ilyria</strong> by trade
              roads, aqueducts, and mountain passes, all anchored by the warm light of{' '}
              <strong>Solhaven Sanctuary</strong>. When the <strong>Creeping Dusk</strong> seeped northward from
              the Obsidian Caldera and dimmed the ancient Dawn Beacons, townsfolk barred their gates and waited
              in twilight. Like the legendary Aeneas who refused to abandon his people to the dark, ordinary
              travelers now step onto the road together—relighting one town at a time until morning returns.
            </p>
          </div>

          {WORLD_CHRONICLE_ACTS.map((act) => {
            const unlocked = discoveredBiomes.has(act.unlockBiome);
            return (
              <div
                key={act.id}
                className={`chronicle-act-card ${unlocked ? 'unlocked' : 'locked'}`}
              >
                <div className="chronicle-act-head">
                  <div className="inline-ic">
                    <span className={`quest-tag ${unlocked ? 'main' : 'side'}`}>
                      {act.actNumber}
                    </span>
                    <strong>{act.title}</strong>
                    <span className="muted small">— {act.subtitle}</span>
                  </div>
                  {unlocked ? (
                    <span className="status-pill done inline-ic">
                      <CheckCircle2 size={13} /> Unlocked
                    </span>
                  ) : (
                    <span className="muted small inline-ic">
                      <Lock size={12} /> {act.unlockHint}
                    </span>
                  )}
                </div>
                {unlocked ? (
                  <p className="lore-text" style={{ marginTop: 8 }}>
                    {act.body}
                  </p>
                ) : (
                  <p className="muted small" style={{ marginTop: 6, marginBottom: 0 }}>
                    {act.summary}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="chronicle-lineage-view">
          <div className="chronicle-lineage-banner" style={{ borderColor: cls.color }}>
            <img src={CLASS_AVATAR[player.classId]} alt={cls.name} className="chronicle-hero-img" />
            <div>
              <div className="inline-ic" style={{ color: cls.color, fontWeight: 700, fontSize: '0.82rem' }}>
                <Crown size={14} /> {cls.race} • {cls.element} Affinity
              </div>
              <h2 style={{ margin: '4px 0', fontFamily: 'Cinzel, serif', color: '#f6e7c8' }}>
                {player.name} — {cls.name}
              </h2>
              <div className="lore-tags-row">
                <span className="lore-chip inline-ic"><Shield size={12} /> {cls.faction}</span>
                <span className="lore-chip inline-ic"><Compass size={12} /> {cls.homeland}</span>
              </div>
            </div>
          </div>

          <div className="latent-power-box" style={{ borderColor: cls.color }}>
            <div className="latent-label">
              <Sparkles size={14} /> LATENT POWER — {cls.passiveName.toUpperCase()}
            </div>
            <p className="latent-desc">{cls.passiveDesc}</p>
          </div>

          <div className="chronicle-act-card unlocked">
            <strong style={{ color: '#e6c278', fontFamily: 'Cinzel, serif' }}>Lineage Origin</strong>
            <p className="lore-text" style={{ marginTop: 6 }}>{cls.backstory}</p>
            <p className="lore-link-text" style={{ marginTop: 6 }}>
              <strong>Sworn Oath & Nemesis:</strong> {cls.worldConnection}
            </p>
          </div>
        </div>
      )}
    </ModalDialog>
  );
};

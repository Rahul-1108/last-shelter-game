import React, { useState } from 'react';
import {
  Play,
  Flame,
  ShieldAlert,
  Volume2,
  VolumeX,
  Trophy,
  BookOpen,
  Crosshair,
  ChevronRight,
} from 'lucide-react';
import { CHAPTERS, ENDLESS_CONFIG, CHARACTERS } from '../data/storyData';
import { CharacterPortrait } from './CharacterPortrait';
import { soundEngine } from '../game/audio/SoundEngine';

export function LandingScreen({ highScore, onStartChapter }) {
  const [showChapters, setShowChapters] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [muted, setMuted] = useState(soundEngine.isMuted());

  const toggleMute = () => {
    const next = !muted;
    soundEngine.setMuted(next);
    setMuted(next);
  };

  return (
    <div className="relative w-full h-full overflow-y-auto bg-[#060609] text-zinc-100 flex flex-col justify-between">
      {/* Background atmospheric glow + embers */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-red-900/20 blur-[130px]" />
        <div className="absolute bottom-0 right-0 w-[520px] h-[360px] rounded-full bg-orange-900/15 blur-[120px]" />
        <div className="cinematic-vignette absolute inset-0" />
        {[...Array(16)].map((_, i) => (
          <span
            key={i}
            className="ember-particle absolute bottom-0 rounded-full bg-orange-400/80"
            style={{
              left: `${(i * 6.5 + 3) % 98}%`,
              width: `${2 + (i % 3)}px`,
              height: `${2 + (i % 3)}px`,
              animationDuration: `${5 + (i % 5) * 1.4}s`,
              animationDelay: `${(i % 6) * 0.7}s`,
            }}
          />
        ))}
      </div>

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between px-5 sm:px-10 py-4 border-b border-zinc-800/70 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-6 h-6 text-emerald-400" />
          <span className="font-mono text-xs sm:text-sm tracking-[0.22em] text-zinc-300 uppercase">
            SOVEREIGN DOOM // 2035
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-950/30 px-3 py-1 text-xs font-semibold text-amber-300">
            <Trophy className="w-3.5 h-3.5" />
            <span>BEST: {highScore.toLocaleString()}</span>
          </div>
          <button
            onClick={toggleMute}
            className="rounded-lg border border-zinc-700 bg-zinc-900/80 p-2 text-zinc-300 hover:text-white hover:border-zinc-500 transition cursor-pointer"
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-8 max-w-5xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/40 px-4 py-1 text-xs font-semibold tracking-widest text-emerald-300 uppercase mb-4">
          <Flame className="w-3.5 h-3.5 text-emerald-400" />
          Animated Comic-Action Survival • CrazyGames Ready
        </div>

        <h1 className="text-center text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white drop-shadow-[0_4px_28px_rgba(34,197,94,0.35)]">
          LAST SHELTER
        </h1>
        <p className="text-center text-sm sm:text-lg font-bold tracking-[0.35em] text-emerald-400 uppercase mt-1 mb-5">
          SOVEREIGN DOOM
        </p>

        <p className="text-center max-w-2xl text-sm sm:text-base text-zinc-300 leading-relaxed mb-8">
          Lord Malakor—the Iron Sovereign—has fractured the sky and unleashed his Iron Sentinels.
          Suit up as <strong className="text-sky-400">Commander Vex (Ironward)</strong>, rescue your
          squad, wield arc-tech weapons, and defeat Malakor inside Bunker-09!
        </p>

        {/* Primary CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 mb-10">
          <button
            onClick={() => {
              soundEngine.init();
              soundEngine.playUiClick();
              onStartChapter(1);
            }}
            className="flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-red-900/40 hover:from-red-500 hover:to-orange-500 active:scale-95 transition cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            START STORY (CH. 1)
          </button>

          <button
            onClick={() => {
              soundEngine.init();
              soundEngine.playUiClick();
              setShowChapters(!showChapters);
              setShowGuide(false);
            }}
            className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/80 px-5 py-3.5 text-sm font-semibold text-zinc-200 hover:border-orange-500/60 hover:text-white transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-orange-400" />
            CHAPTERS &amp; ARENA
          </button>

          <button
            onClick={() => {
              soundEngine.init();
              soundEngine.playUiClick();
              setShowGuide(!showGuide);
              setShowChapters(false);
            }}
            className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/80 px-5 py-3.5 text-sm font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white transition cursor-pointer"
          >
            <Crosshair className="w-4 h-4 text-amber-400" />
            CONTROLS
          </button>
        </div>

        {/* Expandable Chapters & Endless Mode */}
        {showChapters && (
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8 animate-fadeIn">
            {[...CHAPTERS, ENDLESS_CONFIG].map((ch) => (
              <button
                key={ch.id}
                onClick={() => {
                  soundEngine.playUiClick();
                  onStartChapter(ch.id);
                }}
                className="group text-left rounded-xl border border-zinc-800 bg-zinc-900/85 p-4 hover:border-orange-500/70 hover:bg-zinc-900 transition cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-orange-400">
                    {ch.code}
                  </span>
                  <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-orange-400 group-hover:translate-x-0.5 transition" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">{ch.title}</h3>
                <p className="text-xs text-zinc-400 line-clamp-2">{ch.description}</p>
              </button>
            ))}
          </div>
        )}

        {/* Controls Guide */}
        {showGuide && (
          <div className="w-full max-w-2xl rounded-xl border border-zinc-800 bg-zinc-900/90 p-5 mb-8 text-sm">
            <h3 className="font-bold text-orange-400 uppercase tracking-wider mb-3">
              Tactical Controls (Desktop &amp; Mobile)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-zinc-300 text-xs sm:text-sm">
              <div><strong className="text-white">Move:</strong> WASD / Arrow Keys (or Left Stick)</div>
              <div><strong className="text-white">Aim &amp; Shoot:</strong> Mouse + Left Click (or Right Stick)</div>
              <div><strong className="text-white">Reload:</strong> R Key / Reload Button</div>
              <div><strong className="text-white">Flashlight:</strong> F Key / Light Button</div>
              <div><strong className="text-white">Switch Weapon:</strong> 1, 2, 3 Keys / Weapon Bar</div>
              <div><strong className="text-white">Pro Tip:</strong> Shoot red barrels to wipe out swarms!</div>
            </div>
          </div>
        )}

        {/* Cast / Characters Strip */}
        <div className="w-full border-t border-zinc-800/80 pt-6">
          <p className="text-center text-[11px] font-mono uppercase tracking-[0.25em] text-zinc-500 mb-4">
            Key Survivors &amp; Tactical Units
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Object.values(CHARACTERS).map((char) => (
              <div
                key={char.id}
                className="flex items-center gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-2.5"
              >
                <CharacterPortrait speakerId={char.id} size={48} />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{char.name}</div>
                  <div className="text-[11px] text-zinc-400 truncate">{char.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="relative z-10 text-center py-3 text-[11px] text-zinc-500 border-t border-zinc-900">
        LAST SHELTER: THE FINAL DAY • Built with React, Vite &amp; Phaser 3 • Desktop &amp; Mobile Ready
      </footer>
    </div>
  );
}

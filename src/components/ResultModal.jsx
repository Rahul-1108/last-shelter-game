import React, { useState } from 'react';
import { Trophy, Skull, Share2, Copy, Check, RotateCcw, Home, ArrowRight } from 'lucide-react';
import { CHAPTERS, CHARACTERS } from '../data/storyData';
import { CharacterPortrait } from './CharacterPortrait';
import { soundEngine } from '../game/audio/SoundEngine';

export function ResultModal({
  mode, // 'chapter_complete' | 'game_over' | 'victory'
  stats,
  highScore,
  onSelectChoice,
  onRetry,
  onHome,
}) {
  const [copied, setCopied] = useState(false);
  const [choiceReply, setChoiceReply] = useState(null);
  const [pendingEffect, setPendingEffect] = useState(null);

  if (!stats) return null;

  const chapterObj = CHAPTERS.find((c) => c.id === stats.chapterId);
  const outroChoice = chapterObj?.outroChoice;

  const shareText = `SURVIVAL REPORT — LAST SHELTER: THE FINAL DAY\n🗓️ Day ${stats.day} Reached\n💀 Hollows Defeated: ${stats.kills}\n📦 Resources Collected: ${stats.resourcesCollected}\n🏆 Score: ${stats.score.toLocaleString()}\nCan you survive the Crimson Fracture?`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Moral Choice screen at end of Chapter 1, 2, 3
  if (mode === 'chapter_complete' && outroChoice) {
    const speaker = CHARACTERS[outroChoice.speaker] || CHARACTERS.arjun;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
        <div className="w-full max-w-xl rounded-2xl border border-zinc-700 bg-zinc-950 p-6 shadow-2xl">
          <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
            {chapterObj.code} CLEARED • +{400} BONUS SCORE
          </div>
          <h2 className="text-2xl font-black text-white mb-4">CRITICAL DECISION</h2>

          <div className="flex items-start gap-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 mb-5">
            <CharacterPortrait speakerId={outroChoice.speaker} size={64} />
            <div>
              <div className="text-sm font-bold mb-1" style={{ color: speaker.accent }}>
                {speaker.name}
              </div>
              <p className="text-sm text-zinc-200 leading-relaxed">
                {choiceReply || outroChoice.prompt}
              </p>
            </div>
          </div>

          {!choiceReply ? (
            <div className="space-y-2.5">
              {outroChoice.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setChoiceReply(opt.reply);
                    setPendingEffect(opt.effect);
                  }}
                  className="w-full text-left rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-100 hover:border-orange-500 hover:bg-zinc-800 transition cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : (
            <button
              onClick={() => {
                soundEngine.playUiClick();
                onSelectChoice(pendingEffect);
              }}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 py-3.5 text-sm font-bold text-white hover:from-orange-500 hover:to-red-500 transition cursor-pointer"
            >
              {stats.chapterId < 3 ? 'PROCEED TO NEXT CHAPTER' : 'VIEW FINAL SURVIVAL REPORT'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  const isVictory = mode === 'victory';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-950 p-6 shadow-2xl text-center">
        <div
          className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border ${
            isVictory
              ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-400'
              : 'border-red-500/50 bg-red-950/50 text-red-400'
          }`}
        >
          {isVictory ? <Trophy className="w-7 h-7" /> : <Skull className="w-7 h-7" />}
        </div>

        <div className="text-xs font-mono uppercase tracking-[0.25em] text-zinc-400">
          SURVIVAL REPORT
        </div>
        <h2 className="text-3xl font-black text-white mt-1 mb-1">
          {isVictory ? 'SHELTER SECURED' : 'YOU FELL IN THE ASH'}
        </h2>
        <p className="text-xs text-zinc-400 mb-5">
          {isVictory
            ? 'Humanity endures inside Bunker-09. Your choices shaped the dawn.'
            : 'The Crimson Fracture claimed another survivor. Try again!'}
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-5 text-left">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="text-[11px] text-zinc-400">FINAL SCORE</div>
            <div className="text-xl font-black font-mono text-amber-400">
              {stats.score.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="text-[11px] text-zinc-400">BEST RECORD</div>
            <div className="text-xl font-black font-mono text-white">
              {Math.max(highScore, stats.score).toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="text-[11px] text-zinc-400">HOLLOWS DEFEATED</div>
            <div className="text-lg font-bold font-mono text-red-400">{stats.kills}</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="text-[11px] text-zinc-400">RESOURCES &amp; DAY</div>
            <div className="text-lg font-bold font-mono text-emerald-400">
              {stats.resourcesCollected} • DAY {stats.day}
            </div>
          </div>
        </div>

        {/* Share Buttons */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={handleWhatsApp}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            SHARE ON WHATSAPP
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'COPIED' : 'COPY'}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2.5">
          <button
            onClick={onRetry}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-sm font-bold text-white hover:bg-orange-500 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            PLAY AGAIN
          </button>
          <button
            onClick={onHome}
            className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 transition cursor-pointer"
          >
            <Home className="w-4 h-4" />
            MENU
          </button>
        </div>
      </div>
    </div>
  );
}

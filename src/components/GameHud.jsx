import React from 'react';
import {
  Heart,
  Utensils,
  Droplets,
  Flashlight,
  Pause,
  Volume2,
  VolumeX,
  RotateCw,
  Skull,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { CHAPTERS, ENDLESS_CONFIG, WEAPONS } from '../data/storyData';

export function GameHud({
  hud,
  muted,
  onToggleMute,
  onPause,
  onSwitchWeapon,
  onReload,
  onToggleFlashlight,
  onRewardedSupply,
}) {
  if (!hud) return null;

  const chapterData =
    hud.chapterId === 'endless'
      ? ENDLESS_CONFIG
      : CHAPTERS.find((c) => c.id === hud.chapterId) || CHAPTERS[0];

  const getObjectiveStatus = (objId) => {
    const p = hud.progress || {};
    if (objId === 'supplies') return { done: p.supplies >= 3, text: `Collect Supplies (${Math.min(3, p.supplies || 0)}/3)` };
    if (objId === 'rescue_kael') return { done: p.rescue_kael >= 1, text: 'Rescue Kael near Wreckage' };
    if (objId === 'cells') return { done: p.cells >= 3, text: `Recover Power Cells (${Math.min(3, p.cells || 0)}/3)` };
    if (objId === 'rescue_elena') return { done: p.rescue_elena >= 1, text: 'Rescue Dr. Elena at Outpost' };
    if (objId === 'generator') return { done: p.generator >= 1, text: 'Activate Core Generator' };
    if (objId === 'boss') return { done: p.boss >= 1, text: 'Defeat LORD MALAKOR' };
    if (objId === 'extract') return { done: false, text: hud.extractUnlocked ? 'REACH EXTRACTION GATE!' : 'Unlock Extraction Gate' };
    return { done: false, text: `Survive Day ${hud.day}` };
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* Top Row */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Vitals */}
        <div className="pointer-events-auto rounded-xl border border-zinc-800/90 bg-zinc-950/80 backdrop-blur-md p-2.5 sm:p-3 w-44 sm:w-56 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-2">
            <span className="text-orange-400 font-bold">{chapterData.code}</span>
            <span>DAY {hud.day}</span>
          </div>

          {/* Health */}
          <div className="mb-1.5">
            <div className="flex items-center justify-between text-[11px] mb-0.5">
              <span className="flex items-center gap-1 text-red-400 font-semibold">
                <Heart className="w-3 h-3 fill-current" /> HP
              </span>
              <span className="font-mono text-zinc-200">{hud.hp}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-150"
                style={{ width: `${hud.hp}%` }}
              />
            </div>
          </div>

          {/* Food & Water */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="flex items-center justify-between text-[10px] mb-0.5 text-amber-400">
                <span className="flex items-center gap-0.5">
                  <Utensils className="w-2.5 h-2.5" /> FOOD
                </span>
                <span>{hud.food}%</span>
              </div>
              <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
                <div className="h-full bg-amber-500 transition-all" style={{ width: `${hud.food}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[10px] mb-0.5 text-sky-400">
                <span className="flex items-center gap-0.5">
                  <Droplets className="w-2.5 h-2.5" /> H2O
                </span>
                <span>{hud.water}%</span>
              </div>
              <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
                <div className="h-full bg-sky-400 transition-all" style={{ width: `${hud.water}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Top-Center: Objectives & Boss Bar */}
        <div className="hidden md:flex flex-col items-center gap-2 max-w-sm">
          <div className="rounded-xl border border-zinc-800/90 bg-zinc-950/75 backdrop-blur-md px-4 py-2.5 shadow-lg">
            <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-1 text-center">
              Mission Objectives
            </div>
            <div className="space-y-1">
              {chapterData.objectives.map((o) => {
                const st = getObjectiveStatus(o.id);
                return (
                  <div
                    key={o.id}
                    className={`flex items-center gap-2 text-xs ${
                      st.done ? 'text-emerald-400 line-through opacity-75' : 'text-zinc-100'
                    }`}
                  >
                    {st.done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 shrink-0 text-orange-400" />
                    )}
                    <span>{st.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {hud.bossHp !== null && (
            <div className="w-72 rounded-xl border border-emerald-500/60 bg-emerald-950/85 px-3 py-2 shadow-lg">
              <div className="flex justify-between text-[11px] font-bold text-emerald-200 mb-1">
                <span>LORD MALAKOR • IRON SOVEREIGN</span>
                <span>{Math.ceil(hud.bossHp)} HP</span>
              </div>
              <div className="h-2 w-full rounded-full bg-black/60 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all"
                  style={{ width: `${(hud.bossHp / (hud.bossMaxHp || 1)) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Top-Right: Score & Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="rounded-xl border border-zinc-800/90 bg-zinc-950/80 backdrop-blur-md px-3 py-2 text-right">
            <div className="text-[10px] font-mono text-zinc-400">SCORE</div>
            <div className="text-sm sm:text-base font-black text-amber-400 font-mono">
              {hud.score.toLocaleString()}
            </div>
            <div className="flex items-center justify-end gap-1 text-[10px] text-zinc-400">
              <Skull className="w-3 h-3 text-red-400" /> {hud.kills}
            </div>
          </div>

          <button
            onClick={onToggleMute}
            className="rounded-xl border border-zinc-800 bg-zinc-950/85 p-2.5 text-zinc-300 hover:text-white cursor-pointer"
            title="Mute/Unmute"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onPause}
            className="rounded-xl border border-zinc-800 bg-zinc-950/85 p-2.5 text-zinc-300 hover:text-white cursor-pointer"
            title="Pause"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Row: Weapons & Ammo */}
      <div className="flex items-end justify-center gap-2 sm:gap-3">
        <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-zinc-800/90 bg-zinc-950/85 backdrop-blur-md p-2 shadow-xl">
          {['pistol', 'shotgun', 'rifle'].map((wId, idx) => {
            const unlocked = hud.unlockedWeapons?.includes(wId);
            const active = hud.currentWeapon === wId;
            return (
              <button
                key={wId}
                disabled={!unlocked}
                onClick={() => onSwitchWeapon(wId)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-orange-600 text-white shadow'
                    : unlocked
                    ? 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                    : 'bg-zinc-950 text-zinc-600 opacity-50 cursor-not-allowed'
                }`}
              >
                <span className="text-[10px] opacity-70 mr-1">[{idx + 1}]</span>
                {wId.toUpperCase()}
              </button>
            );
          })}

          <div className="h-6 w-px bg-zinc-800 mx-1" />

          <div className="px-2 text-center min-w-[74px]">
            <div className="text-[10px] text-zinc-400 truncate max-w-[90px]">
              {WEAPONS[hud.currentWeapon]?.name}
            </div>
            <div className="font-mono text-sm font-black text-white">
              {hud.isReloading ? (
                <span className="text-amber-400 animate-pulse">RELOAD...</span>
              ) : (
                <>
                  {hud.magAmmo} <span className="text-zinc-500 text-xs">/ {hud.reserveAmmo}</span>
                </>
              )}
            </div>
          </div>

          <button
            onClick={onReload}
            className="rounded-lg border border-zinc-700 bg-zinc-900 p-2 text-zinc-300 hover:text-white cursor-pointer"
            title="Reload (R)"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleFlashlight}
            className={`rounded-lg border p-2 transition cursor-pointer ${
              hud.flashlightOn
                ? 'border-amber-500/60 bg-amber-950/50 text-amber-300'
                : 'border-zinc-700 bg-zinc-900 text-zinc-500'
            }`}
            title="Flashlight (F)"
          >
            <Flashlight className="w-4 h-4" />
          </button>

          {onRewardedSupply && (
            <button
              onClick={onRewardedSupply}
              className="rounded-lg border border-emerald-500/60 bg-emerald-950/60 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-900/70 transition cursor-pointer"
              title="Watch Rewarded Ad for Full Heal + Ammo"
            >
              +SUPPLY AD
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

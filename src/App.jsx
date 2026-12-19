import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { SurvivalScene } from './game/scenes/SurvivalScene';
import { LandingScreen } from './components/LandingScreen';
import { GameHud } from './components/GameHud';
import { MobileControls } from './components/MobileControls';
import { DialogueModal } from './components/DialogueModal';
import { ResultModal } from './components/ResultModal';
import { soundEngine } from './game/audio/SoundEngine';
import { crazyGames } from './services/crazyGamesSdk';

const HIGH_SCORE_KEY = 'last_shelter_high_score_v1';

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [chapterId, setChapterId] = useState(1);
  const [runKey, setRunKey] = useState(0);
  const [carryOver, setCarryOver] = useState({});
  const [hud, setHud] = useState(null);
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const [paused, setPaused] = useState(false);

  const [dialogue, setDialogue] = useState(null);
  const [resultModal, setResultModal] = useState(null); // { mode, stats }
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem(HIGH_SCORE_KEY);
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  const containerRef = useRef(null);
  const phaserGameRef = useRef(null);
  const sceneRef = useRef(null);

  const saveHighScore = (score) => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem(HIGH_SCORE_KEY, String(score));
    }
  };

  const startChapter = (id, nextCarryOver = {}) => {
    setResultModal(null);
    setDialogue(null);
    setPaused(false);
    setChapterId(id);
    setCarryOver(nextCarryOver);
    setScreen('playing');
    setRunKey((k) => k + 1);
  };

  useEffect(() => {
    crazyGames.init();
  }, []);

  useEffect(() => {
    if (screen !== 'playing' || !containerRef.current) return;
    crazyGames.gameplayStart();

    const config = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#050507',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0 },
          debug: false,
        },
      },
      scene: [SurvivalScene],
    };

    const game = new Phaser.Game(config);
    phaserGameRef.current = game;

    game.events.once('ready', () => {
      const scene = game.scene.getScene('SurvivalScene');
      sceneRef.current = scene;
      game.scene.start('SurvivalScene', {
        chapterId,
        carryOver,
        callbacks: {
          onHudUpdate: (snapshot) => setHud(snapshot),
          onDialogue: (lines, onDone) => {
            setDialogue({ lines, onDone });
          },
          onChapterComplete: (stats) => {
            saveHighScore(stats.score);
            crazyGames.gameplayStop();
            crazyGames.happytime();
            setResultModal({ mode: 'chapter_complete', stats });
          },
          onGameOver: (stats) => {
            saveHighScore(stats.score);
            crazyGames.gameplayStop();
            setResultModal({ mode: 'game_over', stats });
          },
        },
      });
    });

    return () => {
      soundEngine.stopAmbient();
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
        phaserGameRef.current = null;
        sceneRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, runKey]);

  const handleToggleMute = () => {
    const next = !muted;
    soundEngine.setMuted(next);
    setMuted(next);
  };

  const handleTogglePause = () => {
    const next = !paused;
    setPaused(next);
    sceneRef.current?.setPaused(next);
  };

  const handleChoiceSelect = (effect = {}) => {
    const st = resultModal?.stats;
    if (!st) return;

    const updatedStats = {
      ...st,
      hp: Math.min(100, Math.max(25, st.hp + (effect.hpDelta || 0))),
      score: st.score + (effect.bonusScore || 0),
      morale: st.morale + (effect.morale || 0),
      bonusAmmo: effect.bonusAmmo || 0,
      day: st.day + 1,
    };

    saveHighScore(updatedStats.score);

    if (st.chapterId < 3) {
      startChapter(st.chapterId + 1, updatedStats);
    } else {
      setResultModal({ mode: 'victory', stats: updatedStats });
    }
  };

  if (screen === 'landing') {
    return (
      <LandingScreen
        highScore={highScore}
        onStartChapter={(id) => startChapter(id, {})}
      />
    );
  }

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* Phaser Canvas Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Tactical HUD */}
      <GameHud
        hud={hud}
        muted={muted}
        onToggleMute={handleToggleMute}
        onPause={handleTogglePause}
        onSwitchWeapon={(w) => sceneRef.current?.switchWeapon(w)}
        onReload={() => sceneRef.current?.reloadWeapon()}
        onToggleFlashlight={() => {
          if (sceneRef.current) {
            sceneRef.current.flashlightOn = !sceneRef.current.flashlightOn;
            soundEngine.playUiClick();
          }
        }}
        onRewardedSupply={async () => {
          const ok = await crazyGames.requestAd(
            'rewarded',
            () => sceneRef.current?.setPaused(true),
            () => sceneRef.current?.setPaused(false)
          );
          if (ok) {
            sceneRef.current?.grantSupplyDrop();
          }
        }}
      />

      {/* Mobile Dual-Stick Controls */}
      <MobileControls />

      {/* Story Dialogue Overlay */}
      {dialogue && (
        <DialogueModal
          lines={dialogue.lines}
          onComplete={() => {
            const cb = dialogue.onDone;
            setDialogue(null);
            cb?.();
          }}
        />
      )}

      {/* Pause Modal */}
      {paused && !resultModal && !dialogue && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-2xl border border-zinc-700 bg-zinc-950 p-6 text-center shadow-2xl">
            <h2 className="text-xl font-black text-white tracking-wider mb-5">GAME PAUSED</h2>
            <div className="space-y-2.5">
              <button
                onClick={handleTogglePause}
                className="w-full rounded-xl bg-orange-600 py-3 text-sm font-bold text-white hover:bg-orange-500 transition cursor-pointer"
              >
                RESUME
              </button>
              <button
                onClick={() => startChapter(chapterId, {})}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 transition cursor-pointer"
              >
                RESTART CHAPTER
              </button>
              <button
                onClick={() => {
                  soundEngine.stopAmbient();
                  setScreen('landing');
                }}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-3 text-sm font-semibold text-zinc-400 hover:text-white transition cursor-pointer"
              >
                MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chapter Complete / Moral Choice / Victory / Game Over */}
      {resultModal && (
        <ResultModal
          mode={resultModal.mode}
          stats={resultModal.stats}
          highScore={highScore}
          onSelectChoice={handleChoiceSelect}
          onRetry={() => startChapter(chapterId, {})}
          onHome={() => {
            setResultModal(null);
            setScreen('landing');
          }}
        />
      )}
    </div>
  );
}

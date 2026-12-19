import React, { useEffect, useState } from 'react';
import { CHARACTERS } from '../data/storyData';
import { CharacterPortrait } from './CharacterPortrait';
import { soundEngine } from '../game/audio/SoundEngine';

export function DialogueModal({ lines, onComplete }) {
  const [index, setIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const current = lines?.[index];
  const speaker = current ? CHARACTERS[current.speaker] || CHARACTERS.arjun : null;
  const fullText = current?.text || '';
  const displayed = fullText.slice(0, charCount);
  const isFinishedTyping = charCount >= fullText.length;

  useEffect(() => {
    if (!fullText) return;
    let i = 0;
    const timer = setInterval(() => {
      i += 2;
      setCharCount(i);
      if (i >= fullText.length) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [index, fullText]);

  const handleNext = () => {
    soundEngine.playUiClick();
    if (!isFinishedTyping) {
      setCharCount(fullText.length);
      return;
    }
    if (index + 1 < lines.length) {
      setCharCount(0);
      setIndex(index + 1);
    } else {
      onComplete?.();
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!current) return null;

  return (
    <div
      onClick={handleNext}
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 backdrop-blur-[2px] p-4 sm:p-8 cursor-pointer"
    >
      <div className="w-full max-w-3xl rounded-xl border border-zinc-700/80 bg-zinc-950/95 p-4 sm:p-5 shadow-2xl shadow-black">
        <div className="flex items-start gap-4">
          <CharacterPortrait speakerId={current.speaker} size={76} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div>
                <span
                  className="text-sm sm:text-base font-bold tracking-wide uppercase"
                  style={{ color: speaker.accent }}
                >
                  {speaker.name}
                </span>
                <span className="ml-2 text-xs text-zinc-400 hidden sm:inline">
                  {speaker.role}
                </span>
              </div>
              <span className="text-[11px] font-mono text-zinc-500">
                {index + 1}/{lines.length}
              </span>
            </div>
            <p className="text-sm sm:text-base text-zinc-100 leading-relaxed min-h-[3.2rem]">
              {displayed}
            </p>
            <div className="mt-2 flex justify-end">
              <span className="text-[11px] uppercase tracking-widest text-orange-400 animate-pulse">
                {isFinishedTyping ? 'Click or Press Space to Continue ▶' : '...'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

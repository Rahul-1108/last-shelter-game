import React, { useEffect, useRef, useState } from 'react';

export function MobileControls() {
  const [isTouch] = useState(
    () => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)
  );
  const moveKnobRef = useRef(null);
  const aimKnobRef = useRef(null);

  useEffect(() => {
    window.__LAST_SHELTER_INPUT__ = {
      moveX: 0,
      moveY: 0,
      aimX: 1,
      aimY: 0,
      aimActive: false,
      firing: false,
    };
  }, []);

  if (!isTouch) return null;

  const handleStick = (e, type, knobRef) => {
    e.stopPropagation();
    const touch = e.targetTouches[0];
    if (!touch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 14;

    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    const input = window.__LAST_SHELTER_INPUT__;
    if (type === 'move') {
      input.moveX = dx / maxR;
      input.moveY = dy / maxR;
    } else {
      input.aimX = dx;
      input.aimY = dy;
      input.aimActive = dist > 8;
      input.firing = dist > 16;
    }
  };

  const resetStick = (type, knobRef) => {
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate(0px, 0px)';
    }
    const input = window.__LAST_SHELTER_INPUT__;
    if (type === 'move') {
      input.moveX = 0;
      input.moveY = 0;
    } else {
      input.aimActive = false;
      input.firing = false;
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-16 z-30 flex items-center justify-between px-5 sm:px-8">
      {/* Left Move Stick */}
      <div
        onTouchStart={(e) => handleStick(e, 'move', moveKnobRef)}
        onTouchMove={(e) => handleStick(e, 'move', moveKnobRef)}
        onTouchEnd={() => resetStick('move', moveKnobRef)}
        className="pointer-events-auto relative w-28 h-28 rounded-full border border-zinc-600/50 bg-zinc-900/40 backdrop-blur-sm flex items-center justify-center"
      >
        <div
          ref={moveKnobRef}
          className="w-11 h-11 rounded-full bg-zinc-200/70 border border-white/80 shadow"
        />
        <span className="absolute -bottom-5 text-[10px] font-mono text-zinc-400">MOVE</span>
      </div>

      {/* Right Aim & Fire Stick */}
      <div
        onTouchStart={(e) => handleStick(e, 'aim', aimKnobRef)}
        onTouchMove={(e) => handleStick(e, 'aim', aimKnobRef)}
        onTouchEnd={() => resetStick('aim', aimKnobRef)}
        className="pointer-events-auto relative w-28 h-28 rounded-full border border-red-500/40 bg-red-950/30 backdrop-blur-sm flex items-center justify-center"
      >
        <div
          ref={aimKnobRef}
          className="w-11 h-11 rounded-full bg-orange-500/80 border border-orange-200 shadow"
        />
        <span className="absolute -bottom-5 text-[10px] font-mono text-orange-400">AIM / FIRE</span>
      </div>
    </div>
  );
}

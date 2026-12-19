/**
 * Procedural high-detail Canvas 2D texture generator for Phaser 3.
 * Produces crisp top-down characters, infected enemies, vehicles, props, and lighting textures.
 */
export function generateGameTextures(scene) {
  if (scene.textures.exists('player_pistol')) return;

  const makeCanvasTex = (key, w, h, drawFn) => {
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, w, h);
    drawFn(ctx, w, h);
    tex.refresh();
  };

  // Helper: draw realistic top-down survivor with weapon
  const drawSurvivor = (ctx, w, h, { jacketColor, vestColor, weapon }) => {
    const cx = w / 2;
    const cy = h / 2;

    // Soft drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy + 3, 18, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Backpack
    ctx.fillStyle = '#27272a';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 17, cy - 11, 8, 22, 3);
    ctx.fill();
    ctx.stroke();

    // Shoulders / Tactical Jacket
    ctx.fillStyle = jacketColor;
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Tactical Vest
    ctx.fillStyle = vestColor;
    ctx.beginPath();
    ctx.roundRect(cx - 9, cy - 11, 14, 22, 4);
    ctx.fill();

    // Arms reaching forward (facing +X / right)
    ctx.fillStyle = jacketColor;
    // Left arm
    ctx.beginPath();
    ctx.roundRect(cx + 2, cy - 13, 14, 6, 3);
    ctx.fill();
    // Right arm
    ctx.beginPath();
    ctx.roundRect(cx + 2, cy + 7, 14, 6, 3);
    ctx.fill();

    // Hands
    ctx.fillStyle = '#d4a373';
    ctx.beginPath();
    ctx.arc(cx + 16, cy - 9, 3.2, 0, Math.PI * 2);
    ctx.arc(cx + 16, cy + 9, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Weapon
    if (weapon === 'pistol') {
      ctx.fillStyle = '#52525b';
      ctx.fillRect(cx + 14, cy + 3, 11, 4);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(cx + 12, cy + 3, 4, 4);
    } else if (weapon === 'shotgun') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx + 7, cy + 2, 10, 4.5);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(cx + 15, cy + 2, 15, 4);
    } else if (weapon === 'rifle') {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(cx + 8, cy + 2, 22, 4.5);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(cx + 17, cy + 2.5, 4, 3); // tactical optic glow
    }

    // Head / Ironward Armored Helmet
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.arc(cx + 1, cy, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Glowing Cyan Visor
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx + 6, cy - 4, 3.5, 8);
  };

  makeCanvasTex('player_pistol', 64, 64, (ctx, w, h) =>
    drawSurvivor(ctx, w, h, {
      jacketColor: '#334155',
      vestColor: '#1e293b',
      hairColor: '#18181b',
      weapon: 'pistol',
    })
  );

  makeCanvasTex('player_shotgun', 64, 64, (ctx, w, h) =>
    drawSurvivor(ctx, w, h, {
      jacketColor: '#334155',
      vestColor: '#1e293b',
      hairColor: '#18181b',
      weapon: 'shotgun',
    })
  );

  makeCanvasTex('player_rifle', 64, 64, (ctx, w, h) =>
    drawSurvivor(ctx, w, h, {
      jacketColor: '#334155',
      vestColor: '#1e293b',
      hairColor: '#18181b',
      weapon: 'rifle',
    })
  );

  // NPCs: Kael & Dr. Elena
  makeCanvasTex('npc_kael', 64, 64, (ctx, w, h) =>
    drawSurvivor(ctx, w, h, {
      jacketColor: '#9a3412',
      vestColor: '#431407',
      hairColor: '#292524',
      weapon: 'pistol',
    })
  );

  makeCanvasTex('npc_elena', 64, 64, (ctx, w, h) =>
    drawSurvivor(ctx, w, h, {
      jacketColor: '#cbd5e1',
      vestColor: '#0f766e',
      hairColor: '#7c2d12',
      weapon: 'pistol',
    })
  );

  // Enemy: Hollow Runner
  makeCanvasTex('enemy_runner', 56, 56, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy + 2, 16, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tattered body
    ctx.fillStyle = '#3f3f46';
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outstretched clawed arms
    ctx.fillStyle = '#7f8c7d';
    ctx.beginPath();
    ctx.roundRect(cx + 3, cy - 13, 16, 5, 2);
    ctx.roundRect(cx + 3, cy + 8, 16, 5, 2);
    ctx.fill();

    // Blood stains on hands
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(cx + 18, cy - 10.5, 3, 0, Math.PI * 2);
    ctx.arc(cx + 18, cy + 10.5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#8d9b87';
    ctx.beginPath();
    ctx.arc(cx + 2, cy, 8, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Crimson Eyes
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(cx + 7, cy - 3, 2, 0, Math.PI * 2);
    ctx.arc(cx + 7, cy + 3, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Enemy: Spore Stalker
  makeCanvasTex('enemy_stalker', 60, 60, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bioluminescent spore sacs
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(cx - 7, cy - 7, 5, 0, Math.PI * 2);
    ctx.arc(cx - 8, cy + 6, 4.5, 0, Math.PI * 2);
    ctx.arc(cx - 2, cy + 9, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(cx + 4, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#bef264';
    ctx.beginPath();
    ctx.arc(cx + 8, cy - 2.5, 2, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy + 2.5, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Enemy: Armored Brute
  makeCanvasTex('enemy_brute', 76, 76, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy + 3, 25, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heavy torso
    ctx.fillStyle = '#27272a';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Huge arms
    ctx.fillStyle = '#52525b';
    ctx.beginPath();
    ctx.roundRect(cx + 2, cy - 22, 20, 9, 4);
    ctx.roundRect(cx + 2, cy + 13, 20, 9, 4);
    ctx.fill();

    // Helmeted head
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(cx + 4, cy, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f97316';
    ctx.fillRect(cx + 9, cy - 5, 3, 10);
  });

  // Boss: Lord Malakor (Iron Sovereign — Emerald Cloak & Chrome Mask)
  makeCanvasTex('enemy_boss', 108, 108, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 52);
    grad.addColorStop(0, 'rgba(34, 197, 94, 0.52)');
    grad.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fill();

    // Flowing Emerald Cloak
    ctx.fillStyle = '#14532d';
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy, 28, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Armored Shoulder Plates
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(cx - 8, cy - 26, 22, 12, 4);
    ctx.roundRect(cx - 8, cy + 14, 22, 12, 4);
    ctx.fill();

    // Arcane Gauntlets
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.roundRect(cx + 10, cy - 24, 20, 9, 4);
    ctx.roundRect(cx + 10, cy + 15, 20, 9, 4);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(cx + 30, cy - 19.5, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 30, cy + 19.5, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Emerald Hood & Chrome Mask
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.arc(cx + 4, cy, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(cx + 7, cy, 10, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(cx + 12, cy - 3.5, 2.6, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy + 3.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Crates & Pickups
  const makeCrate = (key, bg, border, symbolColor, label) => {
    makeCanvasTex(key, 36, 36, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(4, 5, 30, 30);
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(3, 3, 30, 30, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = symbolColor;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 18, 19);
    });
  };

  makeCrate('crate_supply', '#78350f', '#f59e0b', '#fef3c7', 'S');
  makeCrate('crate_med', '#f8fafc', '#ef4444', '#dc2626', '+');
  makeCrate('crate_ammo', '#1e293b', '#38bdf8', '#7dd3fc', 'A');
  makeCrate('power_cell', '#064e3b', '#10b981', '#6ee7b7', '⚡');

  // Explosive Barrel
  makeCanvasTex('barrel_explosive', 36, 36, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.arc(19, 20, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(18, 18, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 18, 18);
  });

  // Abandoned Car Wreck
  makeCanvasTex('car_wreck', 110, 56, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.roundRect(6, 8, 100, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(4, 4, 100, 44, 10);
    ctx.fill();
    ctx.stroke();
    // Windshield & rear window
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(26, 9, 50, 34);
    ctx.fillStyle = '#475569';
    ctx.fillRect(36, 11, 28, 30);
    // Rust / damage streaks
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(10, 12, 12, 8);
    ctx.fillRect(82, 30, 14, 10);
  });

  // Concrete Wall Block
  makeCanvasTex('wall_concrete', 64, 64, (ctx) => {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#27272a';
    ctx.fillRect(2, 2, 60, 60);
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 60, 60);
    ctx.fillStyle = '#1f1f23';
    ctx.fillRect(10, 10, 18, 18);
    ctx.fillRect(36, 36, 16, 16);
  });

  // Exit Gate / Bunker Door
  makeCanvasTex('exit_gate', 80, 80, (ctx) => {
    ctx.fillStyle = '#064e3b';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(4, 4, 72, 72, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a7f3d0';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXTRACT', 40, 36);
    ctx.fillText('ZONE', 40, 52);
  });

  // Generator
  makeCanvasTex('generator', 64, 64, (ctx) => {
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(4, 4, 56, 56, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚡', 32, 32);
  });

  // Floor Asphalt Tile
  makeCanvasTex('floor_asphalt', 128, 128, (ctx) => {
    ctx.fillStyle = '#111318';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.25)';
      ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.strokeRect(0, 0, 128, 128);
  });

  // Floor Bunker Tile
  makeCanvasTex('floor_bunker', 128, 128, (ctx) => {
    ctx.fillStyle = '#161b22';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#21262d';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 124, 124);
    ctx.fillStyle = '#30363d';
    ctx.fillRect(6, 6, 4, 4);
    ctx.fillRect(118, 6, 4, 4);
    ctx.fillRect(6, 118, 4, 4);
    ctx.fillRect(118, 118, 4, 4);
  });

  // Bullets & Projectiles
  makeCanvasTex('bullet', 14, 6, (ctx) => {
    const g = ctx.createLinearGradient(0, 3, 14, 3);
    g.addColorStop(0, 'rgba(251, 191, 36, 0)');
    g.addColorStop(0.5, '#fbbf24');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 1, 14, 4);
  });

  makeCanvasTex('acid_spit', 14, 14, (ctx) => {
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(7, 7, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ecfccb';
    ctx.beginPath();
    ctx.arc(7, 7, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Blood splat
  makeCanvasTex('blood_splat', 32, 32, (ctx) => {
    ctx.fillStyle = 'rgba(127, 29, 29, 0.72)';
    ctx.beginPath();
    ctx.arc(16, 16, 8, 0, Math.PI * 2);
    ctx.arc(10, 12, 4, 0, Math.PI * 2);
    ctx.arc(22, 20, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Soft Flashlight Cone
  makeCanvasTex('light_cone', 420, 260, (ctx) => {
    const grad = ctx.createRadialGradient(20, 130, 10, 200, 130, 360);
    grad.addColorStop(0, 'rgba(255, 244, 214, 0.95)');
    grad.addColorStop(0.45, 'rgba(255, 230, 180, 0.45)');
    grad.addColorStop(1, 'rgba(255, 220, 160, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(10, 130);
    ctx.lineTo(410, 10);
    ctx.lineTo(410, 250);
    ctx.closePath();
    ctx.fill();
  });

  // Soft Ambient Circle Light
  makeCanvasTex('glow_soft', 256, 256, (ctx) => {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.25)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  });
}

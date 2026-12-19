import Phaser from 'phaser';
import { generateGameTextures } from '../graphics/TextureGenerator';
import { soundEngine } from '../audio/SoundEngine';
import { WEAPONS, CHAPTERS, ENDLESS_CONFIG } from '../../data/storyData';

export class SurvivalScene extends Phaser.Scene {
  constructor() {
    super('SurvivalScene');
  }

  init(data) {
    this.chapterId = data.chapterId ?? 1;
    this.callbacks = data.callbacks || {};
    this.carryOver = data.carryOver || {};

    this.configData =
      this.chapterId === 'endless'
        ? ENDLESS_CONFIG
        : CHAPTERS.find((c) => c.id === this.chapterId) || CHAPTERS[0];

    // Player state
    this.hp = Math.min(100, Math.max(25, this.carryOver.hp ?? 100));
    this.food = this.carryOver.food ?? 90;
    this.water = this.carryOver.water ?? 90;
    this.score = this.carryOver.score ?? 0;
    this.kills = this.carryOver.kills ?? 0;
    this.resourcesCollected = this.carryOver.resourcesCollected ?? 0;
    this.day = this.carryOver.day ?? 1;
    this.morale = this.carryOver.morale ?? 75;

    // Weapons
    this.unlockedWeapons = this.carryOver.unlockedWeapons
      ? [...this.carryOver.unlockedWeapons]
      : ['pistol'];
    if (this.chapterId >= 2 && !this.unlockedWeapons.includes('shotgun')) {
      this.unlockedWeapons.push('shotgun');
    }
    if (this.chapterId >= 3 && !this.unlockedWeapons.includes('rifle')) {
      this.unlockedWeapons.push('rifle');
    }

    this.currentWeapon = this.unlockedWeapons[this.unlockedWeapons.length - 1] || 'pistol';
    this.magAmmo = {
      pistol: WEAPONS.pistol.magSize,
      shotgun: WEAPONS.shotgun.magSize,
      rifle: WEAPONS.rifle.magSize,
    };
    this.reserveAmmo = {
      pistol: 60 + (this.carryOver.bonusAmmo || 0),
      shotgun: 24,
      rifle: 90,
    };

    this.isReloading = false;
    this.lastShotTime = 0;
    this.flashlightOn = true;
    this.isPaused = false;
    this.gameEnded = false;

    // Objectives tracking
    this.progress = {
      supplies: 0,
      rescue_kael: 0,
      cells: 0,
      rescue_elena: 0,
      generator: 0,
      boss: 0,
      extract: 0,
    };
    this.extractUnlocked = false;
    this.bossEntity = null;
    this.elapsedMs = 0;
    this.lastHudSync = 0;
    this.lastSurvivalTick = 0;
    this.endlessWaveTimer = 0;
  }

  create() {
    generateGameTextures(this);

    const { width, height } = this.configData.mapSize;
    this.physics.world.setBounds(0, 0, width, height);

    // Tiled floor
    this.add
      .tileSprite(width / 2, height / 2, width, height, this.configData.floorType)
      .setDepth(0);

    // Blood decal layer
    this.bloodGroup = this.add.group();

    // Physics groups
    this.walls = this.physics.add.staticGroup();
    this.barrels = this.physics.add.staticGroup();
    this.pickups = this.physics.add.group();
    this.bullets = this.physics.add.group({ maxSize: 120 });
    this.enemyProjectiles = this.physics.add.group({ maxSize: 60 });
    this.enemies = this.physics.add.group();

    // Build map geometry & objectives
    this._buildMap(width, height);

    // Player sprite
    this.player = this.physics.add
      .sprite(160, height / 2, `player_${this.currentWeapon}`)
      .setDepth(10)
      .setCollideWorldBounds(true);
    this.player.body.setCircle(16, 16, 16);

    // Camera
    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // Ash / weather particles
    this._createAshParticles();

    // Dynamic Darkness & Flashlight RenderTexture
    this._setupLighting();

    // Colliders
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.enemies, this.walls);
    this.physics.add.collider(this.enemies, this.enemies);
    this.physics.add.collider(this.player, this.barrels);
    this.physics.add.collider(this.enemies, this.barrels);

    this.physics.add.overlap(this.bullets, this.walls, (b) => b.destroy());
    this.physics.add.overlap(this.bullets, this.barrels, this._onBulletHitBarrel, null, this);
    this.physics.add.overlap(this.bullets, this.enemies, this._onBulletHitEnemy, null, this);
    this.physics.add.overlap(this.enemyProjectiles, this.walls, (p) => p.destroy());
    this.physics.add.overlap(this.enemyProjectiles, this.player, this._onEnemyProjHitPlayer, null, this);
    this.physics.add.overlap(this.player, this.pickups, this._onPickup, null, this);
    this.physics.add.overlap(this.player, this.enemies, this._onEnemyTouchPlayer, null, this);

    // Keyboard & Mouse Input
    this.keys = this.input.keyboard.addKeys({
      w: Phaser.Input.Keyboard.KeyCodes.W,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      r: Phaser.Input.Keyboard.KeyCodes.R,
      f: Phaser.Input.Keyboard.KeyCodes.F,
      one: Phaser.Input.Keyboard.KeyCodes.ONE,
      two: Phaser.Input.Keyboard.KeyCodes.TWO,
      three: Phaser.Input.Keyboard.KeyCodes.THREE,
    });

    this.keys.r.on('down', () => this.reloadWeapon());
    this.keys.f.on('down', () => {
      this.flashlightOn = !this.flashlightOn;
      soundEngine.playUiClick();
    });
    this.keys.one.on('down', () => this.switchWeapon('pistol'));
    this.keys.two.on('down', () => this.switchWeapon('shotgun'));
    this.keys.three.on('down', () => this.switchWeapon('rifle'));

    // Start ambient audio & intro dialogue
    soundEngine.startAmbient();
    this._syncHud(true);

    if (this.configData.introDialogue?.length) {
      this.triggerDialogue(this.configData.introDialogue);
    }

    // Handle resize for lighting RenderTexture
    this.scale.on('resize', this._onResize, this);
  }

  _buildMap(width, height) {
    // Border concrete walls
    for (let x = 32; x < width; x += 64) {
      this.walls.create(x, 32, 'wall_concrete').setDepth(5);
      this.walls.create(x, height - 32, 'wall_concrete').setDepth(5);
    }
    for (let y = 96; y < height - 64; y += 64) {
      this.walls.create(32, y, 'wall_concrete').setDepth(5);
      this.walls.create(width - 32, y, 'wall_concrete').setDepth(5);
    }

    // Interior cover blocks & wrecked cars
    const coverLayout = [
      { x: 420, y: 320, type: 'wall_concrete' },
      { x: 420, y: 384, type: 'wall_concrete' },
      { x: 420, y: height - 320, type: 'wall_concrete' },
      { x: 760, y: height / 2 - 140, type: 'car_wreck' },
      { x: 760, y: height / 2 + 180, type: 'car_wreck' },
      { x: 1080, y: 300, type: 'wall_concrete' },
      { x: 1080, y: 364, type: 'wall_concrete' },
      { x: 1120, y: height - 280, type: 'car_wreck' },
      { x: 1360, y: height / 2, type: 'wall_concrete' },
    ];

    coverLayout.forEach((c) => {
      const obj = this.walls.create(c.x, c.y, c.type).setDepth(5);
      obj.refreshBody();
    });

    // Explosive Barrels
    const barrelCoords = [
      { x: 520, y: 460 },
      { x: 860, y: 340 },
      { x: 940, y: height - 340 },
      { x: 1260, y: height / 2 - 120 },
      { x: 1380, y: height / 2 + 160 },
    ];
    barrelCoords.forEach((b) => {
      const barrel = this.barrels.create(b.x, b.y, 'barrel_explosive').setDepth(6);
      barrel.hp = 35;
      barrel.refreshBody();
    });

    // Ambient Medkits & Ammo
    this._spawnPickup(340, 220, 'crate_med');
    this._spawnPickup(660, height - 220, 'crate_ammo');
    this._spawnPickup(980, 240, 'crate_med');
    this._spawnPickup(1240, height - 220, 'crate_ammo');

    // Chapter-specific setup
    if (this.chapterId === 1) {
      this._spawnPickup(380, height - 240, 'crate_supply');
      this._spawnPickup(720, 220, 'crate_supply');
      this._spawnPickup(1020, height / 2, 'crate_supply');

      // Kael NPC
      this.npcTarget = this.physics.add
        .sprite(1160, 240, 'npc_kael')
        .setDepth(9)
        .setImmovable(true);
      this._addBeaconText(1160, 195, 'KAEL [RESCUE]', '#eab308');

      // Extraction Gate
      this.exitGate = this.physics.add
        .sprite(width - 130, height / 2, 'exit_gate')
        .setDepth(4)
        .setAlpha(0.35);

      this._spawnEnemyWave(10, ['runner', 'runner', 'runner', 'stalker']);
    } else if (this.chapterId === 2) {
      this._spawnPickup(480, 240, 'power_cell');
      this._spawnPickup(920, height - 220, 'power_cell');
      this._spawnPickup(1340, 240, 'power_cell');

      // Dr. Elena NPC
      this.npcTarget = this.physics.add
        .sprite(1440, height / 2 + 120, 'npc_elena')
        .setDepth(9)
        .setImmovable(true);
      this._addBeaconText(1440, height / 2 + 75, 'DR. ELENA [RESCUE]', '#14b8a6');

      this.exitGate = this.physics.add
        .sprite(width - 130, height / 2, 'exit_gate')
        .setDepth(4)
        .setAlpha(0.35);

      this._spawnEnemyWave(14, ['runner', 'stalker', 'runner', 'brute']);
    } else if (this.chapterId === 3) {
      // Bunker Core Generator
      this.generator = this.physics.add
        .sprite(width / 2 + 80, height / 2, 'generator')
        .setDepth(6)
        .setImmovable(true);
      this._addBeaconText(width / 2 + 80, height / 2 - 48, 'CORE GENERATOR [ACTIVATE]', '#f59e0b');

      this.exitGate = this.physics.add
        .sprite(width - 130, height / 2, 'exit_gate')
        .setDepth(4)
        .setAlpha(0.35);

      this._spawnEnemyWave(12, ['runner', 'stalker', 'brute']);
    } else {
      // Endless Arena
      this._spawnPickup(520, 320, 'crate_supply');
      this._spawnPickup(980, height - 320, 'crate_supply');
      this._spawnEnemyWave(8, ['runner', 'runner', 'stalker']);
    }
  }

  _addBeaconText(x, y, text, color) {
    this.beaconLabel = this.add
      .text(x, y, text, {
        fontSize: '12px',
        fontStyle: 'bold',
        color,
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(25);
  }

  _spawnPickup(x, y, type) {
    const p = this.pickups.create(x, y, type).setDepth(6);
    p.pickupType = type;
    this.tweens.add({
      targets: p,
      y: y - 5,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    return p;
  }

  _spawnEnemyWave(count, types) {
    const { width, height } = this.configData.mapSize;
    for (let i = 0; i < count; i++) {
      const type = types[i % types.length];
      let ex = Phaser.Math.Between(360, width - 120);
      let ey = Phaser.Math.Between(120, height - 120);
      if (this.player && Phaser.Math.Distance.Between(ex, ey, this.player.x, this.player.y) < 320) {
        ex = Math.min(width - 120, ex + 380);
      }
      this._spawnEnemy(ex, ey, type);
    }
  }

  _spawnEnemy(x, y, type) {
    const stats = {
      runner: { tex: 'enemy_runner', hp: 55, speed: 145, dmg: 12, score: 50, radius: 14 },
      stalker: { tex: 'enemy_stalker', hp: 75, speed: 95, dmg: 14, score: 85, radius: 15 },
      brute: { tex: 'enemy_brute', hp: 210, speed: 75, dmg: 24, score: 160, radius: 22 },
      boss: { tex: 'enemy_boss', hp: 1100, speed: 88, dmg: 30, score: 1000, radius: 32 },
    }[type];

    const enemy = this.enemies.create(x, y, stats.tex).setDepth(9);
    enemy.enemyType = type;
    enemy.hp = stats.hp;
    enemy.maxHp = stats.hp;
    enemy.speed = stats.speed;
    enemy.dmg = stats.dmg;
    enemy.scoreValue = stats.score;
    enemy.lastAttack = 0;
    enemy.lastSpit = 0;
    enemy.aggro = type === 'boss';
    enemy.body.setCircle(stats.radius, enemy.width / 2 - stats.radius, enemy.height / 2 - stats.radius);
    enemy.setCollideWorldBounds(true);

    if (type === 'boss') {
      this.bossEntity = enemy;
      this.tweens.add({
        targets: enemy,
        scaleX: 1.07,
        scaleY: 1.07,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    return enemy;
  }

  grantSupplyDrop() {
    this.hp = 100;
    this.food = 100;
    this.water = 100;
    this.reserveAmmo.pistol += 36;
    this.reserveAmmo.shotgun += 12;
    this.reserveAmmo.rifle += 45;
    soundEngine.playPickup('medkit');
    this.cameras.main.flash(220, 56, 189, 248);
    this._syncHud();
  }

  _createAshParticles() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xfbbf24, 0.7);
    g.fillCircle(2, 2, 2);
    g.generateTexture('ash_dot', 4, 4);
    g.destroy();

    this.add
      .particles(0, 0, 'ash_dot', {
        x: { min: 0, max: this.scale.width },
        y: -10,
        lifespan: 4500,
        speedY: { min: 35, max: 75 },
        speedX: { min: -25, max: 15 },
        scale: { start: 1, end: 0.2 },
        alpha: { start: 0.6, end: 0 },
        quantity: 1,
        frequency: 140,
      })
      .setScrollFactor(0)
      .setDepth(22);
  }

  _setupLighting() {
    const w = this.scale.width;
    const h = this.scale.height;
    this.darknessRT = this.add.renderTexture(0, 0, w, h).setOrigin(0, 0).setScrollFactor(0).setDepth(20);
    this.lightConeBrush = this.make.image({ key: 'light_cone', add: false }).setOrigin(0.05, 0.5);
    this.glowBrush = this.make.image({ key: 'glow_soft', add: false }).setOrigin(0.5, 0.5);
  }

  _onResize(gameSize) {
    if (this.darknessRT) {
      this.darknessRT.resize(gameSize.width, gameSize.height);
    }
  }

  update(time, delta) {
    if (this.isPaused || this.gameEnded) return;

    this.elapsedMs += delta;

    // Survival hunger/thirst drain every 3 seconds
    if (time - this.lastSurvivalTick > 3000) {
      this.lastSurvivalTick = time;
      this.food = Math.max(0, this.food - 1.5);
      this.water = Math.max(0, this.water - 2.0);

      if (this.food > 60 && this.water > 60 && this.hp < 100) {
        this.hp = Math.min(100, this.hp + 1.5);
      }
      if (this.food === 0 || this.water === 0) {
        this._damagePlayer(3);
      }
    }

    this._handleMovement();
    this._handleAimAndShoot(time);
    this._updateEnemies(time);
    this._checkObjectives();
    this._updateLighting();

    // Endless mode escalation
    if (this.chapterId === 'endless') {
      this.endlessWaveTimer += delta;
      if (this.endlessWaveTimer > 18000) {
        this.endlessWaveTimer = 0;
        this.day += 1;
        this.score += 150;
        if (this.day === 2 && !this.unlockedWeapons.includes('shotgun')) {
          this.unlockedWeapons.push('shotgun');
          this.switchWeapon('shotgun');
        }
        if (this.day === 4 && !this.unlockedWeapons.includes('rifle')) {
          this.unlockedWeapons.push('rifle');
          this.switchWeapon('rifle');
        }
        this._spawnEnemyWave(4 + this.day * 2, ['runner', 'stalker', 'brute']);
        this._spawnPickup(
          Phaser.Math.Between(200, this.configData.mapSize.width - 200),
          Phaser.Math.Between(200, this.configData.mapSize.height - 200),
          Math.random() > 0.4 ? 'crate_supply' : 'crate_med'
        );
      }
    }

    if (time - this.lastHudSync > 100) {
      this.lastHudSync = time;
      this._syncHud();
    }
  }

  _handleMovement() {
    const mobileInput = window.__LAST_SHELTER_INPUT__ || {};
    let vx = 0;
    let vy = 0;

    if (this.keys.a.isDown || this.keys.left.isDown) vx -= 1;
    if (this.keys.d.isDown || this.keys.right.isDown) vx += 1;
    if (this.keys.w.isDown || this.keys.up.isDown) vy -= 1;
    if (this.keys.s.isDown || this.keys.down.isDown) vy += 1;

    if (mobileInput.moveX || mobileInput.moveY) {
      vx = mobileInput.moveX;
      vy = mobileInput.moveY;
    }

    const baseSpeed = this.water > 10 ? 225 : 165;
    const vec = new Phaser.Math.Vector2(vx, vy);
    if (vec.lengthSq() > 0) {
      vec.normalize().scale(baseSpeed);
    }
    this.player.setVelocity(vec.x, vec.y);
  }

  _handleAimAndShoot(time) {
    const mobileInput = window.__LAST_SHELTER_INPUT__ || {};
    const pointer = this.input.activePointer;

    if (mobileInput.aimActive) {
      this.player.rotation = Math.atan2(mobileInput.aimY, mobileInput.aimX);
    } else {
      const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.player.rotation = Phaser.Math.Angle.Between(
        this.player.x,
        this.player.y,
        worldPoint.x,
        worldPoint.y
      );
    }

    const wantsShoot = pointer.isDown || mobileInput.firing;
    if (wantsShoot) {
      this._tryFire(time);
    }
  }

  _tryFire(time) {
    if (this.isReloading) return;
    const w = WEAPONS[this.currentWeapon];
    if (time - this.lastShotTime < w.fireRate) return;

    if (this.magAmmo[this.currentWeapon] <= 0) {
      this.lastShotTime = time;
      soundEngine.playEmptyClick();
      this.reloadWeapon();
      return;
    }

    this.lastShotTime = time;
    this.magAmmo[this.currentWeapon] -= 1;
    soundEngine.playGunshot(this.currentWeapon);

    // Muzzle position
    const muzzleDist = 26;
    const mx = this.player.x + Math.cos(this.player.rotation) * muzzleDist;
    const my = this.player.y + Math.sin(this.player.rotation) * muzzleDist;

    for (let i = 0; i < w.pellets; i++) {
      const angle = this.player.rotation + Phaser.Math.FloatBetween(-w.spread, w.spread);
      const bullet = this.bullets.get(mx, my, 'bullet');
      if (bullet) {
        bullet.setActive(true).setVisible(true).setDepth(11);
        bullet.rotation = angle;
        bullet.damage = w.damage;
        bullet.body.reset(mx, my);
        bullet.setVelocity(Math.cos(angle) * w.speed, Math.sin(angle) * w.speed);
        this.time.delayedCall(900, () => {
          if (bullet.active) bullet.destroy();
        });
      }
    }

    // Alert nearby enemies via gunfire noise
    this.enemies.getChildren().forEach((e) => {
      if (
        e.active &&
        Phaser.Math.Distance.Between(this.player.x, this.player.y, e.x, e.y) < w.noiseRadius
      ) {
        e.aggro = true;
      }
    });

    this.cameras.main.shake(50, 0.0025);
    this._syncHud();
  }

  reloadWeapon() {
    if (this.isReloading) return;
    const w = WEAPONS[this.currentWeapon];
    const needed = w.magSize - this.magAmmo[this.currentWeapon];
    if (needed <= 0 || this.reserveAmmo[this.currentWeapon] <= 0) return;

    this.isReloading = true;
    soundEngine.playReload();
    this._syncHud();

    this.time.delayedCall(w.reloadTime, () => {
      if (!this.scene || !this.scene.isActive()) return;
      const transfer = Math.min(needed, this.reserveAmmo[this.currentWeapon]);
      this.magAmmo[this.currentWeapon] += transfer;
      this.reserveAmmo[this.currentWeapon] -= transfer;
      this.isReloading = false;
      this._syncHud();
    });
  }

  switchWeapon(weaponId) {
    if (!this.unlockedWeapons.includes(weaponId) || this.currentWeapon === weaponId) return;
    this.currentWeapon = weaponId;
    this.isReloading = false;
    this.player.setTexture(`player_${weaponId}`);
    soundEngine.playUiClick();
    this._syncHud();
  }

  _updateEnemies(time) {
    this.enemies.getChildren().forEach((enemy) => {
      if (!enemy.active) return;
      const dist = Phaser.Math.Distance.Between(enemy.x, enemy.y, this.player.x, this.player.y);
      const sightRange = this.flashlightOn ? 440 : 270;

      if (dist < sightRange) {
        if (!enemy.aggro && Math.random() < 0.25) {
          soundEngine.playEnemyGrowl();
        }
        enemy.aggro = true;
      }

      if (!enemy.aggro) {
        enemy.setVelocity(0, 0);
        return;
      }

      const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
      enemy.rotation = angle;

      if (enemy.enemyType === 'stalker' && dist < 290 && dist > 140) {
        enemy.setVelocity(0, 0);
        if (time - enemy.lastSpit > 2200) {
          enemy.lastSpit = time;
          this._fireEnemyProjectile(enemy, angle, 280, 10);
        }
      } else {
        enemy.setVelocity(Math.cos(angle) * enemy.speed, Math.sin(angle) * enemy.speed);
      }

      // Boss radial burst
      if (enemy.enemyType === 'boss' && time - enemy.lastSpit > 3200) {
        enemy.lastSpit = time;
        for (let i = 0; i < 6; i++) {
          this._fireEnemyProjectile(enemy, angle + (i * Math.PI) / 3, 250, 14);
        }
      }
    });
  }

  _fireEnemyProjectile(enemy, angle, speed, dmg) {
    const proj = this.enemyProjectiles.get(enemy.x, enemy.y, 'acid_spit');
    if (proj) {
      proj.setActive(true).setVisible(true).setDepth(11);
      proj.damage = dmg;
      proj.body.reset(enemy.x, enemy.y);
      proj.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      this.time.delayedCall(2200, () => {
        if (proj.active) proj.destroy();
      });
    }
  }

  _onBulletHitEnemy(bullet, enemy) {
    if (!bullet.active || !enemy.active) return;
    const dmg = bullet.damage || 25;
    bullet.destroy();

    enemy.hp -= dmg;
    enemy.aggro = true;
    enemy.setTint(0xff6b6b);
    this.time.delayedCall(80, () => {
      if (enemy.active) enemy.clearTint();
    });
    soundEngine.playHit();

    if (enemy.hp <= 0) {
      this._killEnemy(enemy);
    }
  }

  _killEnemy(enemy) {
    const { x, y, enemyType, scoreValue } = enemy;
    this.add.image(x, y, 'blood_splat').setDepth(2).setRotation(Math.random() * Math.PI * 2);

    this.kills += 1;
    this.score += scoreValue;

    if (enemyType === 'boss') {
      this.progress.boss = 1;
      this.bossEntity = null;
      this.cameras.main.shake(300, 0.012);
      soundEngine.playExplosion();
    }

    // Chance to drop ammo or medkit
    const roll = Math.random();
    if (roll < 0.16) this._spawnPickup(x, y, 'crate_ammo');
    else if (roll < 0.24) this._spawnPickup(x, y, 'crate_med');

    enemy.destroy();
    this._syncHud();
  }

  _onBulletHitBarrel(bullet, barrel) {
    if (!bullet.active || !barrel.active) return;
    bullet.destroy();
    barrel.hp -= 20;
    if (barrel.hp <= 0) {
      const bx = barrel.x;
      const by = barrel.y;
      barrel.destroy();
      soundEngine.playExplosion();
      this.cameras.main.shake(260, 0.015);

      // Visual explosion ring
      const ring = this.add.circle(bx, by, 18, 0xf97316, 0.75).setDepth(18);
      this.tweens.add({
        targets: ring,
        radius: 150,
        alpha: 0,
        duration: 320,
        onComplete: () => ring.destroy(),
      });

      // AoE damage
      this.enemies.getChildren().forEach((e) => {
        if (e.active && Phaser.Math.Distance.Between(bx, by, e.x, e.y) < 160) {
          e.hp -= 140;
          if (e.hp <= 0) this._killEnemy(e);
        }
      });
    }
  }

  _onEnemyTouchPlayer(player, enemy) {
    const now = this.time.now;
    if (now - enemy.lastAttack < 750) return;
    enemy.lastAttack = now;
    this._damagePlayer(enemy.dmg);
  }

  _onEnemyProjHitPlayer(player, proj) {
    if (!proj.active) return;
    const dmg = proj.damage || 10;
    proj.destroy();
    this._damagePlayer(dmg);
  }

  _damagePlayer(amount) {
    if (this.gameEnded) return;
    this.hp = Math.max(0, this.hp - amount);
    soundEngine.playPlayerHurt();
    this.cameras.main.flash(140, 180, 20, 20);
    this.cameras.main.shake(120, 0.008);
    this._syncHud();

    if (this.hp <= 0) {
      this._triggerGameOver();
    }
  }

  _onPickup(player, pickup) {
    const type = pickup.pickupType;
    pickup.destroy();
    soundEngine.playPickup(type === 'crate_med' ? 'medkit' : 'supply');

    if (type === 'crate_supply') {
      this.food = Math.min(100, this.food + 30);
      this.water = Math.min(100, this.water + 30);
      this.score += 100;
      this.resourcesCollected += 1;
      this.progress.supplies += 1;
    } else if (type === 'crate_med') {
      this.hp = Math.min(100, this.hp + 35);
      this.score += 75;
      this.resourcesCollected += 1;
    } else if (type === 'crate_ammo') {
      this.reserveAmmo.pistol += 24;
      this.reserveAmmo.shotgun += 8;
      this.reserveAmmo.rifle += 30;
      this.score += 50;
      this.resourcesCollected += 1;
    } else if (type === 'power_cell') {
      this.progress.cells += 1;
      this.score += 150;
      this.resourcesCollected += 1;
    }

    this._syncHud();
  }

  _checkObjectives() {
    if (this.chapterId === 1) {
      if (
        this.npcTarget &&
        this.progress.rescue_kael === 0 &&
        Phaser.Math.Distance.Between(this.player.x, this.player.y, this.npcTarget.x, this.npcTarget.y) < 75
      ) {
        this.progress.rescue_kael = 1;
        if (this.beaconLabel) this.beaconLabel.destroy();
        this.npcTarget.destroy();
        this.unlockedWeapons.push('shotgun');
        this.switchWeapon('shotgun');
        this.triggerDialogue(this.configData.midDialogue);
      }

      if (this.progress.supplies >= 3 && this.progress.rescue_kael === 1 && !this.extractUnlocked) {
        this.extractUnlocked = true;
        this.exitGate.setAlpha(1);
        this._addBeaconText(this.exitGate.x, this.exitGate.y - 54, 'METRO GATE [OPEN]', '#34d399');
      }
    } else if (this.chapterId === 2) {
      if (
        this.npcTarget &&
        this.progress.rescue_elena === 0 &&
        Phaser.Math.Distance.Between(this.player.x, this.player.y, this.npcTarget.x, this.npcTarget.y) < 75
      ) {
        this.progress.rescue_elena = 1;
        if (this.beaconLabel) this.beaconLabel.destroy();
        this.npcTarget.destroy();
        this.unlockedWeapons.push('rifle');
        this.switchWeapon('rifle');
        this.triggerDialogue(this.configData.midDialogue);
      }

      if (this.progress.cells >= 3 && this.progress.rescue_elena === 1 && !this.extractUnlocked) {
        this.extractUnlocked = true;
        this.exitGate.setAlpha(1);
        this._addBeaconText(this.exitGate.x, this.exitGate.y - 54, 'BUNKER AIRLOCK [OPEN]', '#34d399');
      }
    } else if (this.chapterId === 3) {
      if (
        this.generator &&
        this.progress.generator === 0 &&
        Phaser.Math.Distance.Between(this.player.x, this.player.y, this.generator.x, this.generator.y) < 80
      ) {
        this.progress.generator = 1;
        if (this.beaconLabel) this.beaconLabel.destroy();
        this._spawnEnemy(this.configData.mapSize.width - 240, this.configData.mapSize.height / 2, 'boss');
        this._spawnEnemyWave(5, ['runner', 'stalker']);
        this.triggerDialogue(this.configData.midDialogue);
      }

      if (this.progress.generator === 1 && this.progress.boss === 1 && !this.extractUnlocked) {
        this.extractUnlocked = true;
        this.exitGate.setAlpha(1);
        this._addBeaconText(this.exitGate.x, this.exitGate.y - 54, 'SEAL BLAST DOORS', '#34d399');
      }
    }

    if (
      this.extractUnlocked &&
      this.exitGate &&
      Phaser.Math.Distance.Between(this.player.x, this.player.y, this.exitGate.x, this.exitGate.y) < 64
    ) {
      this._triggerChapterComplete();
    }
  }

  _updateLighting() {
    if (!this.darknessRT) return;
    const cam = this.cameras.main;
    this.darknessRT.clear();
    this.darknessRT.fill(0x03050a, this.configData.ambientDarkness);

    const px = this.player.x - cam.scrollX;
    const py = this.player.y - cam.scrollY;

    // Personal ambient circle
    this.glowBrush.setScale(1.1);
    this.darknessRT.erase(this.glowBrush, px, py);

    // Directional flashlight cone
    if (this.flashlightOn) {
      this.lightConeBrush.setRotation(this.player.rotation);
      this.darknessRT.erase(this.lightConeBrush, px, py);
    }

    // Landmark glows
    if (this.exitGate && this.extractUnlocked) {
      this.glowBrush.setScale(0.95);
      this.darknessRT.erase(this.glowBrush, this.exitGate.x - cam.scrollX, this.exitGate.y - cam.scrollY);
    }
    if (this.generator) {
      this.glowBrush.setScale(0.75);
      this.darknessRT.erase(this.glowBrush, this.generator.x - cam.scrollX, this.generator.y - cam.scrollY);
    }
  }

  triggerDialogue(lines) {
    this.isPaused = true;
    this.physics.pause();
    soundEngine.playRadioStatic();
    if (this.callbacks.onDialogue) {
      this.callbacks.onDialogue(lines, () => {
        this.isPaused = false;
        this.physics.resume();
      });
    }
  }

  setPaused(paused) {
    this.isPaused = paused;
    if (paused) this.physics.pause();
    else this.physics.resume();
  }

  _triggerChapterComplete() {
    if (this.gameEnded) return;
    this.gameEnded = true;
    this.physics.pause();
    soundEngine.playMissionComplete();
    this.score += 400;
    if (this.callbacks.onChapterComplete) {
      this.callbacks.onChapterComplete(this._buildSnapshot());
    }
  }

  _triggerGameOver() {
    if (this.gameEnded) return;
    this.gameEnded = true;
    this.physics.pause();
    soundEngine.stopAmbient();
    if (this.callbacks.onGameOver) {
      this.callbacks.onGameOver(this._buildSnapshot());
    }
  }

  _buildSnapshot() {
    return {
      chapterId: this.chapterId,
      hp: Math.round(this.hp),
      food: Math.round(this.food),
      water: Math.round(this.water),
      score: Math.round(this.score),
      kills: this.kills,
      resourcesCollected: this.resourcesCollected,
      day: this.day,
      morale: this.morale,
      currentWeapon: this.currentWeapon,
      unlockedWeapons: [...this.unlockedWeapons],
      magAmmo: this.magAmmo[this.currentWeapon],
      magSize: WEAPONS[this.currentWeapon].magSize,
      reserveAmmo: this.reserveAmmo[this.currentWeapon],
      isReloading: this.isReloading,
      flashlightOn: this.flashlightOn,
      progress: { ...this.progress },
      extractUnlocked: this.extractUnlocked,
      bossHp: this.bossEntity ? Math.max(0, this.bossEntity.hp) : null,
      bossMaxHp: this.bossEntity ? this.bossEntity.maxHp : null,
    };
  }

  _syncHud() {
    if (this.callbacks.onHudUpdate) {
      this.callbacks.onHudUpdate(this._buildSnapshot());
    }
  }

  shutdown() {
    soundEngine.stopAmbient();
  }
}

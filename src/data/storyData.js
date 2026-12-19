export const WEAPONS = {
  pistol: {
    id: 'pistol',
    name: 'Arc-9 Blaster',
    damage: 30,
    fireRate: 250,
    magSize: 12,
    reloadTime: 1050,
    spread: 0.03,
    pellets: 1,
    speed: 820,
    noiseRadius: 260,
    color: '#38bdf8',
  },
  shotgun: {
    id: 'shotgun',
    name: 'Vanguard Scattergun',
    damage: 24,
    fireRate: 650,
    magSize: 6,
    reloadTime: 1400,
    spread: 0.22,
    pellets: 6,
    speed: 740,
    noiseRadius: 420,
    color: '#f97316',
  },
  rifle: {
    id: 'rifle',
    name: 'Nova Pulse Cannon',
    damage: 26,
    fireRate: 120,
    magSize: 30,
    reloadTime: 1300,
    spread: 0.05,
    pellets: 1,
    speed: 960,
    noiseRadius: 340,
    color: '#22d3ee',
  },
};

export const CHARACTERS = {
  arjun: {
    id: 'arjun',
    name: 'Commander Vex (Ironward)',
    role: 'Armored Tech-Hero • Sector-7',
    accent: '#38bdf8',
  },
  kael: {
    id: 'kael',
    name: 'Captain Kaelen (Vanguard)',
    role: 'Strike Team Commander',
    accent: '#f59e0b',
  },
  elena: {
    id: 'elena',
    name: 'Dr. Lyra Vance (Nova)',
    role: 'Quantum Core Physicist',
    accent: '#2dd4bf',
  },
  malakor: {
    id: 'malakor',
    name: 'Lord Malakor (Iron Sovereign)',
    role: 'Arcane Warlord • Supreme Threat',
    accent: '#22c55e',
  },
  reyes: {
    id: 'reyes',
    name: 'A.E.G.I.S. Prime',
    role: 'Orbital Defense AI',
    accent: '#ef4444',
  },
};

export const CHAPTERS = [
  {
    id: 1,
    code: 'ISSUE #01',
    title: 'RISE OF THE IRON SOVEREIGN',
    subtitle: 'Metro Citadel • 21:40 HRS',
    description:
      'Lord Malakor—the Iron Sovereign—has torn open the Crimson Rift and unleashed his Iron Sentinels & Void-Hollows. Power up your Ironward suit, rescue Captain Kaelen, and breach the Metro Gate!',
    mapSize: { width: 1600, height: 1200 },
    floorType: 'floor_asphalt',
    ambientDarkness: 0.66,
    objectives: [
      { id: 'supplies', label: 'Collect Arc Supplies (0/3)', target: 3 },
      { id: 'rescue_kael', label: 'Rescue Captain Kaelen', target: 1 },
      { id: 'extract', label: 'Breach Metro Extraction Gate', target: 1 },
    ],
    introDialogue: [
      {
        speaker: 'malakor',
        text: 'Kneel before the Iron Sovereign! Your fragile cities burn, and my Sentinels shall claim the Last Shelter before dawn!',
      },
      {
        speaker: 'arjun',
        text: 'Not while my Ironward armor still has power, Malakor. A.E.G.I.S., lock onto Captain Kaelen’s distress beacon!',
      },
      {
        speaker: 'kael',
        text: 'Vex! Malakor’s Iron Sentinels ambushed my convoy near the east wreckage—I need backup!',
      },
    ],
    midDialogue: [
      {
        speaker: 'kael',
        text: 'Right on time, Ironward! Take this Vanguard Scattergun—let’s blast through the Metro Gate together!',
      },
    ],
    outroChoice: {
      speaker: 'kael',
      prompt: 'Vex, Malakor’s orbital jammer is draining my suit. Share your arc-medkit or save power for the Quantum Outpost?',
      options: [
        {
          label: 'Share Arc-Medkit (+20 Morale, Vanguard Boost)',
          effect: { morale: 20, hpDelta: -10, kaelSaved: true },
          reply: 'True hero move, Vex. My Vanguard squad will cover your flank in the Outpost!',
        },
        {
          label: 'Conserve Suit Power (+20 Ammo, Tactical Focus)',
          effect: { morale: -10, bonusAmmo: 20, kaelSaved: true },
          reply: 'Smart call—Malakor won’t show mercy, and neither should we.',
        },
      ],
    },
  },
  {
    id: 2,
    code: 'ISSUE #02',
    title: 'QUANTUM OUTPOST SIEGE',
    subtitle: 'Reactor District • 02:15 HRS',
    description:
      'Malakor’s Arcane Bots and Toxic Stalkers have locked down the Quantum Outpost. Recover 3 Quantum Cells, rescue Dr. Lyra Vance, and claim the Nova Pulse Cannon.',
    mapSize: { width: 1900, height: 1400 },
    floorType: 'floor_asphalt',
    ambientDarkness: 0.72,
    objectives: [
      { id: 'cells', label: 'Recover Quantum Cells (0/3)', target: 3 },
      { id: 'rescue_elena', label: 'Rescue Dr. Lyra Vance', target: 1 },
      { id: 'extract', label: 'Reach Bunker-09 Airlock', target: 1 },
    ],
    introDialogue: [
      {
        speaker: 'elena',
        text: 'Commander Vex! Malakor is siphoning energy from our Quantum Core to open a massive portal inside Bunker-09!',
      },
      {
        speaker: 'arjun',
        text: 'Hold the line, Lyra. I’m sweeping the district for Quantum Cells now. Stay clear of those Arcane Bots!',
      },
    ],
    midDialogue: [
      {
        speaker: 'elena',
        text: 'You’re a lifesaver! Equip this Nova Pulse Cannon—it punches straight through Malakor’s emerald shielding!',
      },
    ],
    outroChoice: {
      speaker: 'elena',
      prompt: 'I isolated an Overload Crystal that can weaken Malakor’s armor—but carrying it destabilizes your suit.',
      options: [
        {
          label: 'Carry Overload Crystal (+500 Score, Heroic Risk)',
          effect: { morale: 15, bonusScore: 500, hasVaccine: true },
          reply: 'With this crystal, we can shatter the Iron Sovereign’s throne!',
        },
        {
          label: 'Vent Crystal to Heal Suit (+25 HP, Safe)',
          effect: { morale: 0, hpDelta: 25, hasVaccine: false },
          reply: 'Suit integrity restored to peak combat levels. Let’s end this!',
        },
      ],
    },
  },
  {
    id: 3,
    code: 'ISSUE #03',
    title: 'THRONE OF SOVEREIGN DOOM',
    subtitle: 'Bunker-09 Core • 05:50 HRS (Final Battle)',
    description:
      'Activate the Bunker Core Generator, shatter LORD MALAKOR’s emerald shield in an epic animated boss battle, and seal the Last Shelter!',
    mapSize: { width: 1700, height: 1300 },
    floorType: 'floor_bunker',
    ambientDarkness: 0.6,
    objectives: [
      { id: 'generator', label: 'Activate Bunker Core Generator', target: 1 },
      { id: 'boss', label: 'Defeat LORD MALAKOR', target: 1 },
      { id: 'extract', label: 'Seal the Blast Doors & Win', target: 1 },
    ],
    introDialogue: [
      {
        speaker: 'reyes',
        text: 'ALERT: LORD MALAKOR HAS BREACHED BUNKER-09 CORE. ACTIVATE THE GENERATOR TO OVERLOAD HIS ARCANE SHIELD!',
      },
      {
        speaker: 'malakor',
        text: 'You dare challenge the Iron Sovereign in his own domain, Ironward? Come—witness true cosmic power!',
      },
    ],
    midDialogue: [
      {
        speaker: 'reyes',
        text: 'CORE GENERATOR ONLINE! MALAKOR’S INVULNERABILITY IS DOWN—OPEN FIRE, COMMANDER VEX!',
      },
    ],
    outroChoice: {
      speaker: 'reyes',
      prompt: 'Lord Malakor is defeated! The Crimson Rift is closing. Broadcast the Victory Beacon to all surviving heroes?',
      options: [
        {
          label: 'Broadcast Heroic Beacon (+1000 Score, Avengers-Style Unite)',
          effect: { morale: 30, bonusScore: 1000 },
          reply: 'Beacon transmitted across the globe! The Heroes of the Last Shelter are uniting!',
        },
        {
          label: 'Lockdown Citadel & Rebuild (+750 Score, Iron Fortress)',
          effect: { morale: 10, bonusScore: 750 },
          reply: 'Blast doors sealed. The Last Shelter stands undefeated.',
        },
      ],
    },
  },
];

export const ENDLESS_CONFIG = {
  id: 'endless',
  code: 'HERO ARENA',
  title: 'CRIMSON RIFT: ENDLESS',
  subtitle: 'Infinite Waves • CrazyGames High Score Mode',
  description:
    'Battle endless waves of Iron Sentinels, Void-Hollows, and Arcane Bots. Climb the leaderboard and share your Hero Survival Report!',
  mapSize: { width: 1700, height: 1300 },
  floorType: 'floor_asphalt',
  ambientDarkness: 0.64,
  objectives: [{ id: 'survive', label: 'Survive endless waves', target: 999 }],
  introDialogue: [
    {
      speaker: 'reyes',
      text: 'ARENA PROTOCOL ENGAGED. WEAPONS HOT, COMMANDER VEX. SHOW MALAKOR’S LEGION NO MERCY!',
    },
  ],
};

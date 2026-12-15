// config.js — game-wide constants and level metadata for "Cari Bedanya: Pasar Malam".
// One job: numbers and names. Drawing lives in scenes.js, differences in differences.js.

export const PANEL_W = 560;
export const PANEL_H = 400;
export const CANVAS_W = 1280;
export const CANVAS_H = 760;

// Panel positions on the main canvas (side by side, centred).
export const PANEL_A = { x: 60, y: 96 };
export const PANEL_B = { x: 660, y: 96 };
export const PANEL_GAP = 40;

export const LEVELS = [
  {
    name: 'Warung Sate Senja',
    sub: 'Level 1 — 7 perbedaan',
    time: 180, // seconds
    hints: 3,
    tagline: 'Sate di atas bara, langit jingga.',
  },
  {
    name: 'Gerobak Bakso Pakde',
    sub: 'Level 2 — 10 perbedaan',
    time: 240,
    hints: 3,
    tagline: 'Uap bakso mengepul hangat.',
  },
  {
    name: 'Pasar Malam Ramai',
    sub: 'Level 3 — 12 perbedaan',
    time: 300,
    hints: 4,
    tagline: 'Bianglala berputar di langit.',
  },
];

export const SCORE = {
  find: 100,
  wrong: -10,
  hint: -25,
  timeBonusPerSecond: 5,
  wrongTimePenalty: 5, // seconds lost on a wrong click
};

export const COLOURS = {
  ink: '#241a33',
  paper: '#fff7e8',
  gold: '#ffb703',
  coral: '#e63946',
  teal: '#2a9d8f',
  panelBorder: '#3d2b4f',
};

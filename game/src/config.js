// Starlight Survey — tuning and the Kestrel Sector catalogue.
// Every number here is a design decision: fuel makes a route a decision,
// the timer makes detours cost, and each world pays a different resource.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 3600, height: 2400 };
export const EXPEDITION_SECONDS = 180;
export const SCAN_RADIUS = 150;
export const SCAN_SECONDS = 2.4;
export const DOCK_RADIUS = 130;
export const FUEL_MAX = 100;
export const HULL_MAX = 100;
export const THRUST = 260;
export const DRAG = 0.55;
export const BRAKE = 3.2;
export const FUEL_BURN = 5.5;
export const ASTEROID_HIT = 12;
export const FLARE_RADIUS = 220;
export const FLARE_DRAIN = 9;
export const CHART_TARGET = 5; // scans needed before Haven counts as charted

export const PALETTE = {
  panel: 'rgba(8, 16, 34, 0.82)',
  panelEdge: 'rgba(120, 180, 255, 0.35)',
  amber: '#f5b942',
  teal: '#3fd2c0',
  cream: '#f2ead8',
  dim: '#8fa3c8',
  danger: '#ff5d5d',
  star: '#ffd9a0',
};

export const PLANETS = [
  {
    id: 'theros', name: 'THEROS', kind: 'Desert world',
    x: 900, y: 700, radius: 52, color: '#d98a4a', dark: '#8a4f22', atmo: '#ffcf8a',
    resource: 'he3', yield: 34, blurb: 'Helium-3 dunes under a thin amber sky.',
  },
  {
    id: 'veyla', name: 'VEYLA', kind: 'Ocean world',
    x: 1450, y: 420, radius: 58, color: '#3f8fd2', dark: '#17456e', atmo: '#8fd0ff',
    resource: 'data', yield: 28, blurb: 'Biosignatures in the open sea — life, almost certainly.',
  },
  {
    id: 'karg', name: 'KARG', kind: 'Volcanic world',
    x: 1750, y: 1150, radius: 46, color: '#c2452e', dark: '#5e1a0e', atmo: '#ff9a6a',
    resource: 'crystal', yield: 30, blurb: 'Crystal veins cooling in fresh lava flows.',
  },
  {
    id: 'mirell', name: 'MIRELL', kind: 'Ice world',
    x: 1300, y: 1850, radius: 50, color: '#bfe3f2', dark: '#5e8aa0', atmo: '#e8f6ff',
    resource: 'data', yield: 24, blurb: 'A frozen ocean, and something moving beneath it.',
  },
  {
    id: 'solenne', name: 'SOLENNE', kind: 'Gas giant',
    x: 2250, y: 700, radius: 96, color: '#c9a35e', dark: '#7a5a26', atmo: '#ffe9b0',
    resource: 'he3', yield: 48, blurb: 'Skim the cloud tops — the tanks drink Helium-3.',
  },
  {
    id: 'durn', name: 'DURN', kind: 'Ringed world',
    x: 2650, y: 1650, radius: 56, color: '#9a7fd2', dark: '#4e3678', atmo: '#cdb8ff',
    resource: 'crystal', yield: 32, blurb: 'Ice rings glittering with raw crystal.',
  },
  {
    id: 'haven', name: 'HAVEN', kind: 'Garden world',
    x: 3250, y: 1150, radius: 66, color: '#58b368', dark: '#1f5c2e', atmo: '#b8ffcf',
    resource: 'data', yield: 40, blurb: 'Green continents. Rivers. The place worth reaching.',
  },
];

export const ANOMALIES = [
  { id: 'sig-a', name: 'SIGNAL A', x: 1050, y: 1450, yield: 18 },
  { id: 'sig-b', name: 'SIGNAL B', x: 2350, y: 1250, yield: 18 },
  { id: 'sig-c', name: 'SIGNAL C', x: 2950, y: 500, yield: 18 },
];

export const STATION = { name: 'RELAY ANCHORAGE', x: 320, y: 1150, radius: 40 };
export const STAR = { name: 'KESTREL PRIME', x: 700, y: 1200, radius: 120 };
export const SHIP_START = { x: 320, y: 1330, angle: 0 };

export const RESOURCE_LABELS = { he3: 'HE-3', crystal: 'CRYSTAL', data: 'DATA', credits: 'CREDITS' };

export const RANKS = [
  { min: 2400, title: 'LEGENDARY CARTOGRAPHER' },
  { min: 1800, title: 'MASTER SURVEYOR' },
  { min: 1200, title: 'SECTOR SCOUT' },
  { min: 600, title: 'ROOKIE PILOT' },
  { min: 0, title: 'DRIFTING TOURIST' },
];

// Momo's Teahouse — a tiny point-and-click mystery.
// Fixed logical stage, scaled to the window. All art is painted in code;
// the game loads no network resource and no file outside game/.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const BEST_KEY = 'momos-teahouse-best-clicks';

// Hotspot rectangles in logical coordinates. Order is hit-test order:
// the cat sits in front of the counter, the drawer in front of the wall.
export const HOTSPOTS = {
  plant: { x: 66, y: 428, w: 136, h: 132, label: 'Potted fern' },
  kettle: { x: 246, y: 392, w: 128, h: 82, label: 'Brass kettle' },
  window: { x: 96, y: 74, w: 330, h: 306, label: 'Round window' },
  shelf: { x: 898, y: 108, w: 312, h: 104, label: 'Tea shelf' },
  drawer: { x: 948, y: 378, w: 254, h: 182, label: 'Drawer cabinet' },
  cat: { x: 696, y: 418, w: 178, h: 152, label: 'Momo the cat' },
};

// Inventory slots drawn in the bottom strip.
export const SLOTS = [
  { x: 1000, y: 676, size: 36 },
  { x: 1052, y: 676, size: 36 },
];

export const DIALOGUE_BOX = { x: 24, y: 588, w: 1232, h: 72 };
export const INVENTORY_BAR = { x: 0, y: 668, w: 1280, h: 52 };

export const STAGES = {
  FIND_KEY: 0,
  UNLOCK_DRAWER: 1,
  DELIVER_LETTER: 2,
  DONE: 3,
};

export const OBJECTIVES = [
  'Find the missing recipe — something glints near the plant.',
  'Unlock the drawer with the brass key.',
  'Give the sealed letter to Momo.',
  'The recipe is safe!',
];

export const ITEMS = {
  key: { id: 'key', name: 'Brass key', color: '#d9a441' },
  letter: { id: 'letter', name: 'Sealed letter', color: '#f2e6c8' },
};

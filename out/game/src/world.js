// The world: one small mystery in four stages.
//   0 FIND_KEY        — the brass key glints in the fern's soil
//   1 UNLOCK_DRAWER   — the key opens the cabinet drawer
//   2 DELIVER_LETTER  — the sealed letter goes to Momo
//   3 DONE            — the recipe is safe, tea is on the house
// Clicks are resolved against hotspots first, then the inventory strip.
// A hotspot that needs an item uses it as soon as it is held, so the game
// can never soft-lock; selecting a held item and clicking the wrong spot
// just earns a shrug line.
import { HOTSPOTS, ITEMS, OBJECTIVES, SLOTS, STAGES } from './config.js';
import { sfx } from './audio.js';

export const EVENT_END = 1;

const LINES = {
  intro: { speaker: 'Momo', text: 'Psst — the recipe for tonight’s moon tea is missing, and the drawer ate the letter. Help me find it?' },
  plantKey: { speaker: '', text: 'Something glints in the soil… a brass key! You pocket it.' },
  plantAgain: { speaker: '', text: 'Just a sleepy fern now. It rustles, pleased with itself.' },
  kettle: { speaker: '', text: 'The kettle hums a low tune. Momo’s favourite oolong is almost ready.' },
  shelf: { speaker: '', text: 'Jars of jasmine, mint and dried orange. The mint smells like rain.' },
  window: { speaker: '', text: 'Dusk settles over the rooftops. The lanterns are waking up, one by one.' },
  drawerLocked: { speaker: '', text: 'Locked tight. The little brass lock wants a key.' },
  drawerOpen: { speaker: '', text: 'Click — the lock gives way. Inside, folded small: a sealed letter!' },
  drawerEmpty: { speaker: '', text: 'The drawer is empty now, save for dust and one lost button.' },
  catHint: { speaker: 'Momo', text: 'Mew. The letter is in the drawer, and the drawer is locked. Keys hide where plants grow.' },
  catDeliver: { speaker: 'Momo', text: 'You found it! The moon-tea recipe is safe. Tea is on the house tonight.' },
  wrongItem: { speaker: '', text: 'That doesn’t fit here. Momo watches, unimpressed.' },
  empty: { speaker: '', text: 'Nothing here but warm lamplight.' },
};

function inRect(p, r) {
  return p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
}

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      stage: STAGES.FIND_KEY,
      inventory: [],
      selected: null,
      dialogue: LINES.intro,
      clicks: 0,
      startedAt: 0,
      endedAt: 0,
      ended: false,
      drawerOpen: false,
      keyFound: false,
      time: 0,
      steamSeed: random(),
      catBlink: 0,
      catHop: 0,
      lanternSway: 0,
      endShown: false,
    };
  }

  function reset() {
    Object.assign(state, freshState());
  }

  function say(line) {
    state.dialogue = line;
  }

  function give(item) {
    if (!state.inventory.some((i) => i.id === item.id)) state.inventory.push(item);
  }

  function has(id) {
    return state.inventory.some((i) => i.id === id);
  }

  function clickHotspot(name) {
    state.clicks += 1;
    if (state.ended) return 0;
    switch (name) {
      case 'plant': {
        if (state.stage === STAGES.FIND_KEY) {
          state.keyFound = true;
          state.stage = STAGES.UNLOCK_DRAWER;
          give(ITEMS.key);
          sfx.pickup();
          say(LINES.plantKey);
        } else {
          sfx.click();
          say(LINES.plantAgain);
        }
        return 0;
      }
      case 'kettle': sfx.click(); say(LINES.kettle); return 0;
      case 'shelf': sfx.click(); say(LINES.shelf); return 0;
      case 'window': sfx.click(); say(LINES.window); return 0;
      case 'drawer': {
        if (state.drawerOpen) { sfx.click(); say(LINES.drawerEmpty); return 0; }
        if (state.selected && state.selected !== 'key') { sfx.locked(); say(LINES.wrongItem); return 0; }
        if (has('key')) {
          state.drawerOpen = true;
          state.stage = STAGES.DELIVER_LETTER;
          state.selected = null;
          give(ITEMS.letter);
          sfx.unlock();
          say(LINES.drawerOpen);
        } else {
          sfx.locked();
          say(LINES.drawerLocked);
        }
        return 0;
      }
      case 'cat': {
        if (state.selected && state.selected !== 'letter') { sfx.click(); say(LINES.wrongItem); return 0; }
        if (has('letter')) {
          state.stage = STAGES.DONE;
          state.ended = true;
          state.endedAt = state.time;
          state.catHop = 1;
          sfx.meow();
          sfx.fanfare();
          say(LINES.catDeliver);
          return EVENT_END;
        }
        sfx.meow();
        say(LINES.catHint);
        return 0;
      }
      default: return 0;
    }
  }

  function clickInventory(point) {
    for (let i = 0; i < SLOTS.length; i += 1) {
      const slot = SLOTS[i];
      if (point.x >= slot.x && point.x < slot.x + slot.size && point.y >= slot.y && point.y < slot.y + slot.size) {
        const item = state.inventory[i];
        if (!item) return true;
        state.selected = state.selected === item.id ? null : item.id;
        sfx.click();
        return true;
      }
    }
    return false;
  }

  // One click from the player. Returns EVENT_END when the mystery is solved.
  function click(point) {
    if (state.ended) return 0;
    if (clickInventory(point)) return 0;
    for (const name of Object.keys(HOTSPOTS)) {
      if (inRect(point, HOTSPOTS[name])) return clickHotspot(name);
    }
    state.clicks += 1;
    sfx.click();
    say(LINES.empty);
    return 0;
  }

  function hovered(point) {
    if (!point || state.ended) return null;
    for (const name of Object.keys(HOTSPOTS)) {
      if (inRect(point, HOTSPOTS[name])) return name;
    }
    return null;
  }

  // Ambient motion: steam, lantern sway, the cat's blink and tail.
  // `attract` runs on the title screen so the scene stays alive behind it.
  function step(dt) {
    state.time += dt;
    state.lanternSway = Math.sin(state.time * 0.7) * 0.05;
    state.catBlink = (Math.sin(state.time * 0.9) > 0.985) ? 1 : 0;
    if (state.catHop > 0) state.catHop = Math.max(0, state.catHop - dt * 1.4);
  }

  function objective() {
    return OBJECTIVES[state.stage];
  }

  return { state, reset, click, hovered, step, objective, say, give, LINES };
}

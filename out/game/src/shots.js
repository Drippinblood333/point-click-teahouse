// The screenshot scenes behind ?shot=start|play|drawer|end. Each one sets the
// real world to a fixed point of the mystery and paints it, so every frame
// is what a short game really looks like — the same seed always gives the
// same frame.
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Stage `world` to the named scene and return the screen to draw over it.
 * start: the title over a fresh teahouse. play: the key and the letter both
 * in the satchel, Momo mid-sentence, the drawer still shut. drawer: the
 * moment the drawer clicks open. end: the solved ending.
 */
export function stageShot(name, world) {
  const { state } = world;
  world.reset();
  // Let the ambient motion settle so steam and the lantern read clearly.
  for (let i = 0; i < 90; i += 1) world.step(1 / 60);
  if (name === 'play') {
    world.give({ id: 'key', name: 'Brass key', color: '#d9a441' });
    world.give({ id: 'letter', name: 'Sealed letter', color: '#f2e6c8' });
    state.keyFound = true;
    state.stage = 2;
    state.clicks = 7;
    world.say({ speaker: 'Momo', text: 'Mew. The letter is in the drawer, and the drawer is locked. Keys hide where plants grow.' });
    return { screen: SCREEN_PLAY };
  }
  if (name === 'drawer') {
    world.give({ id: 'key', name: 'Brass key', color: '#d9a441' });
    world.give({ id: 'letter', name: 'Sealed letter', color: '#f2e6c8' });
    state.keyFound = true;
    state.drawerOpen = true;
    state.stage = 2;
    state.clicks = 9;
    world.say({ speaker: '', text: 'Click — the lock gives way. Inside, folded small: a sealed letter!' });
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    world.give({ id: 'key', name: 'Brass key', color: '#d9a441' });
    world.give({ id: 'letter', name: 'Sealed letter', color: '#f2e6c8' });
    state.keyFound = true;
    state.drawerOpen = true;
    state.stage = 3;
    state.clicks = 11;
    state.ended = true;
    state.endedAt = 96;
    state.catHop = 0.5;
    world.say({ speaker: 'Momo', text: 'You found it! The moon-tea recipe is safe. Tea is on the house tonight.' });
    return { screen: SCREEN_END };
  }
  return { screen: SCREEN_TITLE };
}

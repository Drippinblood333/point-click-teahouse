// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play and ending.
//
// ?seed=N fixes the steam and the sway. ?shot=start|play|drawer|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_END } from './world.js';
import { ACTION_CLEAR, ACTION_CONFIRM, createInput } from './input.js';
import { createRenderer, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Find the missing recipe.');
  }

  function endGame() {
    screen = SCREEN_END;
    if (best === 0 || world.state.clicks < best) {
      best = world.state.clicks;
      saveBest(best);
    }
    announce(`Solved in ${world.state.clicks} clicks. Best ${best}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CLEAR) world.state.selected = null;
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_END)) startGame();
    // A click anywhere starts from the title or restarts from the ending.
    if (screen === SCREEN_TITLE || screen === SCREEN_END) {
      if (input.takeClicks().length > 0) startGame();
    }
  }

  function step() {
    world.step(STEP);
    if (screen === SCREEN_PLAY) {
      for (const point of input.takeClicks()) {
        if (world.click(point) & EVENT_END) endGame();
        else {
          const d = world.state.dialogue;
          announce(d.speaker ? `${d.speaker}: ${d.text}` : d.text);
        }
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    if (screen === SCREEN_PLAY) {
      const hover = world.hovered(input.hover());
      canvas.style.cursor = hover || world.state.selected ? 'pointer' : 'default';
      renderer.draw(world.state, screen, hover);
    } else {
      renderer.draw(world.state, screen, null);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      // Nothing falls while you are away; the teahouse waits.
    }
  });

  announce('Momo’s Teahouse. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

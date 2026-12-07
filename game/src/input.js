// Mouse input: hover position (logical coordinates) and click queue.
// Keyboard: Esc clears the selection, Enter/Space starts from title or
// restarts from the ending. The game is fully playable with the mouse.
export const ACTION_CONFIRM = 1;
export const ACTION_CLEAR = 2;

export function createInput(canvas) {
  let hover = null;
  let clicks = [];
  let actions = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (event) => { hover = toLogical(event); });
  canvas.addEventListener('mouseleave', () => { hover = null; });
  canvas.addEventListener('click', (event) => { clicks.push(toLogical(event)); });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') actions |= ACTION_CLEAR;
    if (event.key === 'Enter' || event.key === ' ') actions |= ACTION_CONFIRM;
  });

  return {
    hover() { return hover; },
    takeClicks() {
      const out = clicks;
      clicks = [];
      return out;
    },
    takeActions() {
      const out = actions;
      actions = 0;
      return out;
    },
  };
}

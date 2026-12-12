// input.js — keyboard play: number keys play cards / pick rewards, Enter or
// Space ends the turn, D views the deck, M mutes, Esc cancels a target choice.
// Mouse clicks are delegated in main.js; both paths call the same actions.

export function bindKeyboard(actions) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (/^[1-9]$/.test(key)) actions.pickNumber(Number(key) - 1);
    else if (key === 'Enter' || key === ' ' || key.toLowerCase() === 'e') { event.preventDefault(); actions.confirm(); }
    else if (key === 'Escape') actions.cancel();
    else if (key.toLowerCase() === 'd') actions.toggleDeck();
    else if (key.toLowerCase() === 'm') actions.toggleMute();
  });
}

/** Scale the fixed 1280x800 stage to fit any desktop window, keeping aspect. */
export function fitStage(stage) {
  const apply = () => {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
    stage.style.transform = `scale(${scale})`;
  };
  window.addEventListener('resize', apply);
  apply();
}

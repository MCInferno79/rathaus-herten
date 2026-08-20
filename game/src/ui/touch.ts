export const touchState = { up: false, down: false, left: false, right: false, action: false };

export function shouldShowTouch() {
  return window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
}

export function mountTouchControls(root: HTMLElement) {
  if (!shouldShowTouch()) return;
  root.classList.add('touch-visible');
  const bind = (selector: string, key: keyof typeof touchState) => {
    const el = root.querySelector<HTMLButtonElement>(selector); if (!el) return;
    const down = (e: Event) => { e.preventDefault(); touchState[key] = true; };
    const up = (e: Event) => { e.preventDefault(); touchState[key] = false; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
  };
  bind('[data-touch="up"]','up'); bind('[data-touch="down"]','down'); bind('[data-touch="left"]','left'); bind('[data-touch="right"]','right'); bind('[data-touch="action"]','action');
}

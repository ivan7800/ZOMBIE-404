import { radialStick } from "../core/motion.mjs";
import { padFrame } from "../core/gamepad.mjs";

type Options = {
  held: Set<string>;
  sticks: {move:{x:number,y:number},aim:{x:number,y:number}};
  deadzone: () => number;
  isPlaying: () => boolean;
  markActive: () => void;
  action: (name: string) => void;
  menuRoot: () => HTMLElement | null;
  back: () => void;
  status: HTMLElement;
};
export function setupGamepad(options: Options) {
  let previous: boolean[] = [];
  let previousIndex = -1;
  let previousRoot: HTMLElement | null = null;
  let blockedUntilNeutral = true;
  let lastStatus = "";
  const status = (value: string) => {
    if (value !== lastStatus) { options.status.textContent = value; lastStatus = value; }
  };
  const reset = () => { options.held.clear(); options.sticks.move = {x:0,y:0}; options.sticks.aim = {x:0,y:0}; blockedUntilNeutral = true; };
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", reset);
  function focusStep(root: HTMLElement, amount: number) {
    const nodes = [...root.querySelectorAll<HTMLElement>("button:not(:disabled), select:not(:disabled), input:not(:disabled), summary")]
      .filter(el => el.getClientRects().length > 0 && !el.closest("[hidden]"));
    if (!nodes.length) return;
    const index = nodes.indexOf(document.activeElement as HTMLElement);
    nodes[index < 0 ? (amount > 0 ? 0 : nodes.length - 1) : (index + amount + nodes.length) % nodes.length]?.focus();
  }
  function adjust(root: HTMLElement, amount: number) {
    const el = document.activeElement;
    if (el instanceof HTMLSelectElement && root.contains(el)) {
      el.selectedIndex = Math.max(0, Math.min(el.options.length - 1, el.selectedIndex + amount));
      el.dispatchEvent(new Event("input", {bubbles:true}));
      el.dispatchEvent(new Event("change", {bubbles:true}));
    } else if (el instanceof HTMLInputElement && el.type === "range" && root.contains(el)) {
      if (amount > 0) el.stepUp(); else el.stepDown();
      el.dispatchEvent(new Event("input", {bubbles:true}));
      el.dispatchEvent(new Event("change", {bubbles:true}));
    } else focusStep(root, amount);
  }
  function frame() {
    requestAnimationFrame(frame);
    options.held.clear();
    let pad: Gamepad | undefined;
    try { pad = Array.from(navigator.getGamepads?.() ?? []).find(p => p?.connected && p.mapping === "standard") ?? undefined; } catch {}
    const data = padFrame(pad, previous);
    const move = radialStick(pad?.axes[0], pad?.axes[1], options.deadzone());
    const aim = radialStick(pad?.axes[2], pad?.axes[3], options.deadzone());
    options.sticks.move = options.sticks.aim = {x:0,y:0};
    status(data.connected ? "Mando conectado · cruceta y botones" : "Mando estándar: conecta y pulsa un botón");
    const root = options.menuRoot();
    if (!data.connected || document.hidden || !document.hasFocus()) { reset(); previous = []; previousIndex = -1; return; }
    if (pad!.index !== previousIndex || root !== previousRoot) blockedUntilNeutral = true;
    previousIndex = pad!.index;
    previousRoot = root;
    previous = data.buttons;
    if (blockedUntilNeutral) {
      if (!data.buttons.some(Boolean) && data.held.length === 0 && !move.x && !move.y && !aim.x && !aim.y) blockedUntilNeutral = false;
      return;
    }
    if (move.x || move.y || aim.x || aim.y || data.buttons.some(Boolean)) options.markActive();
    if (root) {
      // Only one menu action per frame; modal changes must release the button.
      const cmd = data.menu[0];
      if (cmd === "previous") focusStep(root, -1);
      else if (cmd === "next") focusStep(root, 1);
      else if (cmd === "left") adjust(root, -1);
      else if (cmd === "right") adjust(root, 1);
      else if (cmd === "back") options.back();
      else if (cmd === "confirm") {
        const el = document.activeElement;
        if (el instanceof HTMLElement && root.contains(el) && !el.matches(":disabled") && el.matches("button, summary, input[type=checkbox]")) el.click();
        else if (!root.contains(el)) focusStep(root, 1);
      }
    } else if (options.isPlaying()) {
      options.sticks.move = move;
      options.sticks.aim = aim;
      for (const [index,direction] of ["up","down","left","right"].entries())
        if (data.buttons[12+index]) options.held.add(direction);
      if (data.held.includes("sprint")) options.held.add("sprint");
      for (const action of data.actions) options.action(action);
    }
  }
  requestAnimationFrame(frame);
}

import type Phaser from "phaser";

export function setupGameplaySettings(registry: Phaser.Data.DataManager) {
  const panel = document.querySelector<HTMLElement>("#gameplay-options")!;
  const inputs = [...panel.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-pref]")];
  const storageKey = "zombie404-gameplay-options";
  let saved: Record<string, unknown> = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}") ?? {}; } catch {}
  for (const control of inputs) {
    const key = control.dataset.pref!;
    const value = saved[key];
    if (control instanceof HTMLInputElement && control.type === "checkbox") {
      if (typeof value === "boolean") control.checked = value;
    } else if (control instanceof HTMLSelectElement) {
      if ([...control.options].some(option => option.value === value)) control.value = String(value);
    } else if (typeof value === "number" && Number.isFinite(value)) control.value = String(value);
    const apply = () => {
      const current = control instanceof HTMLSelectElement ? control.value :
        control.type === "checkbox" ? control.checked : control.valueAsNumber;
      registry.set(key, current);
      saved[key] = current;
    };
    apply();
    control.addEventListener("input", () => {
      apply();
      try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch {}
    });
  }
}

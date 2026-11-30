// Original visual control over Antigravity's existing, mounted effort choices.
// No model catalog requests, service hooks or custom reasoning budgets.
export function nativeReasoningChoices(menu) {
  return [...menu.querySelectorAll('[data-testid="model-selector-effort-option"]')].map(label => {
    const button = label.closest('[role="menuitemradio"]');
    return { value: label.dataset.effort, label: label.textContent.trim(), button, selected: button?.getAttribute('aria-checked') === 'true' };
  }).filter(choice => choice.value && choice.button && !choice.button.hasAttribute('data-disabled') && choice.button.getAttribute('aria-disabled') !== 'true');
}

export function createReasoningSliderController(doc = document) {
  const entries = new Map();
  const style = doc.createElement('style'); style.dataset.agyReasoningStyle = '';
  style.textContent = `
[data-agy-reasoning-menu]{min-width:min(320px,calc(100vw - 24px))!important;max-width:min(360px,calc(100vw - 24px))}
[data-agy-reasoning-menu] [data-testid="model-selector-effort-header"]{display:none}
[data-agy-reasoning-menu] [role="group"]:has([data-testid="model-selector-effort-option"]){display:flex;flex-direction:row;flex-wrap:wrap;gap:3px;padding:0 7px 7px}
[data-agy-reasoning-menu] [role="menuitemradio"]:has([data-testid="model-selector-effort-option"]){flex:1;justify-content:center;width:auto;min-width:40px;font-size:11px;padding:5px 6px;border-radius:6px}
[data-agy-reasoning-menu] [role="menuitemradio"][aria-checked="true"]{background:var(--secondary);color:var(--foreground)}
.pt-reasoning-slider{margin:7px;padding:11px 11px 12px;border:1px solid var(--border);border-radius:12px;background:linear-gradient(145deg,#ffffff,var(--card) 65%,#f7f9fc);box-shadow:0 2px 10px #24364b05;min-width:0}
.pt-reasoning-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;font-size:12px;margin-bottom:13px;color:var(--foreground)}
.pt-reasoning-heading strong{font:600 12px ui-monospace,monospace;color:var(--secondary-foreground)}
.pt-reasoning-rail{position:relative;height:30px;border-radius:999px;background:linear-gradient(180deg,#f5f8fc 0%,#e6ecf3 46%,#d6dfe9 100%);box-shadow:inset 0 1px 2px #ffffff,inset 0 -1px 3px #6f839a24,0 1px 3px #34465f0a;isolation:isolate}
.pt-reasoning-rail::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(90deg,#b7c5d7,#d1deed 55%,#e3ebf5);width:var(--agy-reasoning-fill,100%);box-shadow:0 0 8px #e3ecf833;opacity:.75;z-index:-1}
.pt-reasoning-rail::after{content:'';position:absolute;inset:3px 12px;pointer-events:none;background:radial-gradient(circle at 5% 70%,#fff9 0 1px,transparent 2px),radial-gradient(circle at 19% 27%,#fff8 0 1px,transparent 2px),radial-gradient(circle at 34% 63%,#fffc 0 1px,transparent 2px),radial-gradient(circle at 52% 32%,#fff9 0 1px,transparent 2px),radial-gradient(circle at 71% 65%,#fff9 0 1px,transparent 2px),radial-gradient(circle at 87% 24%,#fffc 0 1px,transparent 2px)}
.pt-reasoning-slider input[type="range"]{position:relative;z-index:1;display:block;appearance:none;-webkit-appearance:none;width:100%;height:30px;padding:0 3px;margin:0;background:transparent;cursor:ew-resize;border:0;border-radius:999px;box-sizing:border-box}
.pt-reasoning-slider input[type="range"]::-webkit-slider-runnable-track{height:30px;background:transparent;border-radius:999px}
.pt-reasoning-slider input[type="range"]::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:26px;height:26px;margin-top:2px;background:linear-gradient(150deg,#ffffff,#f7f9fc);border:1px solid #b9c5d3;border-radius:50%;box-shadow:0 1px 5px #263b5533,0 0 0 3px #ffffff50}
.pt-reasoning-slider input[type="range"]::-moz-range-track{height:30px;background:transparent}
.pt-reasoning-slider input[type="range"]::-moz-range-thumb{width:24px;height:24px;background:#fff;border:1px solid #fff;border-radius:50%;box-shadow:0 1px 5px #263b5533,0 0 0 3px #ffffff50}
.pt-reasoning-slider input:focus-visible{outline:2px solid #8da5c2;outline-offset:4px}
.pt-reasoning-slider:focus-within{box-shadow:0 0 0 3px #cbd9eb33;border-color:#9eafc3}
.pt-reasoning-slider[data-effort="auto"] .pt-reasoning-rail{background:linear-gradient(#edf1f7,#ffffff 25%,#e0e7ef 60%,#bfcbd9);box-shadow:inset 0 1px 3px #fff,0 1px 4px #53677f18}
.pt-reasoning-slider[data-effort="auto"] .pt-reasoning-rail::before{background:linear-gradient(#ffffff,#e7edf5 40%,#b5c4d5);box-shadow:none;opacity:.5}
.pt-reasoning-slider[data-effort="auto"] .pt-reasoning-heading strong{color:var(--secondary-foreground)}
@media(prefers-reduced-motion:no-preference){.pt-reasoning-slider:focus-within .pt-reasoning-rail::after{animation:agy-reasoning-spark .35s ease-out}}
@keyframes agy-reasoning-spark{from{opacity:.35;transform:translateX(-3px)}to{opacity:1;transform:translateX(0)}}
`;
  doc.head.append(style);
  let disposed = false;
  const remove = (menu, entry) => { entry.root.remove(); menu.removeAttribute('data-agy-reasoning-menu'); entries.delete(menu); };
  function syncLabel(entry, index) {
    const choice = entry.choices[index]; if (!choice) return;
    if (entry.value.textContent !== choice.label) entry.value.textContent = choice.label;
    entry.root.dataset.effort = choice.value;
    entry.input.setAttribute('aria-valuetext', choice.label);
    entry.root.style.setProperty('--agy-reasoning-fill', `${Math.max(8, index / Math.max(1, entry.choices.length - 1) * 100)}%`);
  }
  function apply(settings = {}) {
    if (disposed) return;
    const enabled = settings.enabled !== false && settings.appearanceReasoningSlider === true;
    for (const [menu, entry] of entries) if (!enabled || !menu.isConnected || !entry.root.isConnected) remove(menu, entry);
    if (!enabled) return;
    for (const header of doc.querySelectorAll('[data-testid="model-selector-effort-header"]')) {
      const menu = header.closest('[role="menu"]'); if (!menu) continue;
      const choices = nativeReasoningChoices(menu), selected = choices.findIndex(choice => choice.selected);
      if (choices.length < 2 || selected < 0) { const entry = entries.get(menu); if (entry) remove(menu, entry); continue; }
      let entry = entries.get(menu);
      if (!entry) {
        const root = doc.createElement('div'); root.className = 'pt-reasoning-slider';
        root.dataset.agyPowertoolsRoot = 'reasoning-slider'; root.dataset.testid = 'agy-reasoning-slider';
        const heading = doc.createElement('div'); heading.className = 'pt-reasoning-heading';
        const label = doc.createElement('span'), value = doc.createElement('strong'); heading.append(label, value);
        heading.title = header.querySelector('[data-testid="model-selector-effort-info"]')?.getAttribute('aria-label') || '';
        const rail = doc.createElement('div'); rail.className = 'pt-reasoning-rail';
        const input = doc.createElement('input'); input.type = 'range'; input.min = '0'; input.step = '1';
        input.dataset.testid = 'agy-reasoning-range'; rail.append(input); root.append(heading, rail);
        entry = { root, input, value, label, choices, dragging: false }; entries.set(menu, entry);
        root.addEventListener('pointerdown', event => { entry.dragging = true; event.stopPropagation(); });
        root.addEventListener('pointerup', () => { entry.dragging = false; });
        root.addEventListener('pointercancel', () => { entry.dragging = false; input.value = String(entry.choices.findIndex(c => c.selected)); syncLabel(entry, Number(input.value)); });
        root.addEventListener('click', event => event.stopPropagation());
        input.addEventListener('keydown', event => { if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) event.stopPropagation(); });
        input.addEventListener('input', () => syncLabel(entry, Number(input.value)));
        input.addEventListener('change', () => {
          entry.dragging = false;
          const choice = entry.choices[Number(input.value)];
          // Delegate the committed choice to the existing native radio action.
          if (menu.isConnected && choice?.button.isConnected && !choice.selected && !choice.button.hasAttribute('data-disabled') && choice.button.getAttribute('aria-disabled') !== 'true') choice.button.click();
        });
        menu.insertBefore(root, header.nextSibling); menu.setAttribute('data-agy-reasoning-menu', '');
      }
      entry.choices = choices; entry.input.max = String(choices.length - 1);
      const title = globalThis.__agyI18n?.uiText?.('推理等级', 'Reasoning level', settings.language) || (/^zh/.test(settings.language || '') ? '推理等级' : 'Reasoning level');
      if (entry.label.textContent !== title) entry.label.textContent = title;
      entry.input.setAttribute('aria-label', title);
      if (!entry.dragging && doc.activeElement !== entry.input) { entry.input.value = String(selected); syncLabel(entry, selected); }
    }
  }
  function dispose() { disposed = true; for (const [menu, entry] of entries) remove(menu, entry); style.remove(); }
  return { apply, dispose };
}

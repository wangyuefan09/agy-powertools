// Original Powertools visual layer. Design direction inspired by Obsidian Prism.
// No Prism source, telemetry, network services or runtime dependencies are included.
const appearancePalettes = {
  cool: { mode: 'light', bg: '#f4f7fc', sidebar: '#eaf0f8', card: '#ffffff', raised: '#edf2fa', foreground: '#18263a', secondaryForeground: '#34465f', mutedForeground: '#58677c', border: '#d6e0ed', muted: '#edf2f8', code: '#eef3fa', shadow: '0 10px 30px -15px #1f3c6633', sheen: '#ffffffb8' },
  paper: { mode: 'light', bg: '#f8f5ef', sidebar: '#eee7dc', card: '#fffdf9', raised: '#f0e9de', foreground: '#302a23', secondaryForeground: '#4b4034', mutedForeground: '#6f6253', border: '#dcd3c6', muted: '#f1ece3', code: '#f0eade', shadow: '0 10px 30px -15px #59402430', sheen: '#ffffffb8' },
  midnight: { mode: 'dark', bg: '#10141d', sidebar: '#0c1018', card: '#171d29', raised: '#202a3c', foreground: '#e7edf7', secondaryForeground: '#bac7da', mutedForeground: '#93a2b8', border: '#303b4d', muted: '#171e2b', code: '#121925', shadow: '0 14px 34px -16px #000000a8', sheen: '#ffffff08' },
  charcoal: { mode: 'dark', bg: '#191715', sidebar: '#131210', card: '#211f1b', raised: '#2c2721', foreground: '#f2eadc', secondaryForeground: '#d2c4ae', mutedForeground: '#b0a18e', border: '#423a30', muted: '#211e1a', code: '#191713', shadow: '0 14px 34px -16px #000000a8', sheen: '#fff3dc08' }
};
const appearanceAccents = {
  blue: ['#3466c0', '#91b9ff'], iris: ['#7654b8', '#c0a4f5'], jade: ['#15745c', '#75cfb2'],
  amber: ['#9b5b16', '#e8b76e'], graphite: ['#526277', '#bac8dc']
};

export function appearanceCss(theme, accent = 'blue') {
  const p = appearancePalettes[theme];
  if (!p) return '';
  const primary = (appearanceAccents[accent] || appearanceAccents.blue)[p.mode === 'dark' ? 1 : 0];
  const tokens = {
    background: p.bg, content: p.bg, shell: p.bg, 'body-background': p.bg,
    sidebar: p.sidebar, 'sidebar-foreground': p.foreground, 'sidebar-muted': p.raised, 'sidebar-secondary': p.raised,
    card: p.card, popover: p.card, 'card-border': p.border, border: p.border,
    secondary: p.raised, muted: p.muted, foreground: p.foreground,
    'secondary-foreground': p.secondaryForeground, 'muted-foreground': p.mutedForeground, placeholder: p.mutedForeground,
    primary, 'primary-foreground': p.mode === 'dark' ? p.sidebar : '#ffffff', link: primary, ring: primary,
    'agy-polish-code': p.code, 'agy-polish-shadow': p.shadow, 'agy-polish-sheen': p.sheen
  };
  const root = 'html[data-agy-appearance]';
  return `
${root},${root} body{${Object.entries(tokens).map(([key,value]) => `--${key}:${value}!important`).join(';')};color-scheme:${p.mode}}
${root} body,${root} #root{background:var(--background);color:var(--foreground)}
${root} [data-testid="sidebar-split"]{background:var(--sidebar);border-inline-end:1px solid var(--border)}
${root} [data-testid="sidebar-navigation-items"] a,${root} [data-testid="conversation-row-sidebar"]{border-radius:10px}
${root} [data-testid="conversation-row-sidebar"]:hover,${root} [data-testid="sidebar-navigation-items"] a:hover{background:var(--secondary)}
${root} [data-testid="sidebar-navigation-items"] a[aria-current="page"]{background:color-mix(in srgb,var(--primary) 12%,var(--card));box-shadow:inset 3px 0 0 var(--primary)}
${root} .surface-composer-card{background:linear-gradient(150deg,var(--agy-polish-sheen),transparent 65%),var(--card)!important;border:1px solid var(--border)!important;border-radius:17px!important;box-shadow:var(--agy-polish-shadow),inset 0 1px 0 var(--agy-polish-sheen)}
${root} .surface-composer-card:focus-within{border-color:color-mix(in srgb,var(--primary) 56%,var(--border))!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--primary) 10%,transparent),var(--agy-polish-shadow)}
${root} [data-testid="user-message-bubble"]{background:color-mix(in srgb,var(--primary) 6%,var(--card));border:1px solid color-mix(in srgb,var(--primary) 14%,var(--border));border-radius:15px;box-shadow:inset 0 1px 0 var(--agy-polish-sheen)}
${root} [data-markdown-root] pre{background:var(--agy-polish-code)!important;border:1px solid var(--border);border-radius:12px;overflow-x:auto}
${root} [data-markdown-root] blockquote{border-inline-start-color:color-mix(in srgb,var(--primary) 55%,var(--border));color:var(--secondary-foreground)}
${root} [data-markdown-root] :is(h1,h2,h3){letter-spacing:-.018em;text-wrap:balance}
${root} :is([role="menu"],[role="listbox"],[role="dialog"],.pt-card,.pt-qp){background:var(--card);border-color:var(--border);border-radius:13px;box-shadow:var(--agy-polish-shadow),inset 0 1px 0 var(--agy-polish-sheen)}
${root} .pt-header-wrap{background:var(--background);backdrop-filter:none}
${root} :is(.pt-tabs,.pt-field,.pt-search){background:var(--secondary)}
${root} .pt-tab[aria-current="page"]{background:var(--card);box-shadow:0 1px 4px #00000012}
${root} :is(button,a):focus-visible{outline:2px solid var(--primary);outline-offset:2px}
${root} :is([data-testid="conversation-view"],.pt-page){scrollbar-color:color-mix(in srgb,var(--foreground) 22%,transparent) transparent}
${root}[data-agy-appearance-motion] :is(.surface-composer-card,.pt-card,.pt-tab,[data-testid="conversation-row-sidebar"],[data-testid="sidebar-navigation-items"] a){transition:background-color 160ms ease,border-color 160ms ease,box-shadow 180ms ease}
${root}[data-agy-appearance-motion] :is([role="menu"],[role="listbox"],.pt-qp){animation:agy-polish-open 160ms cubic-bezier(.2,.8,.2,1)}
@keyframes agy-polish-open{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){${root}[data-agy-appearance-motion] :is(.surface-composer-card,.pt-card,.pt-tab,[data-testid="conversation-row-sidebar"],[data-testid="sidebar-navigation-items"] a,[role="menu"],[role="listbox"],.pt-qp){transition:none;animation:none}}
`;
}

export function createAppearanceController(doc = document) {
  const style = doc.createElement('style');
  style.dataset.agyAppearanceStyle = '';
  doc.head.append(style);
  let previous = '', disposed = false;
  function apply(settings = {}) {
    if (disposed) return;
    const theme = settings.enabled !== false && appearancePalettes[settings.appearanceTheme] ? settings.appearanceTheme : 'native';
    const accent = Object.hasOwn(appearanceAccents, settings.appearanceAccent) ? settings.appearanceAccent : 'blue';
    const motion = settings.appearanceMotion !== false;
    const key = `${theme}:${accent}:${motion}`;
    if (key === previous) return;
    previous = key;
    if (theme === 'native') {
      doc.documentElement.removeAttribute('data-agy-appearance');
      doc.documentElement.removeAttribute('data-agy-appearance-mode');
      doc.documentElement.removeAttribute('data-agy-appearance-motion');
      style.textContent = '';
      return;
    }
    style.textContent = appearanceCss(theme, accent);
    doc.documentElement.setAttribute('data-agy-appearance', theme);
    doc.documentElement.setAttribute('data-agy-appearance-mode', appearancePalettes[theme].mode);
    doc.documentElement.toggleAttribute('data-agy-appearance-motion', motion);
  }
  function dispose() {
    disposed = true;
    for (const name of ['data-agy-appearance','data-agy-appearance-mode','data-agy-appearance-motion']) doc.documentElement.removeAttribute(name);
    style.remove();
  }
  return { apply, dispose };
}
export function homeDashboardCss() {
  return `
[data-agy-home-layout] {justify-content:flex-start;gap:20px!important;padding-top:clamp(28px,12vh,150px)!important}
[data-agy-home-layout] > [data-testid="home-greeting"], [data-agy-home-native-spacer], [data-agy-home-native-suggestions] {display:none!important}
[data-agy-powertools-root="home-dashboard"] {display:block;width:min(100%,740px);flex-shrink:0;margin-inline:auto;container-type:inline-size}
.pt-home-dashboard {width:100%;padding:0 12px 16px;color:var(--foreground);font-family:inherit;box-sizing:border-box;--home-muted:var(--muted-foreground);--home-blue:#648ce5;--home-violet:#9173d5;--home-cyan:#55b9c8;--home-peach:#d09b70}
.pt-home-header {display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:36px}
.pt-home-header h1 {font-family:ui-serif,'Songti SC','STSong',Georgia,serif;font-weight:400;font-size:clamp(21px,3cqw,28px);letter-spacing:.03em;line-height:1.5;margin:0;text-wrap:balance}
.pt-home-ready {display:flex;align-items:center;gap:7px;font:9px ui-monospace,monospace;letter-spacing:.12em;color:var(--home-muted);white-space:nowrap}
.pt-home-ready i {width:4px;height:4px;border-radius:50%;background:var(--home-cyan);box-shadow:-7px 0 var(--home-violet),-14px 0 var(--home-peach);margin-left:14px}
.pt-home-grid {display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:36px}
.pt-home-activity,.pt-home-models {min-width:0}
.pt-home-label-row {display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;font-size:10px;color:var(--home-muted)}
.pt-home-label-row h2 {margin:0;font:inherit;font-size:11px;letter-spacing:.04em;color:var(--secondary-foreground)}
.pt-home-label-row > span {font-size:9px}
.pt-home-heatmap {display:grid;grid-template-rows:repeat(7,minmax(0,1fr));grid-template-columns:repeat(26,minmax(0,1fr));grid-auto-flow:column;gap:4px;width:100%;aspect-ratio:26/7}
.pt-home-heatmap > span,.pt-home-legend i {display:block;min-width:0;border-radius:2px;background:color-mix(in srgb,var(--home-blue) 7%,var(--card,var(--background)));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--border) 40%,transparent)}
.pt-home-dashboard [data-level="1"] {background:color-mix(in srgb,var(--home-blue) 22%,var(--card,var(--background)))}
.pt-home-dashboard [data-level="2"] {background:color-mix(in srgb,var(--home-violet) 43%,var(--card,var(--background)))}
.pt-home-dashboard [data-level="3"] {background:color-mix(in srgb,var(--home-blue) 67%,var(--card,var(--background)))}
.pt-home-dashboard [data-level="4"] {background:var(--home-violet)}
.pt-home-heatmap > span:hover {outline:1px solid var(--home-blue);outline-offset:2px}
.pt-home-legend {display:flex;justify-content:space-between;align-items:center;margin-top:8px;color:var(--home-muted);font-size:9px;font-variant-numeric:tabular-nums}
.pt-home-legend > div {display:flex;align-items:center;gap:4px}
.pt-home-legend i {width:7px;height:7px}
.pt-home-story {margin-top:18px;font-family:ui-serif,'Songti SC','STSong',Georgia,serif;font-size:19px;line-height:1.5;letter-spacing:.03em}
.pt-home-story strong {font-weight:500;font-variant-numeric:tabular-nums}
.pt-home-story > span {font-family:inherit;font-size:10px;color:var(--home-muted);letter-spacing:0}
.pt-home-numbers {display:flex;gap:18px;flex-wrap:wrap;margin-top:8px;color:var(--home-muted);font-size:10px}
.pt-home-readout {display:inline-flex;align-items:baseline;gap:4px;white-space:nowrap}
.pt-home-readout strong {font-weight:500;color:var(--secondary-foreground);font-variant-numeric:tabular-nums}
.pt-home-periods {display:flex;align-items:center;gap:4px;margin:-3px 0 14px}
.pt-home-periods button,.pt-home-links button {border:0;background:transparent;color:var(--home-muted);font:inherit;font-size:10px;cursor:pointer;border-radius:5px;padding:3px 6px}
.pt-home-periods button[aria-pressed="true"] {color:var(--home-blue);background:color-mix(in srgb,var(--home-blue) 9%,transparent)}
.pt-home-links button:hover,.pt-home-periods button:hover {color:var(--home-blue);background:var(--secondary)}
.pt-home-model-list {display:flex;flex-direction:column;gap:15px;min-height:107px}
.pt-home-model {--home-model-color:var(--home-blue)}
.pt-home-model[data-color="1"] {--home-model-color:var(--home-violet)}
.pt-home-model[data-color="2"] {--home-model-color:var(--home-cyan)}
.pt-home-model[data-color="3"] {--home-model-color:var(--home-peach)}
.pt-home-model-line {display:flex;gap:8px;align-items:center;margin-bottom:6px;font-size:10px;color:var(--secondary-foreground);font-variant-numeric:tabular-nums}
.pt-home-model-line > span:first-child {display:flex;gap:6px;align-items:center;min-width:0;flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.pt-home-model-line i {width:4px;height:4px;flex:none;border-radius:1px;background:var(--home-model-color);transform:rotate(45deg)}
.pt-home-model-line small {font-size:9px;color:var(--home-muted)}
.pt-home-model-track {height:3px;border-radius:9px;background:color-mix(in srgb,var(--home-model-color) 12%,transparent);overflow:hidden}
.pt-home-model-track > span {display:block;height:100%;border-radius:inherit;background:var(--home-model-color)}
.pt-home-model-note {font-size:9px;color:var(--home-muted);margin-top:12px}
.pt-home-footer {display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:16px;margin-top:22px;border-top:1px solid color-mix(in srgb,var(--border) 65%,transparent);font-size:9px;color:var(--home-muted)}
.pt-home-footer > div {display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.pt-home-footer > .pt-home-links {gap:4px;flex-wrap:nowrap}
.pt-home-empty,.pt-home-error {font-size:11px;color:var(--home-muted);line-height:1.6}
[data-agy-home-input] {position:relative}
[data-agy-home-input]::before {content:'';position:absolute;pointer-events:none;left:2%;right:2%;top:-50px;height:75px;background:radial-gradient(ellipse at 25% 75%,color-mix(in srgb,#b9a5f6 30%,transparent),transparent 58%),radial-gradient(ellipse at 65% 80%,color-mix(in srgb,#74e1df 32%,transparent),transparent 62%);filter:blur(15px)}
[data-agy-powertools-root="home-decoration"] {position:absolute;right:28px;top:-32px;z-index:2;pointer-events:none;display:block}
.pt-home-decoration {display:flex;align-items:flex-end;gap:12px}
.pt-home-sprite-iris {transform:translateY(-2px)}
html[data-agy-home-active][data-agy-appearance-motion] .pt-home-dashboard {animation:agy-home-arrive .3s ease both}
@keyframes agy-home-arrive {from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
@container (max-width:540px) {.pt-home-grid{gap:22px;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}.pt-home-ready{display:none}.pt-home-header{margin-bottom:24px}.pt-home-footer{align-items:flex-start;flex-direction:column}.pt-home-story{font-size:17px}.pt-home-label-row>span{display:none}.pt-home-heatmap{gap:3px}}
@container (max-width:360px) {.pt-home-grid{grid-template-columns:minmax(0,1fr)}.pt-home-model-list{min-height:0}.pt-home-header{margin-bottom:18px}.pt-home-models{margin-top:4px}}
@media (max-height:760px) {[data-agy-home-layout]{padding-top:24px!important}.pt-home-header{margin-bottom:22px}.pt-home-story{margin-top:12px}.pt-home-footer{margin-top:14px}}
@media(prefers-reduced-motion:reduce){html[data-agy-home-active] .pt-home-dashboard {animation:none}}
`;
}

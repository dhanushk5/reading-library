/* Shared text settings for the library and every book.
   A choice made on one page is remembered on all of them.
   Pages with <html data-tt> place the --tt-* values in their own CSS.
   Any other book gets general styles and a floating Aa button. */
(() => {
if (window.TypeTools) return;

// g: the Google Fonts request. Fonts without g are already on most devices.
const FONTS = [
  { name: 'Figtree', g: 'Figtree:ital,wght@0,400..800;1,400..800', kind: 'sans-serif' },
  { name: 'Arial', stack: 'Arial,Helvetica,sans-serif' },
  { name: 'Google Sans', g: 'Google+Sans:ital,wght@0,400..700;1,400..700', kind: 'sans-serif' },
  { name: 'Host Grotesk', g: 'Host+Grotesk:ital,wght@0,400..800;1,400..800', kind: 'sans-serif' },
  { name: 'Lora', g: 'Lora:ital,wght@0,400..700;1,400..700', kind: 'serif' },
  { name: 'Outfit', g: 'Outfit:wght@400..800', kind: 'sans-serif' },
  { name: 'Playfair Display', g: 'Playfair+Display:ital,wght@0,400..800;1,400..800', kind: 'serif' },
  { name: 'Times New Roman', stack: '"Times New Roman",Times,serif' },
  // Extra fonts chosen for easy reading
  { name: 'Literata', g: 'Literata:ital,wght@0,400..800;1,400..800', kind: 'serif' },
  { name: 'Source Serif 4', g: 'Source+Serif+4:ital,wght@0,400..800;1,400..800', kind: 'serif' },
  { name: 'Merriweather', g: 'Merriweather:ital,wght@0,400..800;1,400..800', kind: 'serif' },
  { name: 'Inter', g: 'Inter:ital,wght@0,400..800;1,400..800', kind: 'sans-serif' },
  { name: 'Lexend', g: 'Lexend:wght@400..800', kind: 'sans-serif' },
  { name: 'Atkinson Hyperlegible Next', g: 'Atkinson+Hyperlegible+Next:ital,wght@0,400..800;1,400..800', kind: 'sans-serif' }
];

// TODO(human): choose the settings a first-time reader sees (Reset returns to these too)
const DEFAULTS = {
  font: 'Figtree',  // any name from FONTS
  size: 18,         // 14 to 30 (pixels)
  line: 1.65,       // 1.2 to 2.2 (line spacing)
  letter: 0,        // -0.02 to 0.1 (letter spacing)
  weight: 400,      // 400, 500 or 600
  width: 68         // 54, 68 or 84 (characters per line)
};

const STEPS = {
  size: { label: 'Text size', min: 14, max: 30, step: 1, show: v => v + ' px' },
  line: { label: 'Line spacing', min: 1.2, max: 2.2, step: 0.05, show: v => v.toFixed(2) },
  letter: { label: 'Letter spacing', min: -0.02, max: 0.1, step: 0.01, show: v => Math.round(v * 100) + '%' }
};
const CHOICES = {
  weight: { label: 'Thickness', options: [[400, 'Regular'], [500, 'Medium'], [600, 'Bold']] },
  width: { label: 'Line width', options: [[54, 'Narrow'], [68, 'Normal'], [84, 'Wide']] }
};
const KEY = 'type-settings', root = document.documentElement, panels = new Set();
const fontOf = name => FONTS.find(f => f.name === name);
const stackOf = f => f.stack || `"${f.name}",${f.kind}`;

function clean(raw) {
  const s = { ...DEFAULTS }, r = raw && typeof raw === 'object' ? raw : {};
  if (fontOf(r.font)) s.font = r.font;
  for (const k in STEPS) if (Number.isFinite(r[k])) s[k] = Math.min(STEPS[k].max, Math.max(STEPS[k].min, r[k]));
  for (const k in CHOICES) if (CHOICES[k].options.some(o => o[0] === r[k])) s[k] = r[k];
  return s;
}
function read() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return clean(); } }
let state = read();

const loaded = new Set();
function loadFonts(requests) {
  const todo = requests.filter(g => g && !loaded.has(g));
  if (!todo.length) return;
  todo.forEach(g => loaded.add(g));
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?' + todo.map(g => 'family=' + g).join('&') + '&display=swap';
  document.head.append(link);
}

function apply() {
  const f = fontOf(state.font);
  loadFonts([f.g]);
  const vars = { font: stackOf(f), size: state.size + 'px', line: state.line, letter: state.letter + 'em', weight: state.weight, width: state.width + 'ch' };
  for (const k in vars) root.style.setProperty('--tt-' + k, vars[k]);
  panels.forEach(p => p.isConnected ? paint(p) : panels.delete(p));
}
function change(patch) {
  state = clean({ ...state, ...patch });
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  apply();
}

// Update controls in place: replacing them would drop keyboard focus.
function paint(p) {
  p.querySelectorAll('[data-tt-font]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ttFont === state.font));
  p.querySelectorAll('[data-tt-pick]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ttValue === state[b.dataset.ttPick]));
  p.querySelectorAll('[data-tt-out]').forEach(o => { o.textContent = STEPS[o.dataset.ttOut].show(state[o.dataset.ttOut]); });
  p.querySelectorAll('[data-tt-step]').forEach(b => {
    const s = STEPS[b.dataset.ttStep], v = state[b.dataset.ttStep];
    b.setAttribute('aria-disabled', +b.dataset.ttDir < 0 ? v <= s.min : v >= s.max);
  });
}

function mount(host, { width = false } = {}) {
  loadFonts(FONTS.map(f => f.g));
  const p = document.createElement('div');
  p.className = 'tt';
  p.innerHTML = `<div class="tt-l">Font</div><div class="tt-fonts" role="group" aria-label="Font">${FONTS.map(f =>
      `<button type="button" data-tt-font="${f.name}" style='font-family:${stackOf(f)}'>${f.name}</button>`).join('')}</div>` +
    Object.entries(STEPS).map(([k, s]) => `<div class="tt-row" role="group" aria-label="${s.label}"><span class="tt-l">${s.label}</span>
      <button type="button" data-tt-step="${k}" data-tt-dir="-1" aria-label="Less">&minus;</button><output data-tt-out="${k}"></output><button type="button" data-tt-step="${k}" data-tt-dir="1" aria-label="More">+</button></div>`).join('') +
    Object.entries(CHOICES).filter(([k]) => k !== 'width' || width).map(([k, c]) => `<div class="tt-l">${c.label}</div><div class="tt-seg" role="group" aria-label="${c.label}">${c.options.map(([v, t]) =>
      `<button type="button" data-tt-pick="${k}" data-tt-value="${v}">${t}</button>`).join('')}</div>`).join('') +
    '<button type="button" class="tt-reset" data-tt-reset>Reset text settings</button>';
  p.addEventListener('click', e => {
    const b = e.target.closest('button'), d = b && b.dataset;
    if (!b) return;
    if (d.ttFont) change({ font: d.ttFont });
    else if (d.ttStep) change({ [d.ttStep]: +(state[d.ttStep] + STEPS[d.ttStep].step * d.ttDir).toFixed(2) });
    else if (d.ttPick) change({ [d.ttPick]: +d.ttValue });
    else if ('ttReset' in d) change(DEFAULTS);
  });
  host.append(p);
  panels.add(p);
  paint(p);
  return p;
}

const css = document.createElement('style');
css.textContent = `
.tt{font:400 15px/1.3 system-ui,sans-serif;letter-spacing:0}.tt *{box-sizing:border-box}
.tt button{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;padding:6px 10px;display:flex;align-items:center;justify-content:center;font:inherit;color:inherit}
.tt button:focus-visible{outline:3px solid currentColor;outline-offset:-3px}
.tt button[aria-pressed=true]{background:#c8f51e;color:#0c0d08}.tt button[aria-disabled=true]{opacity:.35;cursor:default}
.tt-l{font-weight:600;margin:0 0 6px}
.tt-fonts{max-height:232px;overflow-y:auto;overscroll-behavior:contain;border:1.5px solid;border-radius:8px;margin-bottom:12px}
.tt .tt-fonts button{display:flex;width:100%;justify-content:flex-start;font-size:17px;padding-inline:14px}
.tt-row{display:grid;grid-template-columns:1fr 44px 58px 44px;align-items:center;margin-bottom:8px}.tt-row .tt-l{margin:0}.tt-row output{text-align:center}
.tt-row button{border:1.5px solid;border-radius:8px;font-size:20px}
.tt-seg{display:flex;border:1.5px solid;border-radius:8px;overflow:hidden;margin-bottom:14px}.tt-seg button{flex:1}
.tt .tt-reset{text-decoration:underline;padding-inline:0}
#tt-panel{position:fixed;right:16px;bottom:76px;z-index:2147483000;width:min(340px,calc(100vw - 32px));max-height:calc(100vh - 100px);overflow-y:auto;box-sizing:border-box;padding:18px;background:Canvas;color:CanvasText;border:2px solid;border-radius:12px;box-shadow:0 10px 30px #0004}
#tt-panel[hidden]{display:none}
#tt-open{all:unset;box-sizing:border-box;position:fixed;right:16px;bottom:16px;z-index:2147483000;width:52px;height:52px;border-radius:50%;background:#c8f51e;color:#0c0d08;border:2px solid #0c0d08;font:700 19px/1 system-ui,sans-serif;text-align:center;cursor:pointer}
#tt-open:focus-visible{outline:3px solid CanvasText;outline-offset:3px}
@media print{#tt-open,#tt-panel{display:none}}
html:not([data-tt]) :is(body,p,li,dt,dd,td,th,blockquote,figcaption,summary,label,h2,h3,h4,h5,h6):not(.tt *){font-family:var(--tt-font)!important}
html:not([data-tt]) :is(p,li,dd,blockquote){font-size:var(--tt-size)!important;line-height:var(--tt-line)!important;letter-spacing:var(--tt-letter)!important;font-weight:var(--tt-weight)!important}
html:not([data-tt]) h1{font-family:"Jersey 25",sans-serif!important;font-weight:400!important;letter-spacing:0!important}`;
document.head.append(css);
loadFonts(['Jersey+25']);
apply();

function setup() {
  let opener = document.querySelector('[data-tt-open]');
  if (!opener) {
    if (root.hasAttribute('data-tt')) return;   // the page mounts the tools itself
    opener = document.createElement('button');
    opener.id = 'tt-open'; opener.type = 'button'; opener.textContent = 'Aa';
    opener.setAttribute('aria-label', 'Text settings');
    document.body.append(opener);
  }
  const box = document.createElement('div');
  box.id = 'tt-panel'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Text settings');
  opener.after(box);
  const show = v => {
    if (v && !box.firstChild) mount(box);
    box.hidden = !v; opener.setAttribute('aria-expanded', v);
  };
  show(false);
  opener.addEventListener('click', () => show(box.hidden));
  document.addEventListener('click', e => { if (!box.contains(e.target) && !opener.contains(e.target)) show(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { show(false); opener.focus(); } });
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', setup) : setup();

const sync = () => { state = read(); apply(); };
addEventListener('storage', e => { if (e.key === KEY || e.key === null) sync(); });
addEventListener('pageshow', e => { if (e.persisted) sync(); });

// sw.js adds this file to uploaded books that do not include it.
const here = document.currentScript && document.currentScript.src;
if (here && 'serviceWorker' in navigator && /^https?:/.test(location.protocol))
  navigator.serviceWorker.register(new URL('sw.js', here)).catch(() => {});

window.TypeTools = { mount };
})();

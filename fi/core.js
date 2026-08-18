/* ============================================================
   FOOTBALL INTELLIGENCE — core runtime
   State, persistence, DOM helpers, icons, chart primitives.
   ============================================================ */
(function(){
'use strict';

/* ---------- tiny DOM helpers ---------- */
const $  = (s, r) => (r||document).querySelector(s);
const $$ = (s, r) => Array.from((r||document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s)
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const attr = s => esc(s).replace(/\n/g,' ');
const uid = () => 'x' + Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(-3);
const nf = (n, d) => {
  if (n == null || isNaN(n)) return '—';
  const v = Number(n);
  return d === undefined ? (Number.isInteger(v) ? v.toLocaleString('en-GB') : v.toFixed(1))
                         : v.toFixed(d);
};
const pct = n => nf(n,1) + '%';

/* ---------- icons (inline, stroked) ---------- */
const P = {
  home:'M3 10.4 12 3l9 7.4M5.5 9.4V20h13V9.4',
  search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0',
  shield:'M12 3 4.5 6v6c0 4.5 3.2 7.9 7.5 9 4.3-1.1 7.5-4.5 7.5-9V6L12 3Z',
  swords:'M4 4h4l10 10-4 4L4 8V4ZM20 4h-4L6 14l4 4L20 8V4Z',
  trophy:'M7 4h10v5a5 5 0 0 1-10 0V4ZM4 5h3v3a3 3 0 0 1-3-3ZM20 5h-3v3a3 3 0 0 0 3-3ZM9 20h6M12 14v6',
  compare:'M12 3v18M6 8 3 12l3 4M18 8l3 4-3 4',
  folder:'M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z',
  video:'M3 6.5A1.5 1.5 0 0 1 4.5 5h9A1.5 1.5 0 0 1 15 6.5v11A1.5 1.5 0 0 1 13.5 19h-9A1.5 1.5 0 0 1 3 17.5v-11ZM15 10l6-3.5v11L15 14',
  fpl:'M4 20V10M10 20V4M16 20v-7M22 20h-20',
  bookmark:'M6 4h12v17l-6-4-6 4V4Z',
  gear:'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4V3.8a2 2 0 1 1 4 0V4a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4h-.2Z',
  spark:'M12 3v4M12 17v4M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M17.7 6.3l1.4-1.4M4.9 19.1l1.4-1.4M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z',
  plus:'M12 5v14M5 12h14',
  check:'M4 12.5 9 17.5 20 6.5',
  x:'M6 6l12 12M18 6 6 18',
  menu:'M4 7h16M4 12h16M4 17h16',
  send:'M4 12 20 4l-6 16-2.5-6.5L4 12Z',
  chart:'M4 19V5M4 19h16M8 15l3.5-4 3 2.5L20 8',
  doc:'M6 3h8l4 4v14H6V3ZM14 3v4h4M9 12h6M9 16h6',
  bolt:'M13 3 5 14h6l-1 7 8-11h-6l1-7Z',
  info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 7.6v.2',
  clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5.2l3.2 2',
  layers:'M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5M3 17.5l9 5 9-5',
  target:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM12 13.2a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z',
  arrow:'M5 12h13M13 6l6 6-6 6',
  copy:'M8 8h11v11H8V8ZM5 16H4V4h12v1',
  print:'M7 8V3h10v5M7 18H5v-6h14v6h-2M8 14h8v7H8v-7Z',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  filter:'M4 5h16l-6.2 7.4V19l-3.6-2v-4.6L4 5Z'
};
const ic = (n, cls) => `<svg viewBox="0 0 24 24" class="${cls||''}" aria-hidden="true"><path d="${P[n]||''}"/></svg>`;

/* ---------- persistence ---------- */
const KEY = 'fi-research-v1';
const blank = () => ({ players:[], teams:[], matches:[], stats:[], packs:[], activePack:null, recent:[], settings:{ sources:true, aiLabels:true } });
let S = blank();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) S = Object.assign(blank(), JSON.parse(raw));
  if (!S.settings) S.settings = blank().settings;
} catch(e){ S = blank(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };

/* ---------- toast ---------- */
let toastT;
function toast(msg, actionLabel, actionFn){
  const t = $('#toast');
  t.innerHTML = ic('check') + `<span>${esc(msg)}</span>` +
    (actionLabel ? `<button class="btn btn-sm" id="toast-act" style="margin-left:4px">${esc(actionLabel)}</button>` : '');
  if (actionLabel) $('#toast-act').onclick = () => { t.classList.remove('on'); actionFn && actionFn(); };
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), actionLabel ? 5200 : 2600);
}

/* ---------- saved entities ---------- */
function isSaved(kind, id){ return (S[kind]||[]).indexOf(id) > -1; }
function toggleSave(kind, id, label){
  const arr = S[kind] || (S[kind] = []);
  const i = arr.indexOf(id);
  if (i > -1){ arr.splice(i,1); toast(label + ' removed from Saved'); }
  else { arr.push(id); toast(label + ' saved'); }
  save(); FI.emit();
  return i === -1;
}
function saveStat(obj){
  S.stats = S.stats || [];
  const key = obj.text;
  if (S.stats.some(s => s.text === key)){ toast('Already in Saved statistics'); return false; }
  S.stats.unshift(Object.assign({ id: uid(), at: Date.now() }, obj));
  save(); FI.emit(); toast('Statistic saved');
  return true;
}

/* ---------- research packs ---------- */
function packs(){ return S.packs; }
function activePack(){
  if (!S.packs.length) return null;
  return S.packs.find(p => p.id === S.activePack) || S.packs[0];
}
function createPack(title){
  const p = { id: uid(), title: title || 'Untitled research', created: Date.now(), notes:'', items:[] };
  S.packs.unshift(p); S.activePack = p.id; save(); FI.emit();
  return p;
}
function deletePack(id){
  S.packs = S.packs.filter(p => p.id !== id);
  if (S.activePack === id) S.activePack = S.packs.length ? S.packs[0].id : null;
  save(); FI.emit();
}
function addToPack(packId, item){
  const p = S.packs.find(x => x.id === packId); if (!p) return false;
  if (p.items.some(i => i.text === item.text && i.type === item.type)) { toast('Already in “' + p.title + '”'); return false; }
  p.items.unshift(Object.assign({ id: uid(), at: Date.now() }, item));
  save(); FI.emit();
  toast('Added to “' + p.title + '”', 'Open', () => location.hash = '#/research/' + p.id);
  return true;
}
/* Opens the pack picker; creates a first pack automatically if none exist. */
function addToResearch(item){
  if (!S.packs.length){
    const p = createPack(item.suggestPack || 'My research');
    addToPack(p.id, item);
    return;
  }
  if (S.packs.length === 1){ addToPack(S.packs[0].id, item); return; }
  openPicker(item);
}
function openPicker(item){
  const ov = $('#picker');
  ov.innerHTML = `
    <div class="sbox" style="max-width:440px" role="dialog" aria-label="Add to research pack">
      <div class="sbox-top" style="height:52px">
        <b style="font-size:14px;flex:1">Add to research pack</b>
        <button class="as-close" data-close style="margin:0">${ic('x')}</button>
      </div>
      <div class="sbox-body">
        ${S.packs.map(p => `
          <button class="sres" data-pack="${p.id}">
            <span class="qa-ic" style="width:30px;height:30px">${ic('folder')}</span>
            <span class="sres-main"><b>${esc(p.title)}</b><span>${p.items.length} item${p.items.length===1?'':'s'}</span></span>
          </button>`).join('')}
        <div style="padding:10px 16px 4px;border-top:1px solid var(--line);margin-top:6px">
          <button class="btn btn-sm" data-new style="width:100%">${ic('plus')} New research pack</button>
        </div>
      </div>
    </div>`;
  ov.classList.add('on');
  const close = () => ov.classList.remove('on');
  ov.onclick = e => { if (e.target === ov || e.target.closest('[data-close]')) close(); };
  $$('[data-pack]', ov).forEach(b => b.onclick = () => { addToPack(b.dataset.pack, item); close(); });
  $('[data-new]', ov).onclick = () => {
    close();
    askName('Name your research pack', item.suggestPack || 'New research', name => {
      const p = createPack(name || 'Untitled research');
      addToPack(p.id, item);
    });
  };
}

/* ---------- recent searches ---------- */
function pushRecent(q, href){
  if (!q) return;
  S.recent = (S.recent || []).filter(r => r.q.toLowerCase() !== q.toLowerCase());
  S.recent.unshift({ q, href: href || ('#/search?q=' + encodeURIComponent(q)), at: Date.now() });
  S.recent = S.recent.slice(0, 8);
  save(); FI.emit();
}

/* ---------- crests / avatars ---------- */
function crest(teamId, size){
  const t = FI.team(teamId); size = size || 34;
  if (!t) return '';
  return `<span class="crest" style="width:${size}px;height:${size}px;font-size:${Math.max(8, size*0.30).toFixed(1)}px;letter-spacing:-.04em;
    background:linear-gradient(150deg,${t.hue},#0A0F17)"><span>${esc(t.short)}</span></span>`;
}
function leagueBadge(size){
  size = size || 30;
  return `<span class="crest" style="width:${size}px;height:${size}px;font-size:${Math.max(8, size*0.28).toFixed(1)}px;letter-spacing:-.04em;
    background:linear-gradient(150deg,var(--accent),#0A0F17)"><span>${esc(FI.league.short)}</span></span>`;
}
function initials(name){
  return name.split(/\s+/).map(w => w[0]).slice(0,2).join('').toUpperCase();
}
function avatar(name, size, square){
  size = size || 36;
  return `<span class="avatar${square?' sq':''}" style="width:${size}px;height:${size}px;font-size:${Math.round(size*0.36)}px">${esc(initials(name))}</span>`;
}

/* ---------- source indicator + tooltip ---------- */
function src(text){
  if (S.settings && S.settings.sources === false) return '';
  return `<span class="src" data-tip="${attr(text)}">${ic('info')}Source</span>`;
}
function srcDot(text){
  if (S.settings && S.settings.sources === false) return '';
  return `<span class="src-i" data-tip="${attr(text)}">i</span>`;
}
const TIP_FOOT = 'In the full product, statistics would be provided through licensed football data providers and verified sources. All figures shown here are prototype data.';
function initTips(){
  const tip = $('#tip');
  let cur = null;
  document.addEventListener('mouseover', e => {
    const t = e.target.closest('[data-tip]');
    if (!t || t === cur) return;
    cur = t;
    tip.innerHTML = `<b>${esc(t.dataset.tip)}</b>${esc(TIP_FOOT)}`;
    tip.classList.add('on');
    place(t);
  });
  document.addEventListener('mouseout', e => {
    if (!e.target.closest('[data-tip]')) return;
    cur = null; tip.classList.remove('on');
  });
  document.addEventListener('scroll', () => { if (cur) place(cur); }, true);
  function place(t){
    const r = t.getBoundingClientRect();
    tip.style.visibility = 'hidden'; tip.style.left = '0px'; tip.style.top = '0px';
    const tr = tip.getBoundingClientRect();
    let x = Math.min(Math.max(8, r.left), window.innerWidth - tr.width - 8);
    let y = r.top - tr.height - 8;
    if (y < 8) y = r.bottom + 8;
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.style.visibility = '';
  }
}

/* ============================================================
   CHART PRIMITIVES — hand-rolled SVG, no libraries
   ============================================================ */
const CH = {};

/* vertical bar chart with optional second series.
   Proportional viewBox + uniform scaling, so labels never distort. */
CH.bars = function(opts){
  const { labels, series, height=46, format=(v=>nf(v,1)) } = opts;
  const W = 100, H = height, padB = 9, padT = 6;
  const max = Math.max(0.0001, ...series.flatMap(s => s.values));
  const n = labels.length, slot = W / n;
  const gw = series.length > 1 ? slot * 0.28 : slot * 0.44;
  const gap = series.length > 1 ? slot * 0.06 : 0;
  const groupW = series.length * gw + (series.length - 1) * gap;
  let bars = '';
  labels.forEach((lb, i) => {
    const cx = slot * i + slot / 2;
    series.forEach((s, si) => {
      const v = s.values[i];
      const h = (v / max) * (H - padB - padT);
      const x = cx - groupW / 2 + si * (gw + gap);
      const y = H - padB - h;
      bars += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${gw.toFixed(2)}" height="${Math.max(.6,h).toFixed(2)}"
        rx="0.7" fill="${s.colour}"><title>${esc(lb)} · ${esc(s.name)}: ${esc(format(v))}</title></rect>`;
      if (n * series.length <= 12)
        bars += `<text x="${(x+gw/2).toFixed(2)}" y="${(y-1.4).toFixed(2)}" text-anchor="middle" style="font-size:2.0px;fill:${s.colour}">${esc(format(v))}</text>`;
    });
    bars += `<text x="${cx.toFixed(2)}" y="${(H-padB+3.6).toFixed(2)}" text-anchor="middle" style="font-size:2.1px">${esc(lb)}</text>`;
  });
  const grid = [0,0.5,1].map(f => {
    const y = padT + (1-f) * (H - padB - padT);
    return `<line class="grid-l" x1="0" x2="${W}" y1="${y.toFixed(2)}" y2="${y.toFixed(2)}" stroke-width=".25"/>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${grid}
    <line class="axis" x1="0" x2="${W}" y1="${H-padB}" y2="${H-padB}" stroke-width=".3"/>${bars}</svg>`;
};

/* line / area chart, same proportional treatment */
CH.line = function(opts){
  const { labels, series, height=44, format=(v=>nf(v,1)), yZero=true } = opts;
  const W = 100, H = height, padB = 9, padT = 5;
  const all = series.flatMap(s => s.values);
  const max = Math.max(...all), min = yZero ? 0 : Math.min(...all);
  const span = Math.max(0.0001, max - min);
  const n = labels.length;
  const X = i => n === 1 ? W/2 : 2 + (i / (n - 1)) * (W - 4);
  const Y = v => padT + (1 - (v - min) / span) * (H - padB - padT);
  let out = [0,0.25,0.5,0.75,1].map(f => {
    const y = padT + f * (H - padB - padT);
    return `<line class="grid-l" x1="0" x2="${W}" y1="${y.toFixed(2)}" y2="${y.toFixed(2)}" stroke-width=".25"/>`;
  }).join('');
  series.forEach(s => {
    const pts = s.values.map((v,i) => `${X(i).toFixed(2)},${Y(v).toFixed(2)}`).join(' ');
    if (s.area)
      out += `<polygon points="${X(0).toFixed(2)},${(H-padB).toFixed(2)} ${pts} ${X(n-1).toFixed(2)},${(H-padB).toFixed(2)}" fill="${s.colour}" opacity=".10"/>`;
    out += `<polyline points="${pts}" fill="none" stroke="${s.colour}" stroke-width=".55"
      stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="1.6 1.2"' : ''}/>`;
    s.values.forEach((v,i) => {
      out += `<circle cx="${X(i).toFixed(2)}" cy="${Y(v).toFixed(2)}" r=".8" fill="#0A0F17" stroke="${s.colour}" stroke-width=".5"><title>${esc(labels[i])} · ${esc(s.name)}: ${esc(format(v))}</title></circle>`;
    });
  });
  labels.forEach((lb,i) => {
    out += `<text x="${X(i).toFixed(2)}" y="${(H-padB+3.6).toFixed(2)}" text-anchor="middle" style="font-size:2.1px">${esc(lb)}</text>`;
  });
  out += `<text x="0" y="${(padT - 1).toFixed(2)}" style="font-size:2px;fill:var(--dim)">${esc(format(max))}</text>`;
  out += `<text x="0" y="${(H - padB - 1).toFixed(2)}" style="font-size:2px;fill:var(--dim)">${esc(format(min))}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${out}</svg>`;
};

/* radar for 6 rated attributes */
CH.radar = function(opts){
  const { axes, series, size=250 } = opts;
  const R = 34, cx = 50, cy = 50, n = axes.length;
  const pt = (i, r) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  let out = '';
  [0.25,0.5,0.75,1].forEach(f => {
    const p = axes.map((_,i) => pt(i, R*f).map(v=>v.toFixed(2)).join(',')).join(' ');
    out += `<polygon points="${p}" fill="none" stroke="#1A2331" stroke-width=".5"/>`;
  });
  axes.forEach((_,i) => {
    const [x,y] = pt(i,R);
    out += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(2)}" y2="${y.toFixed(2)}" stroke="#1A2331" stroke-width=".5"/>`;
  });
  series.forEach(s => {
    const p = s.values.map((v,i) => pt(i, R * Math.max(0.04, v/100)).map(x=>x.toFixed(2)).join(',')).join(' ');
    out += `<polygon points="${p}" fill="${s.colour}" fill-opacity=".16" stroke="${s.colour}" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`;
    s.values.forEach((v,i) => {
      const [x,y] = pt(i, R * Math.max(0.04, v/100));
      out += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.5" fill="${s.colour}"><title>${esc(axes[i])} · ${esc(s.name)}: ${v}</title></circle>`;
    });
  });
  axes.forEach((ax,i) => {
    const [x,y] = pt(i, R + 8);
    const anchor = x < cx - 3 ? 'end' : x > cx + 3 ? 'start' : 'middle';
    out += `<text x="${x.toFixed(2)}" y="${(y+1.6).toFixed(2)}" text-anchor="${anchor}" style="font-size:4.2px">${esc(ax)}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 100 100" style="max-width:${size}px;margin:0 auto;display:block">${out}</svg>`;
};

/* donut for a single share */
CH.donut = function(value, label, colour){
  const r = 34, c = 2 * Math.PI * r, on = (value/100) * c;
  return `<svg class="chart" viewBox="0 0 100 100" style="width:104px;height:104px">
    <circle cx="50" cy="50" r="${r}" fill="none" stroke="#151E2B" stroke-width="9"/>
    <circle cx="50" cy="50" r="${r}" fill="none" stroke="${colour||'var(--accent)'}" stroke-width="9"
      stroke-linecap="round" stroke-dasharray="${on.toFixed(2)} ${(c-on).toFixed(2)}" transform="rotate(-90 50 50)"/>
    <text x="50" y="49" text-anchor="middle" style="font-size:17px;font-weight:700;fill:var(--text)">${esc(nf(value,1))}</text>
    <text x="50" y="61" text-anchor="middle" style="font-size:7.5px">${esc(label||'')}</text>
  </svg>`;
};

/* attacking-zone pitch */
CH.pitch = function(zones, teamName){
  const band = (x, w, val, name) => {
    const alpha = 0.10 + (val / 100) * 1.35;
    return `<rect x="${x}" y="4" width="${w}" height="122" fill="var(--accent)" opacity="${Math.min(0.62,alpha).toFixed(3)}"/>
      <text class="zone-lbl" x="${x + w/2}" y="62" text-anchor="middle">${val}%</text>
      <text class="zone-sub" x="${x + w/2}" y="74" text-anchor="middle">${esc(name)}</text>`;
  };
  return `<svg class="pitch" viewBox="0 0 200 130" role="img" aria-label="${attr((teamName||'Team') + ' attacking zones')}">
    <rect x="4" y="4" width="192" height="122" fill="#08110C" stroke="rgba(255,255,255,.16)" stroke-width="1.2"/>
    ${band(4, 64, zones.left, 'Left')}${band(68, 64, zones.centre, 'Centre')}${band(132, 64, zones.right, 'Right')}
    <g class="ln">
      <rect x="4" y="4" width="192" height="122"/>
      <line x1="4" y1="65" x2="196" y2="65"/>
      <circle cx="100" cy="65" r="19" />
      <rect x="4" y="26" width="26" height="78"/>
      <rect x="170" y="26" width="26" height="78"/>
      <rect x="4" y="47" width="9" height="36"/>
      <rect x="187" y="47" width="9" height="36"/>
    </g>
    <text x="100" y="122" text-anchor="middle" style="fill:rgba(255,255,255,.45);font-size:7px">Share of open-play chances created by zone</text>
  </svg>`;
};

/* horizontal rating rows */
CH.ratings = function(map, colour){
  return `<div style="display:grid;gap:13px">` + Object.keys(map).map(k => `
    <div class="rate">
      <div class="rate-top"><span>${esc(k)}</span><b style="color:${colour||'var(--accent)'}">${map[k]}</b></div>
      <div class="bar"><i style="width:${map[k]}%;background:${colour||'var(--accent)'}"></i></div>
    </div>`).join('') + `</div>`;
};

/* ---- full pitch with a starting XI or a shape ---- */
CH.pitchXI = function(spots, opts){
  opts = opts || {};
  const W = 200, H = 128;
  const px = p => 6 + (p.x / 100) * (W - 12);
  const clampX = x => (x < 26 ? 8 : x > W - 26 ? W - 8 : x).toFixed(1);
  const py = p => 5 + ((100 - p.y) / 100) * (H - 10);
  const dots = spots.map(p => {
    const x = px(p), y = py(p);
    const on = opts.active === p.code;
    return `<g class="xi-dot ${opts.clickable ? 'click' : ''}" ${opts.clickable ? `data-pos="${esc(p.code)}"` : ''}>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on ? 8.4 : 7}"
        fill="${on ? 'var(--accent)' : 'rgba(10,16,24,.94)'}" stroke="${on ? 'var(--accent)' : opts.colour || 'var(--accent)'}" stroke-width="1.2"/>
      <text x="${x.toFixed(1)}" y="${(y + 2.2).toFixed(1)}" text-anchor="middle"
        style="font-size:5.2px;font-weight:700;fill:${on ? '#04180E' : 'var(--text)'}">${esc(p.code)}</text>
      ${p.note ? `<text x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}" text-anchor="middle" style="font-size:3.9px;fill:rgba(255,255,255,.6)">${esc(p.note)}</text>` : ''}
      <title>${esc(p.code)}${p.note ? ' — ' + esc(p.note) : ''}</title>
    </g>`;
  }).join('');
  return `<svg class="pitch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${attr(opts.label || 'Team shape')}">
    <rect x="6" y="5" width="${W-12}" height="${H-10}" fill="#08110C"/>
    ${pitchLines(W,H)}${dots}
    ${opts.caption ? `<text x="${W/2}" y="${H-2}" text-anchor="middle" style="font-size:4.4px;fill:rgba(255,255,255,.45)">${esc(opts.caption)}</text>` : ''}
  </svg>`;
};

/* ---- attacking-zone bands ---- */
CH.pitchZones = function(zones, caption){
  const W = 200, H = 128;
  const band = (x, w, val, name) => `
    <rect x="${x}" y="5" width="${w}" height="${H-10}" fill="var(--accent)" opacity="${Math.min(0.30, 0.05 + (val/100)*0.62).toFixed(3)}"/>
    <text x="${x + w/2}" y="${H/2 - 2}" text-anchor="middle" style="font-size:11px;font-weight:700;fill:var(--text)">${val}%</text>
    <text x="${x + w/2}" y="${H/2 + 9}" text-anchor="middle" style="font-size:5px;fill:rgba(255,255,255,.6)">${esc(name)}</text>`;
  const w = (W - 12) / 3;
  return `<svg class="pitch" viewBox="0 0 ${W} ${H}" role="img">
    <rect x="6" y="5" width="${W-12}" height="${H-10}" fill="#08110C"/>
    ${band(6, w, zones.left, 'Left')}${band(6+w, w, zones.centre, 'Centre')}${band(6+2*w, w, zones.right, 'Right')}
    ${pitchLines(W,H)}
    <text x="${W/2}" y="${H-2}" text-anchor="middle" style="font-size:4.4px;fill:rgba(255,255,255,.45)">${esc(caption || 'Share of chances created by zone')}</text>
  </svg>`;
};

/* ---- touch map: 5 vertical zones x 3 lanes ---- */
CH.heat = function(grid, caption){
  const W = 200, H = 128;
  const cw = (W - 12) / grid.length, ch = (H - 10) / 3;
  let cells = '';
  grid.forEach((col, x) => col.forEach((v, y) => {
    cells += `<rect x="${(6 + x*cw).toFixed(1)}" y="${(5 + (2-y)*ch).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}"
      fill="var(--accent)" opacity="${(0.04 + (v/100) * 0.72).toFixed(3)}"><title>${v}% of touches</title></rect>`;
  }));
  return `<svg class="pitch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Touch map">
    <rect x="6" y="5" width="${W-12}" height="${H-10}" fill="#08110C"/>${cells}${pitchLines(W,H)}
    <text x="${W/2}" y="${H-2}" text-anchor="middle" style="font-size:4.4px;fill:rgba(255,255,255,.45)">${esc(caption || 'Share of touches by zone · attacking left to right')}</text>
  </svg>`;
};

function pitchLines(W,H){
  return `<g class="ln">
    <rect x="6" y="5" width="${W-12}" height="${H-10}"/>
    <line x1="${W/2}" y1="5" x2="${W/2}" y2="${H-5}"/>
    <circle cx="${W/2}" cy="${H/2}" r="17"/>
    <rect x="6" y="${H/2-33}" width="26" height="66"/>
    <rect x="${W-32}" y="${H/2-33}" width="26" height="66"/>
    <rect x="6" y="${H/2-15}" width="10" height="30"/>
    <rect x="${W-16}" y="${H/2-15}" width="10" height="30"/>
  </g>`;
}

/* ---- rating dial ---- */
CH.gauge = function(value, max, label, colour){
  const pct = Math.max(0, Math.min(1, value / (max || 10)));
  const r = 32, c = Math.PI * r, on = pct * c;
  return `<svg class="chart" viewBox="0 0 100 62" style="width:130px;height:80px;margin:0 auto">
    <path d="M 18 52 A ${r} ${r} 0 0 1 82 52" fill="none" stroke="#151E2B" stroke-width="8" stroke-linecap="round"/>
    <path d="M 18 52 A ${r} ${r} 0 0 1 82 52" fill="none" stroke="${colour || 'var(--accent)'}" stroke-width="8"
      stroke-linecap="round" stroke-dasharray="${on.toFixed(2)} ${(c-on).toFixed(2)}"/>
    <text x="50" y="46" text-anchor="middle" style="font-size:21px;font-weight:750;fill:var(--text)">${esc(nf(value,1))}</text>
    <text x="50" y="58" text-anchor="middle" style="font-size:6.5px;fill:var(--dim)">${esc(label || '')}</text>
  </svg>`;
};

/* ---- rank strip: where a value sits against the rest of the league ---- */
CH.rankStrip = function(values, value, better){
  const max = Math.max(...values), min = Math.min(...values);
  const span = Math.max(0.0001, max - min);
  const pos = ((value - min) / span) * 100;
  const marks = values.map(v => {
    const x = ((v - min) / span) * 100;
    return `<rect x="${x.toFixed(2)}" y="3" width="0.7" height="6" rx="0.3" fill="#2A3746"/>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 100 14" preserveAspectRatio="none" style="height:14px">
    <line x1="0" x2="100" y1="6" y2="6" stroke="#1A2331" stroke-width="0.6"/>
    ${marks}
    <rect x="${Math.max(0, Math.min(99, pos)).toFixed(2)}" y="1" width="1.4" height="10" rx="0.6" fill="var(--accent)"/>
  </svg>`;
};

/* ---------- form badges ---------- */
function formRow(form, n){
  const f = n ? form.slice(-n) : form;
  return `<span class="form-row">${f.map(r => `<span class="fbox ${r}">${r}</span>`).join('')}</span>`;
}

/* ---------- dialogs ----------
   Native prompt()/confirm() are blocked inside sandboxed embeds, which would
   leave dead buttons, so the app uses its own overlay for both. */
function dialog(opts){
  const ov = document.getElementById('dialog');
  const isPrompt = opts.type === 'prompt';
  ov.innerHTML = `
    <div class="sbox" style="max-width:430px" role="dialog" aria-modal="true" aria-label="${attr(opts.title)}">
      <div class="sbox-top" style="height:52px">
        <b style="font-size:14px;flex:1">${esc(opts.title)}</b>
        <button class="as-close" data-cancel style="margin:0">${ic('x')}</button>
      </div>
      <div style="padding:16px">
        ${opts.body ? `<p class="small muted" style="line-height:1.55;margin-bottom:${isPrompt ? '12px' : '0'}">${esc(opts.body)}</p>` : ''}
        ${isPrompt ? `<input id="dlg-input" class="dlg-input" type="text" value="${attr(opts.value || '')}"
          placeholder="${attr(opts.placeholder || '')}" aria-label="${attr(opts.title)}">` : ''}
      </div>
      <div class="dlg-foot">
        <button class="btn btn-sm" data-cancel>Cancel</button>
        <button class="btn btn-sm ${opts.danger ? 'danger' : 'btn-primary'}" data-ok>${esc(opts.ok || 'Confirm')}</button>
      </div>
    </div>`;
  ov.classList.add('on');
  const input = ov.querySelector('#dlg-input');
  const close = () => { ov.classList.remove('on'); ov.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const submit = () => { const v = input ? input.value.trim() : true; close(); opts.onOk(v); };
  function onKey(e){
    if (e.key === 'Escape'){ e.preventDefault(); close(); }
    if (e.key === 'Enter' && (isPrompt || !input)){ e.preventDefault(); submit(); }
  }
  document.addEventListener('keydown', onKey);
  ov.onclick = e => { if (e.target === ov || e.target.closest('[data-cancel]')) close(); };
  ov.querySelector('[data-ok]').onclick = submit;
  if (input){ setTimeout(() => { input.focus(); input.select(); }, 30); }
}
const askName = (title, value, onOk) =>
  dialog({ type:'prompt', title, value, ok:'Save', onOk: v => { if (v !== null && v !== '') onOk(v); } });
const askConfirm = (title, body, onOk) =>
  dialog({ type:'confirm', title, body, ok:'Delete', danger:true, onOk });

/* ---------- clipboard ---------- */
function copy(text, msg){
  const done = () => toast(msg || 'Copied');
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch(e){ toast('Copy is not available in this browser'); }
    document.body.removeChild(ta);
  };
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(done).catch(fallback);
  else fallback();
}

/* ---------- export ---------- */
const bus = [];
FI.on = fn => bus.push(fn);
FI.emit = () => bus.forEach(fn => fn());
Object.assign(FI, {
  $, $$, esc, attr, uid, nf, pct, ic, icons:P, CH,
  state:S, save, toast, isSaved, toggleSave, saveStat,
  packs, activePack, createPack, deletePack, addToPack, addToResearch,
  pushRecent, crest, leagueBadge, avatar, initials, src, srcDot, initTips, formRow, TIP_FOOT, copy,
  dialog, askName, askConfirm
});
})();

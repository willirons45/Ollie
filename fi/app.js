/* ============================================================
   FOOTBALL INTELLIGENCE — shell, expandable nav, router, assistant
   ============================================================ */
(function(){
'use strict';
const { $, $$, esc, attr, ic, nf, crest, avatar, leagueBadge, V } = FI;
const W = FI.Views;

/* ---------------- navigation model ---------------- */
const NAV = [
  { id:'stats',    label:'STATS',    icon:'chart',  blurb:'Numbers with league context',
    children:[ { label:'Team', href:'#/stats/team/a' }, { label:'Player', href:'#/stats/player/a9' } ], href:'#/stats' },
  { id:'facts',    label:'FACTS',    icon:'bolt',   blurb:'Quotable, sourced facts',
    children:[ { label:'Team', href:'#/facts/team/a' }, { label:'Player', href:'#/facts/player/a9' } ], href:'#/facts' },
  { id:'tactics',  label:'TACTICS',  icon:'layers', blurb:'Shape, roles and changes',
    children:[ { label:'Team', href:'#/tactics/team/a' }, { label:'Player', href:'#/tactics/player/a9' } ], href:'#/tactics' },
  { id:'analysis', label:'ANALYSIS', icon:'target', blurb:'Ratings and set pieces',
    children:[ { label:'Team', href:'#/analysis/team/a' }, { label:'Player', href:'#/analysis/player/a9' }, { label:'Match', href:'#/analysis/match/ab' } ], href:'#/analysis' },
  { id:'compare',  label:'COMPARE',  icon:'compare', href:'#/compare?type=player' },
  { id:'research', label:'RESEARCH', icon:'folder',  href:'#/research' },
  { id:'content',  label:'CONTENT',  icon:'video',   href:'#/content' },
  { id:'fpl',      label:'FPL',      icon:'fpl',     href:'#/fpl' }
];
const OPEN = {};   /* which nav groups are expanded */

function parseHash(){
  const raw = (location.hash || '#/').replace(/^#/, '');
  const [path, qs] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  const params = {};
  new URLSearchParams(qs || '').forEach((v,k) => params[k] = v);
  return { parts, params };
}

function resolve(){
  const { parts, params } = parseHash();
  const [root, b, c] = parts;
  switch (root){
    case undefined: return W.home();
    case 'search':  return W.search(params);
    case 'ask':     return W.ask(params);
    case 'stats':
      if (b === 'team')   return W.statsTeam(c, params);
      if (b === 'player') return W.statsPlayer(c, params);
      return W.stats();
    case 'facts':
      if (b === 'team')   return W.factsTeam(c);
      if (b === 'player') return W.factsPlayer(c);
      return W.facts();
    case 'tactics':
      if (b === 'team')   return W.tacticsTeam(c, params);
      if (b === 'player') return W.tacticsPlayer(c);
      return W.tactics();
    case 'analysis':
      if (b === 'team')   return W.analysisTeam(c, params);
      if (b === 'player') return W.analysisPlayer(c);
      if (b === 'match')  return W.matchResearch(c, params);
      return W.analysis();
    case 'compare':  return W.compare(params);
    case 'research': return b ? W.researchPack(b) : W.research();
    case 'content':  return W.content(params);
    case 'fpl':      return W.fpl(params);
    case 'saved':    return W.saved(params);
    case 'settings': return W.settings();
    default: return { html: V.empty('Page not found', 'That route does not exist in the prototype.',
                        `<a class="btn btn-sm" href="#/">Back to Home</a>`) };
  }
}

let lastKey = null;
function render(){
  const { parts } = parseHash();
  V.resetReg();
  const view = resolve();
  const main = $('#view');
  main.innerHTML = view.html;
  if (view.mount) view.mount();
  /* keep the active section expanded */
  if (parts[0] && NAV.some(n => n.id === parts[0])) OPEN[parts[0]] = true;
  renderSidebar();
  const key = parts.slice(0,3).join('/');
  if (key !== lastKey){ window.scrollTo(0,0); lastKey = key; }
  document.title = pageTitle(parts) + ' · Football Intelligence';
  closeNav();
}
FI.render = render;

function pageTitle(parts){
  const [root, b, c] = parts;
  if (root === 'stats' || root === 'facts' || root === 'tactics' || root === 'analysis'){
    if (b === 'team'){ const t = FI.team(c); return (t ? t.name : 'Team') + ' · ' + cap(root); }
    if (b === 'player'){ const p = FI.player(c); return (p ? p.name : 'Player') + ' · ' + cap(root); }
    if (b === 'match'){ const m = FI.match(c); return m ? `${FI.team(m.home).name} vs ${FI.team(m.away).name}` : 'Match research'; }
    return cap(root);
  }
  return root ? cap(root) : 'Home';
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------------- sidebar ---------------- */
function renderSidebar(){
  const { parts } = parseHash();
  const root = parts[0] || '';
  const S = FI.state;
  const savedCount = S.players.length + S.teams.length + S.matches.length + S.stats.length;

  $('#nav').innerHTML = `
    <a class="nav-item ${root === '' ? 'on' : ''}" href="#/">
      <span class="nav-ic">${ic('home')}</span>Home</a>
    <a class="nav-item ${root === 'search' || root === 'ask' ? 'on' : ''}" href="#/search">
      <span class="nav-ic">${ic('search')}</span>Search</a>

    <div class="nav-label">EXPLORE</div>
    ${NAV.map(n => {
      const active = root === n.id;
      const open = !!OPEN[n.id] && n.children;
      return `<div class="nav-group ${open ? 'open' : ''}">
        <a class="nav-item ${active ? 'on' : ''}" href="${attr(n.href)}" data-nav="${n.id}">
          <span class="nav-ic">${ic(n.icon)}</span>
          <span style="flex:1">${esc(n.label)}</span>
          ${n.children ? `<button class="nav-caret ${open ? 'open' : ''}" data-toggle-nav="${n.id}" aria-label="Expand ${esc(n.label)}">${ic('arrow')}</button>` : ''}
        </a>
        ${n.children ? `<div class="nav-sub" ${open ? '' : 'hidden'}>
          ${n.children.map(ch => `<a class="nav-subitem ${active && isSub(parts, ch) ? 'on' : ''}" href="${attr(ch.href)}">${esc(ch.label)}</a>`).join('')}
        </div>` : ''}
      </div>`;
    }).join('')}

    <div class="nav-label">YOUR RESEARCH</div>
    <a class="nav-item ${root === 'saved' ? 'on' : ''}" href="#/saved">
      <span class="nav-ic">${ic('bookmark')}</span>Saved
      ${savedCount ? `<span class="nav-count">${savedCount}</span>` : ''}</a>
    <a class="nav-item ${root === 'settings' ? 'on' : ''}" href="#/settings">
      <span class="nav-ic">${ic('gear')}</span>Settings</a>

    <div class="nav-label" style="padding-bottom:4px;letter-spacing:.02em;font-size:10.5px;color:var(--muted);font-weight:600">Recent searches</div>
    ${S.recent.length
      ? S.recent.slice(0,4).map(r => `<a class="recent-item" href="${attr(r.href)}" title="${attr(r.q)}">${esc(r.q)}</a>`).join('')
      : `<div class="recent-empty">Nothing yet — try searching “Team A”.</div>`}
    <div class="nav-label" style="padding-top:12px;padding-bottom:4px;letter-spacing:.02em;font-size:10.5px;color:var(--muted);font-weight:600">Saved research</div>
    ${S.packs.length
      ? S.packs.slice(0,4).map(p => `<a class="recent-item" href="#/research/${p.id}" title="${attr(p.title)}">${esc(p.title)} <span class="dim">· ${p.items.length}</span></a>`).join('')
      : `<div class="recent-empty">No research packs yet.</div>`}
  `;
  $$('[data-toggle-nav]').forEach(b => b.onclick = e => {
    e.preventDefault(); e.stopPropagation();
    const id = b.dataset.toggleNav;
    OPEN[id] = !OPEN[id];
    renderSidebar();
  });
}
function isSub(parts, child){
  const m = (child.href || '').match(/#\/[a-z]+\/([a-z]+)/);
  return m && parts[1] === m[1];
}

/* ---------------- mobile nav ---------------- */
function openNav(){ $('#sidebar').classList.add('on'); $('#scrim').classList.add('on'); }
function closeNav(){ $('#sidebar').classList.remove('on'); $('#scrim').classList.remove('on'); }

/* ---------------- search palette ---------------- */
let rows = [], cursor = -1;
function openSearch(prefill){
  $('#search-ov').classList.add('on');
  const input = $('#ov-q');
  input.value = prefill || '';
  paint(input.value);
  setTimeout(() => input.focus(), 20);
}
function closeSearch(){ $('#search-ov').classList.remove('on'); cursor = -1; }
FI.openSearch = openSearch;

function paint(q){
  const body = $('#ov-body');
  if (!q.trim()){
    const S = FI.state;
    body.innerHTML =
      (S.recent.length ? `<div class="sgroup-h">RECENT SEARCHES</div>` +
        S.recent.slice(0,3).map(r => row({ href:r.href, title:r.q, sub:'Recent search',
          badge:`<span class="qa-ic" style="width:30px;height:30px">${ic('clock')}</span>` })).join('') : '') +
      `<div class="sgroup-h">EXAMPLE SEARCHES</div>` +
      FI.exampleSearches.slice(0,5).map(x => row({ href:'#/search?q=' + encodeURIComponent(x), title:x, sub:'Demonstration prompt',
        badge:`<span class="qa-ic" style="width:30px;height:30px">${ic('spark')}</span>` })).join('') +
      `<div class="sgroup-h">JUMP TO</div>` +
      [['Team A — stats','#/stats/team/a',crest('a',30)],
       ['Player A — stats','#/stats/player/a9',avatar('Player A',30)],
       ['Team A vs Team B — match research','#/analysis/match/ab',crest('a',30)],
       ['Compare players','#/compare?type=player',`<span class="qa-ic" style="width:30px;height:30px">${ic('compare')}</span>`]]
      .map(([t,h,b]) => row({ href:h, title:t, sub:'Shortcut', badge:b })).join('');
    bind(); return;
  }
  const res = W.searchRun(q);
  const total = res.groups.reduce((n,g) => n + g.rows.length, 0);
  if (!total && !res.questions.length){
    body.innerHTML = `<div class="sempty">No matches for “${esc(q)}”.<br><span class="small">Try “Team A”, “Player A” or “chances created”.</span></div>`;
    bind(); return;
  }
  body.innerHTML =
    (res.questions.length ? `<div class="sgroup-h">QUESTIONS</div>` +
      res.questions.map(x => row({ href:x.href, title:x.q, sub:x.sub,
        badge:`<span class="qa-ic" style="width:30px;height:30px">${ic('spark')}</span>` })).join('') : '') +
    res.groups.map(g => `<div class="sgroup-h">${esc(g.kind.toUpperCase())}</div>` +
      g.rows.map(r => row({ href:r.href, title:r.title, sub:r.sub, tail:r.tail, badge:r.badge })).join('')).join('') +
    `<div class="sgroup-h">FULL SEARCH</div>` +
    row({ href:'#/search?q=' + encodeURIComponent(q), title:`See all results for “${q}”`, sub:'Open the search page',
      badge:`<span class="qa-ic" style="width:30px;height:30px">${ic('search')}</span>` });
  bind();
}
function row(o){
  return `<a class="sres" href="${attr(o.href)}" data-q="${attr(o.title)}">${o.badge || ''}
    <span class="sres-main"><b>${esc(o.title)}</b><span>${esc(o.sub)}</span></span>
    ${o.tail ? `<span class="sres-tail">${esc(o.tail)}</span>` : ''}</a>`;
}
function bind(){
  rows = $$('#ov-body .sres'); cursor = -1;
  rows.forEach(r => r.onclick = () => {
    FI.pushRecent($('#ov-q').value.trim() || r.dataset.q, r.getAttribute('href'));
    closeSearch();
  });
}
function move(d){
  if (!rows.length) return;
  if (cursor > -1) rows[cursor].classList.remove('cursor');
  cursor = (cursor + d + rows.length) % rows.length;
  rows[cursor].classList.add('cursor');
  rows[cursor].scrollIntoView({ block:'nearest' });
}

/* ---------------- assistant ---------------- */
const convo = [];
function openAssistant(prefill){
  $('#assistant').classList.add('on');
  paintAssistant();
  if (prefill) $('#as-q').value = prefill;
  setTimeout(() => $('#as-q').focus(), 240);
}
function closeAssistant(){ $('#assistant').classList.remove('on'); }
FI.openAssistant = openAssistant;

function paintAssistant(){
  const body = $('#as-body');
  body.innerHTML = `
    <div class="as-intro">
      Ask about any club or player in the prototype dataset. Answers are split into
      <b style="color:var(--data)">DATA</b>, <b style="color:var(--fact)">FACT</b> and
      <b style="color:var(--insight)">INSIGHT</b> so it is always clear what is a statistic and what is interpretation.
    </div>
    <div class="as-legend">
      <span><span class="tag tag-DATA">DATA</span> a direct statistic</span>
      <span><span class="tag tag-FACT">FACT</span> a historical or record fact</span>
      <span><span class="tag tag-INSIGHT">INSIGHT</span> an interpretation</span>
    </div>
    ${!convo.length ? `<div class="as-sugg">
      ${FI.assistantSuggestions.map(s => `<button data-asq="${attr(s)}">${esc(s)}</button>`).join('')}
    </div>` : ''}
    ${convo.map(turn => turn.pending
      ? `<div class="as-msg"><div class="as-you">${esc(turn.q)}</div>
         <div class="as-typing">${ic('spark')}<span>Querying the prototype dataset</span>
           <span class="as-dots"><i></i><i></i><i></i></span></div></div>`
      : `<div class="as-msg">
          <div class="as-you">${esc(turn.q)}</div>
          <div class="as-intro" style="color:var(--text)">${esc(turn.a.intro)}</div>
          ${turn.a.blocks.map(b => `<div class="as-block">
            <span class="tag tag-${esc(b.tag)}" style="align-self:flex-start">${esc(b.tag)}</span>
            <div class="as-block-txt">${esc(b.text)}</div>
            <div class="insight-foot">
              <span class="src" data-tip="${attr(b.src)}">${ic('info')}Source</span>
              <span class="row" style="gap:6px">
                ${V.saveStatBtn({ type:'stat', tag:b.tag, title:'Ask FI — ' + turn.q, text:b.text, src:b.src })}
                ${V.addBtn({ type:'stat', tag:b.tag, title:'Ask FI — ' + turn.q, text:b.text, src:b.src, suggestPack:'Ask FI results' })}
              </span>
            </div>
          </div>`).join('')}
          ${turn.a.links && turn.a.links.length ? `<div class="row" style="gap:6px">
            ${turn.a.links.map(l => `<a class="btn btn-sm" href="${attr(l.href)}" data-aslink>${esc(l.label)}</a>`).join('')}</div>` : ''}
        </div>`).join('')}`;
  $$('[data-asq]').forEach(b => b.onclick = () => ask(b.dataset.asq));
  $$('[data-aslink]').forEach(a => a.onclick = () => closeAssistant());
  body.scrollTop = body.scrollHeight;
}
function ask(q){
  q = (q || '').trim(); if (!q) return;
  $('#as-q').value = '';
  const turn = { q, pending:true };
  convo.push(turn);
  FI.pushRecent(q, '#/ask?q=' + encodeURIComponent(q));
  paintAssistant();
  setTimeout(() => { turn.pending = false; turn.a = FI.ask(q); paintAssistant(); }, 600);
}

/* ---------------- delegated interactions ---------------- */
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add){ e.preventDefault(); e.stopPropagation(); FI.addToResearch(V.get(add.dataset.add)); return; }

  const st = e.target.closest('[data-savestat]');
  if (st){ e.preventDefault(); FI.saveStat(V.get(st.dataset.savestat)); return; }

  const sv = e.target.closest('[data-save]');
  if (sv){
    e.preventDefault();
    const [kind, id, label] = sv.dataset.save.split('|');
    const on = FI.toggleSave(kind, id, label);
    sv.classList.toggle('saved', on);
    sv.innerHTML = ic('bookmark') + (on ? 'Saved' : 'Save');
    return;
  }
  if (e.target.closest('#scrim')) closeNav();
});

FI.on(() => renderSidebar());

/* ---------------- keyboard ---------------- */
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)){ e.preventDefault(); openSearch(); return; }
  if (e.key === '/' && !typing){ e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape'){ closeSearch(); closeAssistant(); closeNav(); return; }
  if ($('#search-ov').classList.contains('on')){
    if (e.key === 'ArrowDown'){ e.preventDefault(); move(1); }
    if (e.key === 'ArrowUp'){ e.preventDefault(); move(-1); }
    if (e.key === 'Enter'){
      const t = cursor > -1 ? rows[cursor] : rows[0];
      const q = $('#ov-q').value.trim();
      if (t){ e.preventDefault(); FI.pushRecent(q || t.dataset.q, t.getAttribute('href')); location.hash = t.getAttribute('href'); closeSearch(); }
      else if (q){ e.preventDefault(); FI.pushRecent(q); location.hash = '#/search?q=' + encodeURIComponent(q); closeSearch(); }
    }
  }
});

/* ---------------- boot ---------------- */
function boot(){
  FI.initTips();
  $('#ov-q').addEventListener('input', e => paint(e.target.value));
  $('#search-ov').addEventListener('click', e => { if (e.target.id === 'search-ov') closeSearch(); });
  $('#topsearch').onclick = () => openSearch();
  $('#hamburger').onclick = () => openNav();
  $('#ask-fab').onclick = () => openAssistant();
  $('#as-close').onclick = () => closeAssistant();
  $('#as-send').onclick = () => ask($('#as-q').value);
  $('#as-q').addEventListener('keydown', e => { if (e.key === 'Enter') ask(e.target.value); });
  $('#ov-close').onclick = () => closeSearch();
  $('#season-label').textContent = FI.meta.season;
  $('#round-label').textContent = FI.league.roundsPlayed + ' of ' + FI.league.roundsTotal;
  window.addEventListener('hashchange', render);
  if (!location.hash) location.hash = '#/';
  render();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();

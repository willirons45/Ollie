/* ============================================================
   VIEWS — Home, Search, and the STATS section
   ============================================================ */
(function(){
'use strict';
const { esc, attr, ic, nf, src, srcDot, crest, avatar, leagueBadge, formRow, V, CH } = FI;
const W = FI.Views = FI.Views || {};
const ord = FI.ord;

/* ============================ HOME ============================ */
W.home = () => {
  const top = FI.teams[0], second = FI.teams[1];
  const topScorer = FI.players.slice().sort((a,b) => b.s.g - a.s.g)[0];
  const sections = [
    ['stats','STATS','chart','Season figures with league rank and context on every number.'],
    ['facts','FACTS','bolt','General, current and contextual facts ready to quote.'],
    ['tactics','TACTICS','layers','Shape, attacking and defensive structure, and what changed.'],
    ['analysis','ANALYSIS','target','Ratings, strengths, weaknesses and set-piece detail.']
  ];
  return { html: `
  <div class="hero">
    <h1>What do you want to know about football?</h1>
    <p>One place to find the statistics, the facts, the tactics and the analysis — instead of eight browser tabs.</p>
    <div class="hero-search">
      ${ic('search')}
      <input id="home-q" type="search" autocomplete="off" spellcheck="false"
        placeholder="Search a player, team, match, competition or ask a question…" aria-label="Search">
      <button class="btn btn-primary btn-sm" id="home-go">Search</button>
    </div>
    <div class="ex-row">
      ${FI.exampleSearches.map(q => `<button class="ex" data-ex="${attr(q)}">${esc(q)}</button>`).join('')}
    </div>
    <p class="small dim" style="margin-top:14px">Demonstration prompts. This prototype uses generic placeholder clubs and players.</p>
  </div>

  ${V.sec('Start with what you need', `<div class="grid g4">
    ${sections.map(([id,label,icon,blurb]) => `
      <a class="qa" href="#/${id}">
        <span class="qa-ic">${ic(icon)}</span>
        <b>${esc(label)}</b><span>${esc(blurb)}</span>
      </a>`).join('')}
  </div>`)}

  ${V.sec('How the platform is structured', `
    <div class="card">
      <p class="small muted" style="line-height:1.65;margin-bottom:16px">
        Every screen follows the same ladder. A number on its own is not research — it needs context,
        and interpretation has to be visibly separated from the data it came from.
      </p>
      ${V.ladder([
        { step:'STATISTIC', question:'What happened?',      text:`${top.name} created ${top.chances} chances this season.`, src:FI.SRC.season },
        { step:'CONTEXT',   question:'How does it compare?', text:`That is ${ord(top.metrics.chances.rank)} of ${top.metrics.chances.of} clubs, against a league average of ${top.metrics.chances.leagueAvg}.`, src:FI.SRC.rank },
        { step:'FACT',      question:'Why is it interesting?', text:`${top.metrics.chances.perMatch} chances per match is the highest rate in the division.`, src:FI.SRC.derived },
        { step:'ANALYSIS',  question:'Why might it be happening?', text:`Their chance-creation category scores ${top.analysis.creation.score}/10, driven by ranking ${ord(top.metrics.bigCh.rank)} for big chances as well.`, src:FI.SRC.model },
        { step:'INSIGHT',   question:'What does it mean?', text:`The volume is structural rather than a hot run — ${top.name} generate ${top.metrics.xg.value} xG, also ${ord(top.metrics.xg.rank)} in the division.`, src:FI.SRC.model }
      ])}
    </div>`)}

  ${V.sec('Today’s football', `<div class="card" style="padding:0;overflow:hidden">
    ${FI.matches.map(V.fixture).join('')}</div>`, null,
    `<a class="btn btn-sm btn-ghost" href="#/analysis/match/ab">Featured match research ${ic('arrow')}</a>`)}

  ${V.sec('Trending research', `<div class="grid g3">
    ${[[`${top.name}`, `${ord(top.pos)} · ${top.pts} pts`, `#/stats/team/${top.id}`, crest(top.id,36)],
       [`${second.name}`, `${ord(second.pos)} · ${second.pts} pts`, `#/stats/team/${second.id}`, crest(second.id,36)],
       [`${topScorer.name}`, `Leading scorer · ${topScorer.s.g} goals`, `#/stats/player/${topScorer.id}`, avatar(topScorer.name,36)],
       [`${top.name} vs ${second.name}`, 'Match research', '#/analysis/match/ab', crest(top.id,36)],
       [`${FI.league.name}`, `${FI.league.clubs} clubs · ${FI.league.roundsPlayed} rounds`, '#/stats', leagueBadge(36)],
       ['Compare two players', 'Comparison tool', '#/compare?type=player', `<span class="qa-ic" style="width:36px;height:36px">${ic('compare')}</span>`]]
      .map(([t,s2,h,b]) => `<a class="trend-card" href="${attr(h)}">${b}
        <span style="min-width:0"><b>${esc(t)}</b><span>${esc(s2)}</span></span>
        <span style="margin-left:auto;color:var(--dim)">${ic('arrow')}</span></a>`).join('')}
  </div>`)}

  <div class="banner" style="margin-top:28px">${ic('info')}<div>${esc(FI.meta.disclaimer)}</div></div>
  `,
  mount(){
    const input = FI.$('#home-q');
    const go = () => { const q = input.value.trim(); if (q){ FI.pushRecent(q); location.hash = '#/search?q=' + encodeURIComponent(q); } };
    FI.$('#home-go').onclick = go;
    input.onkeydown = e => { if (e.key === 'Enter') go(); };
    input.onfocus = () => { input.blur(); FI.openSearch(input.value); };
    FI.$$('[data-ex]').forEach(b => b.onclick = () => { FI.pushRecent(b.dataset.ex); location.hash = '#/search?q=' + encodeURIComponent(b.dataset.ex); });
  }};
};

/* ============================ SEARCH ============================ */
const QWORDS = /\b(why|how|who|what|when|which|best|compare|vs|versus|give me|tell me|find|show me|facts?|analyse|analyze|explain|should|first.half|second.half)\b/i;

W.searchIndex = () => {
  const idx = [];
  FI.namedPlayers().forEach(p => idx.push({
    kind:'Players', id:p.id, title:p.name, sub:`${p.pos} · ${FI.team(p.team).name} · ${p.age}`,
    tail:`${p.s.g}G ${p.s.a}A`, href:'#/stats/player/' + p.id, badge:avatar(p.name,30),
    hay:[p.name, p.pos, p.posLabel, FI.team(p.team).name, 'player'].join(' ').toLowerCase()
  }));
  FI.teams.forEach(t => idx.push({
    kind:'Teams', id:t.id, title:t.name, sub:`${ord(t.pos)} · ${t.pts} points · ${t.manager}`,
    tail:`${t.gf}:${t.ga}`, href:'#/stats/team/' + t.id, badge:crest(t.id,30),
    hay:[t.name, t.short, t.manager, t.stadium, 'team club'].join(' ').toLowerCase()
  }));
  FI.matches.forEach(m => {
    const h = FI.team(m.home), a = FI.team(m.away);
    idx.push({ kind:'Matches', id:m.id, title:`${h.name} vs ${a.name}`, sub:`${m.round} · ${m.date} · ${m.ko}`,
      tail:'Research', href:'#/analysis/match/' + m.id, badge:crest(m.home,30),
      hay:[h.name, a.name, h.short, a.short, m.venue, 'match fixture'].join(' ').toLowerCase() });
  });
  idx.push({ kind:'Competitions', id:'pd', title:FI.league.name, sub:`${FI.league.clubs} clubs · ${FI.league.roundsPlayed} of ${FI.league.roundsTotal} rounds`,
    tail:'Table', href:'#/stats', badge:leagueBadge(30), hay:'premier division league competition table'.toLowerCase() });
  FI.teams.forEach(t => idx.push({ kind:'Managers', id:'m-'+t.id, title:t.manager, sub:`Manager · ${t.name}`,
    tail:FI.tacticsOf(t.id).formation, href:'#/tactics/team/' + t.id, badge:avatar(t.manager,30), hay:t.manager.toLowerCase() }));
  /* statistics are searchable in their own right */
  FI.teamMetrics.forEach(d => idx.push({ kind:'Statistics', id:d.key, title:d.label, sub:'Team statistic · opens with league context',
    tail:'Stat', href:`#/stats/team/a?metric=${d.key}`, badge:`<span class="qa-ic" style="width:30px;height:30px">${ic('chart')}</span>`,
    hay:(d.label + ' ' + d.short + ' statistic stat').toLowerCase() }));
  return idx;
};

W.searchRun = q => {
  const term = q.trim().toLowerCase();
  if (!term) return { groups:[], questions:[] };
  const words = term.split(/\s+/).filter(w => w.length > 1);
  const hits = W.searchIndex().map(r => {
    let score = 0;
    const t = r.title.toLowerCase();
    if (t === term) score += 100;
    if (t.indexOf(term) === 0) score += 60;
    if (t.indexOf(term) > -1) score += 40;
    words.forEach(w => { if (r.hay.indexOf(w) > -1) score += 12; if (t.indexOf(w) > -1) score += 9; });
    return { r, score };
  }).filter(x => x.score > 0).sort((a,b) => b.score - a.score);

  const order = ['Players','Teams','Matches','Statistics','Competitions','Managers'];
  const groups = order.map(k => ({ kind:k, rows: hits.filter(h => h.r.kind === k).map(h => h.r).slice(0,5) }))
                      .filter(g => g.rows.length);

  const questions = [];
  const named = hits.slice(0,5).map(h => h.r);
  if (QWORDS.test(q) || !groups.length)
    questions.push({ q:`Ask FI: “${q.trim()}”`, sub:'Run this as a research question', href:'#/ask?q=' + encodeURIComponent(q.trim()) });
  const ps = named.filter(r => r.kind === 'Players');
  if (ps.length >= 2) questions.push({ q:`Who has the better attacking numbers — ${ps[0].title} or ${ps[1].title}?`, sub:'Opens the comparison tool', href:`#/compare?type=player&a=${ps[0].id}&b=${ps[1].id}` });
  else if (ps.length === 1) questions.push({ q:`Compare ${ps[0].title} with another player`, sub:'Opens the comparison tool', href:`#/compare?type=player&a=${ps[0].id}` });
  const ts = named.filter(r => r.kind === 'Teams');
  if (ts.length) {
    questions.push({ q:`Give me facts about ${ts[0].title}`, sub:'Opens the facts section', href:'#/facts/team/' + ts[0].id });
    questions.push({ q:`Analyse ${ts[0].title}’s last match`, sub:'Opens the tactics section', href:'#/tactics/team/' + ts[0].id });
  }
  const ms = named.filter(r => r.kind === 'Matches');
  if (ms.length) questions.push({ q:`What should I know before ${ms[0].title}?`, sub:'Opens match research', href:'#/analysis/match/' + ms[0].id });
  const st = named.filter(r => r.kind === 'Statistics');
  if (st.length) questions.push({ q:`Show me ${st[0].title.toLowerCase()} with league context`, sub:'Opens the statistic with rank and splits', href:st[0].href });
  return { groups, questions: questions.slice(0,4) };
};

W.search = params => {
  const q = params.q || '';
  const res = q ? W.searchRun(q) : null;
  const total = res ? res.groups.reduce((n,g) => n + g.rows.length, 0) : 0;
  return { html: `
    <h1 class="page-title">Search</h1>
    <p class="page-sub">Search a player, team, match, competition, manager or statistic — or ask a question in plain English.</p>
    <div class="hero-search" style="margin:20px 0 0;max-width:none">
      ${ic('search')}
      <input id="sp-q" type="search" value="${attr(q)}" autocomplete="off" spellcheck="false"
        placeholder="Search a player, team, match, competition or ask a question…" aria-label="Search">
      <button class="btn btn-primary btn-sm" id="sp-go">Search</button>
    </div>
    ${!q ? `
      ${V.sec('Try one of these', `<div class="ex-row" style="justify-content:flex-start">
        ${FI.exampleSearches.map(x => `<button class="ex" data-ex="${attr(x)}">${esc(x)}</button>`).join('')}</div>`)}
      ${V.sec('Search categories', `<div class="grid g3">
        ${[['Players','Output, ranks, form and role','#/stats'],
           ['Teams','Season figures with league context','#/stats'],
           ['Matches','Form, head-to-head and talking points','#/analysis/match/ab'],
           ['Statistics','Any metric with rank and splits','#/stats/team/a?metric=chances'],
           ['Managers','Resolves to their club’s tactics','#/tactics/team/a'],
           ['Questions','Routed to the assistant','#/ask']]
          .map(([t,s2,h]) => `<a class="card card-hover" href="${attr(h)}">
            <b style="font-size:14px;font-weight:640;display:block;margin-bottom:4px">${esc(t)}</b>
            <span class="small dim">${esc(s2)}</span></a>`).join('')}
      </div>`)}
    ` : (total || res.questions.length) ? `
      <p class="small dim" style="margin-top:16px">${total} result${total === 1 ? '' : 's'} for “${esc(q)}”</p>
      ${res.questions.length ? V.sec('Questions', `<div class="grid g2">${res.questions.map(x => `
        <a class="card card-hover row" href="${attr(x.href)}" style="gap:11px">
          <span class="qa-ic" style="width:30px;height:30px">${ic('spark')}</span>
          <span style="flex:1;min-width:0"><b style="font-size:13.5px;font-weight:580;display:block">${esc(x.q)}</b>
            <span class="small dim">${esc(x.sub)}</span></span>
          <span class="dim">${ic('arrow')}</span></a>`).join('')}</div>`) : ''}
      ${res.groups.map(g => V.sec(g.kind, `<div class="card" style="padding:6px 0">${g.rows.map(r => `
        <a class="sres" href="${attr(r.href)}">${r.badge}
          <span class="sres-main"><b>${esc(r.title)}</b><span>${esc(r.sub)}</span></span>
          <span class="sres-tail">${esc(r.tail)}</span></a>`).join('')}</div>`)).join('')}
    ` : `<div style="margin-top:26px">${V.empty('No matches for “' + q + '”',
        'This prototype holds ten placeholder clubs and their squads. Try “Team A”, “Player A” or “chances created”.',
        `<a class="btn btn-primary btn-sm" href="#/ask?q=${encodeURIComponent(q)}">${ic('spark')}Ask FI instead</a>`)}</div>`}
  `,
  mount(){
    const input = FI.$('#sp-q');
    const go = () => { const v = input.value.trim(); if (v){ FI.pushRecent(v); location.hash = '#/search?q=' + encodeURIComponent(v); } };
    FI.$('#sp-go').onclick = go;
    input.onkeydown = e => { if (e.key === 'Enter') go(); };
    FI.$$('[data-ex]').forEach(b => b.onclick = () => { FI.pushRecent(b.dataset.ex); location.hash = '#/search?q=' + encodeURIComponent(b.dataset.ex); });
    if (!q) input.focus();
  }};
};

/* ============================ STATS chooser ============================ */
W.stats = () => ({ html: `
  ${V.chooser('stats', 'Stats', 'Season statistics with league rank and context on every number. Choose whether you want to look at a club or an individual.')}
  ${V.sec(FI.league.name + ' table', `<div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>#</th><th>Club</th><th class="num">P</th><th class="num">W</th><th class="num">D</th><th class="num">L</th>
      <th class="num">GF</th><th class="num">GA</th><th class="num">GD</th><th class="num">xG</th><th class="num">xGA</th>
      <th class="num">Poss</th><th class="num">Pts</th><th>Form</th></tr></thead>
    <tbody>${FI.teams.map(t => `<tr class="clickable" data-href="#/stats/team/${t.id}">
      <td class="muted mono">${t.pos}</td>
      <td>${V.teamLink(t, t.manager)}</td>
      <td class="num">${t.played}</td><td class="num">${t.w}</td><td class="num">${t.d}</td><td class="num">${t.l}</td>
      <td class="num">${t.gf}</td><td class="num">${t.ga}</td>
      <td class="num ${t.gd > 0 ? 'pos' : t.gd < 0 ? 'neg' : ''}">${t.gd > 0 ? '+' : ''}${t.gd}</td>
      <td class="num muted">${nf(t.xg,1)}</td><td class="num muted">${nf(t.xga,1)}</td>
      <td class="num muted">${nf(t.poss,1)}%</td>
      <td class="num" style="font-weight:700;color:var(--accent)">${t.pts}</td>
      <td>${formRow(t.form,5)}</td></tr>`).join('')}</tbody></table></div>
    <p class="small dim" style="margin-top:9px">${esc(FI.league.format)} ${srcDot(FI.SRC.rank)}</p>`)}
`,
mount(){ FI.$$('tr[data-href]').forEach(tr => tr.onclick = e => { if (!e.target.closest('button,a')) location.hash = tr.dataset.href; }); }});

/* ============================ STATS → TEAM ============================ */
W.statsTeam = (id, params) => {
  const t = FI.team(id);
  if (!t) return { html: V.empty('Team not found', 'Choose a club from the Stats section.', `<a class="btn btn-sm" href="#/stats">Back to Stats</a>`) };
  const metricKey = t.metrics[params.metric] ? params.metric : null;
  const selected = (params.players || '').split(',').filter(x => x && FI.player(x));
  const cmpId = FI.team(params.cmp) ? params.cmp : null;
  const cmp = cmpId ? FI.team(cmpId) : null;
  const packName = t.name + ' research';
  const href = '#/stats/team/' + t.id;
  const overview = ['gf','assists','xg','xga','shots','chances','poss','passPct','cs','ga','bigCh','setPieceGf'];

  return { html: `
    ${teamHead(t, 'Stats')}

    <div class="with-panel">
      <div class="wp-main">

        <div class="statsearch">
          <div class="row" style="gap:10px;align-items:center">
            ${ic('search')}
            <input id="stat-q" type="search" autocomplete="off" placeholder="Search a statistic — try “first-half chances” or “possession”…" aria-label="Search a statistic">
          </div>
          <div class="chips" style="margin-top:10px">
            ${['chances','poss','setPieceGf','ppda','bigCh','defLine'].map(k =>
              `<button class="chip ${metricKey === k ? 'on' : ''}" data-metric="${k}">${esc(FI.metricDef(k).label)}</button>`).join('')}
          </div>
        </div>

        ${metricKey ? V.sec(FI.metricDef(metricKey).label, V.metricDetail(t, metricKey), null,
            `<a class="btn btn-sm btn-ghost" href="${href}">${ic('x')}Clear</a>`) : ''}

        ${V.sec('Season overview', `<div class="grid g-auto">
          ${overview.map(k => V.metricTile(t, k, { on: metricKey === k })).join('')}
        </div>
        <p class="small dim" style="margin-top:10px">Every tile shows the statistic, its rank across the ${FI.league.clubs} clubs in the division, and the league average. Click a tile for the full breakdown. ${srcDot(FI.SRC.rank)}</p>`,
          `${esc(FI.meta.season)} · ${esc(FI.meta.asOf)}`)}

        ${V.sec('Players in this team', `
          <p class="small dim" style="margin:-4px 0 12px">Select players to see their output inside the team’s totals — a statistic means more when you can see the share it represents.</p>
          <div class="chips" style="margin-bottom:14px">
            ${t.squad.filter(p => p.s.min >= 450).map(p => `<button class="chip ${selected.indexOf(p.id) > -1 ? 'on' : ''}" data-player="${p.id}">${esc(p.name)}<span class="dim"> · ${esc(p.pos)}</span></button>`).join('')}
          </div>
          ${selected.length ? `<div class="grid g${Math.min(3, selected.length)}">
            ${selected.map(pid => playerInTeam(FI.player(pid), t)).join('')}
          </div>` : V.empty('No players selected', 'Choose one or more players above to see their contribution within ' + t.name + '.')}
        `, null, selected.length ? `<a class="btn btn-sm btn-ghost" href="${href}">${ic('x')}Clear selection</a>` : '')}

        ${V.sec('Squad', `<div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>Player</th><th>Position</th><th class="num">Age</th><th class="num">Mins</th>
            <th class="num">G</th><th class="num">A</th><th class="num">Chances</th><th class="num">Rating</th><th></th></tr></thead>
          <tbody>${t.squad.slice().sort((a,b) => (b.s.g + b.s.a) - (a.s.g + a.s.a) || b.s.min - a.s.min).map(p => `
            <tr class="clickable" data-href="#/stats/player/${p.id}">
              <td>${V.playerLink(p, p.posLabel)}</td>
              <td class="muted">${esc(p.pos)}</td>
              <td class="num">${p.age}</td>
              <td class="num">${nf(p.s.min)}</td>
              <td class="num" ${p.s.g ? 'style="color:var(--accent);font-weight:650"' : ''}>${p.s.g}</td>
              <td class="num" ${p.s.a ? 'style="color:var(--data);font-weight:650"' : ''}>${p.s.a}</td>
              <td class="num">${p.s.cc}</td>
              <td class="num">${nf(p.rating,1)}${p.s.min < FI.QUALIFY ? '<span class="src-i" data-tip="Below the ' + FI.QUALIFY + '-minute qualification threshold, so this player is excluded from ranked lists">*</span>' : ''}</td>
              <td class="num"><a class="btn btn-sm btn-ghost" href="#/stats/player/${p.id}">Open</a></td>
            </tr>`).join('')}</tbody></table></div>
          <p class="small dim" style="margin-top:9px">Squad goals total ${t.squad.reduce((n,p) => n + p.s.g, 0)}, matching the club’s ${t.gf} league goals. An asterisk marks a player below the ${FI.QUALIFY}-minute qualification threshold. ${srcDot(FI.SRC.season)}</p>`)}
      </div>

      ${comparePanel('team', t, cmp, href, params)}
    </div>
  `,
  mount(){
    FI.$$('[data-metric]').forEach(b => b.onclick = () => nav({ metric: b.dataset.metric === metricKey ? '' : b.dataset.metric }));
    FI.$$('[data-player]').forEach(b => b.onclick = () => {
      const id = b.dataset.player;
      const next = selected.indexOf(id) > -1 ? selected.filter(x => x !== id) : selected.concat([id]);
      nav({ players: next.join(',') });
    });
    FI.$$('tr[data-href]').forEach(tr => tr.onclick = e => { if (!e.target.closest('button,a')) location.hash = tr.dataset.href; });
    bindComparePanel('team', t, params, nav);
    const q = FI.$('#stat-q');
    q.onkeydown = e => {
      if (e.key !== 'Enter') return;
      const hit = matchMetric(q.value);
      if (hit) nav({ metric: hit.key, half: hit.half || '' });
      else FI.toast('No statistic matched “' + q.value.trim() + '”');
    };
    function nav(patch){
      const p = Object.assign({}, params, patch);
      Object.keys(p).forEach(k => { if (!p[k]) delete p[k]; });
      const qs = new URLSearchParams(p).toString();
      location.hash = href + (qs ? '?' + qs : '');
    }
  }};
};

/* natural-language-ish statistic matching */
function matchMetric(text){
  const s = (text || '').toLowerCase().trim();
  if (!s) return null;
  const half = /first[\s-]?half/.test(s) ? 'first' : /second[\s-]?half/.test(s) ? 'second' : '';
  let best = null, bestScore = 0;
  FI.teamMetrics.forEach(d => {
    let score = 0;
    const words = d.label.toLowerCase().split(/\s+/);
    if (s.indexOf(d.label.toLowerCase()) > -1) score += 50;
    words.forEach(w => { if (w.length > 3 && s.indexOf(w) > -1) score += 12; });
    if (/chance/.test(s) && d.key === 'chances') score += 20;
    if (/possession/.test(s) && d.key === 'poss') score += 20;
    if (/press/.test(s) && d.key === 'ppda') score += 18;
    if (/set.?piece/.test(s) && d.key === 'setPieceGf') score += 18;
    if (/concede|conceded/.test(s) && d.key === 'ga') score += 18;
    if (score > bestScore){ bestScore = score; best = d; }
  });
  return best ? { key: best.key, half } : null;
}
FI.matchMetric = matchMetric;

/* a player's numbers expressed inside their team's totals */
function playerInTeam(p, t){
  const gShare = Math.round((p.s.g / Math.max(1,t.gf)) * 100);
  const aShare = Math.round((p.s.a / Math.max(1,t.assists)) * 100);
  const cShare = Math.round((p.s.cc / Math.max(1,t.chances)) * 100);
  const rankIn = key => {
    const sorted = t.squad.slice().sort((x,y) => y.s[key] - x.s[key]);
    return sorted.findIndex(x => x.id === p.id) + 1;
  };
  const item = { type:'stat', tag:'DATA', title:`${p.name} within ${t.name}`,
    text:`${p.name} has scored ${p.s.g} of ${t.name}’s ${t.gf} league goals (${gShare}%), created ${p.s.cc} of their ${t.chances} chances (${cShare}%), and ranks ${ord(rankIn('g'))} in the squad for goals.`,
    src:FI.SRC.derived, href:`#/stats/player/${p.id}`, suggestPack:`${t.name} research` };
  return `<div class="card">
    <div class="spread" style="margin-bottom:12px">
      ${V.playerLink(p, p.posLabel + ' · ' + nf(p.s.min) + ' mins')}
      <a class="btn btn-sm btn-ghost" href="#/stats/player/${p.id}">Open</a>
    </div>
    ${[['Goals', p.s.g, gShare, rankIn('g')],
       ['Assists', p.s.a, aShare, rankIn('a')],
       ['Chances created', p.s.cc, cShare, rankIn('cc')]].map(([label, val, share, rank]) => `
      <div class="pit">
        <div class="pit-top"><span>${esc(label)}</span><b>${val}</b></div>
        <div class="bar"><i style="width:${Math.min(100, share)}%"></i></div>
        <div class="pit-foot"><span>${share}% of team total</span><span>${esc(ord(rank))} in squad</span></div>
      </div>`).join('')}
    <div class="insight-foot" style="margin-top:12px">
      <span class="src" data-tip="${attr(FI.SRC.derived)}">${ic('info')}${esc(FI.SRC.derived)}</span>
      ${V.addBtn(item)}
    </div>
  </div>`;
}

/* ============================ STATS → PLAYER ============================ */
W.statsPlayer = (id, params) => {
  const p = FI.player(id);
  if (!p) return { html: V.empty('Player not found', 'Choose a player from the Stats section.', `<a class="btn btn-sm" href="#/stats">Back to Stats</a>`) };
  const t = FI.team(p.team);
  const season = FI.meta.seasons.indexOf(params.season) > -1 ? params.season : FI.meta.seasons[0];
  const current = season === FI.meta.seasons[0];
  const s = current ? p.s : FI.seasonAdjust(p.s, season);
  const cmpId = FI.player(params.cmp) ? params.cmp : null;
  const href = '#/stats/player/' + p.id;
  const packName = p.name + ' research';
  const keys = p.pos === 'GK'
    ? ['min','passPct','recov','progP','inter','duels']
    : ['g','a','xg','xa','cc','shots','sot','progC','progP','min','tackles','inter'];

  return { html: `
    ${playerHead(p, t, 'Stats', season)}

    <div class="with-panel">
      <div class="wp-main">
        ${!current ? `<div class="banner" style="margin-bottom:16px">${ic('info')}<div>You are viewing <b>${esc(season)}</b>. Only ${esc(FI.meta.seasons[0])} is fully modelled in this prototype; earlier seasons are generated for demonstration and are not ranked.</div></div>` : ''}

        ${V.sec('Season statistics', current ? `<div class="grid g-auto">
            ${keys.map(k => V.playerMetricTile(p, k)).join('')}
          </div>
          ${p.pos === 'GK' && p.gk ? `<div class="grid g4" style="margin-top:14px">
            ${V.stat('Saves', p.gk.saves, { src:FI.SRC.derived, meta:`${p.gk.shotsFaced} shots faced` })}
            ${V.stat('Save percentage', nf(p.gk.savePct,1), { unit:'%', src:FI.SRC.derived })}
            ${V.stat('Clean sheets', p.gk.cleanSheets, { src:FI.SRC.season })}
            ${V.stat('Goals prevented', (p.gk.goalsPrevented >= 0 ? '+' : '') + nf(p.gk.goalsPrevented,1), { src:FI.SRC.derived, meta:`${p.gk.conceded} conceded from ${p.gk.xgaFaced} xGA`, dir: p.gk.goalsPrevented >= 0 ? 'up' : 'down' })}
          </div>` : ''}`
        : `<div class="grid g-auto">
            ${keys.map(k => { const d = FI.playerMetricDef(k); return V.stat(d.label, nf(s[k], d.dp), { unit:d.unit || '', src:'Prototype dataset · generated history' }); }).join('')}
          </div>`,
          `${esc(season)} · ${current ? esc(FI.meta.asOf) : 'generated history'}`,
          `<div class="row" style="gap:8px"><span class="small dim">Season</span>
            <select id="season-sel" aria-label="Season">${FI.meta.seasons.map(x => `<option ${x === season ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`)}

        ${current ? V.sec('Per 90 output', `<div class="grid g4">
          ${V.stat('Goals per 90', nf(p.p90.g,2), { src:FI.SRC.derived })}
          ${V.stat('Assists per 90', nf(p.p90.a,2), { src:FI.SRC.derived })}
          ${V.stat('Involvements per 90', nf(p.p90.gi,2), { src:FI.SRC.derived })}
          ${V.stat('Chances created per 90', nf(p.p90.cc,2), { src:FI.SRC.derived })}
        </div>`, 'Derived from minutes played — the fairest way to compare players with different game time') : ''}

        ${current ? V.sec('Recent form', `<div class="card">
          ${CH.line({ labels:p.form.map(f => FI.team(f.opp).short), height:44,
            series:[{ name:'Match rating', colour:'var(--accent)', area:true, values:p.form.map(f => f.rating) }],
            format:v => nf(v,1), yZero:false })}
          <div class="chart-legend"><span><i style="background:var(--accent)"></i>Match rating over the last 8</span>
            <span class="dim">Average ${nf(p.formAvg,1)}</span>
            <span class="src" data-tip="${attr(FI.SRC.model)}">${ic('info')}${esc(FI.SRC.model)}</span></div>
        </div>
        <div class="tbl-wrap" style="margin-top:14px"><table class="tbl">
          <thead><tr><th>Opponent</th><th>Venue</th><th class="num">Mins</th><th class="num">G</th><th class="num">A</th><th class="num">Chances</th><th class="num">Rating</th></tr></thead>
          <tbody>${p.form.map(f => `<tr>
            <td>${V.teamLink(FI.team(f.opp), ord(FI.team(f.opp).pos) + ' in the division')}</td>
            <td class="muted">${f.ha === 'H' ? 'Home' : 'Away'}</td>
            <td class="num">${f.min}</td>
            <td class="num" ${f.g ? 'style="color:var(--accent);font-weight:650"' : ''}>${f.g}</td>
            <td class="num" ${f.a ? 'style="color:var(--data);font-weight:650"' : ''}>${f.a}</td>
            <td class="num">${f.cc}</td>
            <td class="num">${nf(f.rating,1)}</td></tr>`).join('')}</tbody></table></div>`,
          'Most recent match on the right') : ''}

        ${current ? V.sec('League ranking', `<div class="card">
          ${p.s.min >= FI.QUALIFY ? `
            ${V.ratingRows(keys.filter(k => p.ranks[k]).slice(0,8).map(k => {
              const rk = p.ranks[k], d = FI.playerMetricDef(k);
              return { label:`${d.label} — ${ord(rk.rank)} of ${rk.of}`, value: Math.round(((rk.of - rk.rank + 1) / rk.of) * 100), max:100, unit:'', note:`${nf(p.s[k], d.dp)}${d.unit || ''} this season` };
            }))}
            <p class="small dim" style="margin-top:14px">Bars show percentile against the ${FI.rankedCount} players in the division with at least ${FI.QUALIFY} minutes. ${srcDot(FI.SRC.rank)}</p>`
          : V.empty('Below the qualification threshold', `${p.name} has ${nf(p.s.min)} minutes. Players need ${FI.QUALIFY} to appear in ranked lists — the same convention real statistics products use.`)}
        </div>`) : ''}

        ${current ? V.sec('Inside the team', `<div class="grid g2">
          ${playerInTeam(p, t)}
          <div class="card">
            <div class="eyebrow" style="margin-bottom:12px">TEAM CONTEXT</div>
            ${V.ratingRows([
              { label:'Share of team goals', value: Math.round((p.s.g / Math.max(1,t.gf)) * 100), unit:'%', note:`${p.s.g} of ${t.gf}` },
              { label:'Share of team assists', value: Math.round((p.s.a / Math.max(1,t.assists)) * 100), unit:'%', note:`${p.s.a} of ${t.assists}` },
              { label:'Share of team chances', value: Math.round((p.s.cc / Math.max(1,t.chances)) * 100), unit:'%', note:`${p.s.cc} of ${t.chances}` },
              { label:'Share of available minutes', value: Math.round((p.s.min / (FI.league.roundsPlayed * 90)) * 100), unit:'%', note:`${nf(p.s.min)} of ${nf(FI.league.roundsPlayed * 90)}` }
            ])}
            <div class="insight-foot" style="margin-top:14px">
              <span class="src" data-tip="${attr(FI.SRC.derived)}">${ic('info')}${esc(FI.SRC.derived)}</span>
              <a class="btn btn-sm btn-ghost" href="#/stats/team/${t.id}?players=${p.id}">${ic('shield')}Open in team view</a>
            </div>
          </div>
        </div>`) : ''}
      </div>

      ${comparePanel('player', p, cmpId ? FI.player(cmpId) : null, href, params)}
    </div>
  `,
  mount(){
    const sel = FI.$('#season-sel');
    if (sel) sel.onchange = () => nav({ season: sel.value === FI.meta.seasons[0] ? '' : sel.value });
    bindComparePanel('player', p, params, nav);
    function nav(patch){
      const q = Object.assign({}, params, patch);
      Object.keys(q).forEach(k => { if (!q[k]) delete q[k]; });
      const qs = new URLSearchParams(q).toString();
      location.hash = href + (qs ? '?' + qs : '');
    }
  }};
};

/* ============================ persistent COMPARE panel ============================ */
function comparePanel(type, entity, other, href, params){
  const isTeam = type === 'team';
  const rows = isTeam
    ? [['Points','pts',0],['Goals','gf',0],['Conceded','ga',0],['xG','xg',1],['xGA','xga',1],['Possession','poss',1],['Chances','chances',0],['Big chances','bigCh',0]]
    : [['Goals','g',0],['Assists','a',0],['xG','xg',1],['xA','xa',1],['Chances','cc',0],['Shots','shots',0],['Minutes','min',0]];
  const get = (e, k) => isTeam ? e[k] : e.s[k];
  return `<aside class="wp-panel">
    <div class="panel-card">
      <div class="spread" style="margin-bottom:12px">
        <b style="font-size:13.5px;font-weight:660">Compare</b>
        <span class="tag tag-DATA">${esc(isTeam ? 'TEAM' : 'PLAYER')}</span>
      </div>
      <div class="cmp-slot">
        ${isTeam ? crest(entity.id, 26) : avatar(entity.name, 26)}
        <span style="min-width:0"><b>${esc(entity.name)}</b><span class="small dim">${esc(isTeam ? ord(entity.pos) + ' in the division' : entity.pos + ' · ' + FI.team(entity.team).name)}</span></span>
      </div>
      <div class="cmp-vs">vs</div>
      ${isTeam ? V.teamSelect(other ? other.id : '', 'cmp', entity.id) : V.playerSelect(other ? other.id : '', 'cmp', null, entity.id)}
      ${other ? `
        <div class="panel-rows">
          ${rows.map(([label, key, dp]) => {
            const va = get(entity, key), vb = get(other, key);
            const max = Math.max(va, vb, 0.0001);
            return `<div class="prow">
              <div class="prow-top"><span>${esc(label)}</span></div>
              <div class="prow-bars">
                <span class="pb"><i style="width:${(va/max)*100}%;background:var(--accent)"></i></span>
                <span class="pb"><i style="width:${(vb/max)*100}%;background:var(--data)"></i></span>
              </div>
              <div class="prow-vals"><b class="${va >= vb ? 'win' : ''}">${esc(nf(va,dp))}</b><b class="${vb >= va ? 'win' : ''}">${esc(nf(vb,dp))}</b></div>
            </div>`;
          }).join('')}
        </div>
        <div class="row" style="gap:6px;margin-top:12px">
          <a class="btn btn-sm" href="#/compare?type=${type}&a=${entity.id}&b=${other.id}">${ic('compare')}Full comparison</a>
          ${V.addBtn({ type:'comparison', tag:'DATA', title:`${entity.name} vs ${other.name}`,
            text: rows.map(([l,k,dp]) => `${l}: ${nf(get(entity,k),dp)} vs ${nf(get(other,k),dp)}`).join('\n'),
            src:FI.SRC.season, href:`#/compare?type=${type}&a=${entity.id}&b=${other.id}`, suggestPack:`${entity.name} vs ${other.name}` })}
        </div>`
      : `<p class="small dim" style="margin-top:12px;line-height:1.55">Pick a ${isTeam ? 'club' : 'player'} above to compare side by side. The panel stays with you across the Stats section.</p>`}
      <div class="divider" style="margin:14px 0"></div>
      <div class="small dim" style="line-height:1.5">${esc(FI.meta.disclaimer)}</div>
    </div>
  </aside>`;
}
function bindComparePanel(type, entity, params, nav){
  const sel = FI.$('[data-cmp]');
  if (sel) sel.onchange = () => nav({ cmp: sel.value });
}

/* ---- shared headers ---- */
function teamHead(t, section){
  const tac = FI.tacticsOf(t.id);
  return `<div class="phead">
    ${crest(t.id, 84)}
    <div class="phead-body">
      <div class="eyebrow">${esc(section.toUpperCase())} · ${esc(FI.league.name.toUpperCase())}</div>
      <h1 style="margin-top:7px">${esc(t.name)}</h1>
      <div class="phead-meta">
        <span class="meta-pill">Position <b>${esc(ord(t.pos))}</b></span>
        <span class="meta-pill">Points <b>${t.pts}</b></span>
        <span class="meta-pill">Record <b>${t.w}W ${t.d}D ${t.l}L</b></span>
        <span class="meta-pill">Manager <b>${esc(t.manager)}</b></span>
        <span class="meta-pill">Shape <b>${esc(tac.formation)}</b></span>
      </div>
      <div class="phead-actions">
        ${V.saveBtn('teams', t.id, t.name)}
        ${V.addBtn({ type:'team', title:t.name, text:`${t.name}: ${ord(t.pos)} in the ${FI.league.name} with ${t.pts} points, ${t.gf} scored and ${t.ga} conceded.`, src:FI.SRC.rank, href:`#/stats/team/${t.id}`, suggestPack:t.name + ' research' }, { big:true })}
      </div>
      <div class="sec-nav">
        ${[['stats','Stats'],['facts','Facts'],['tactics','Tactics'],['analysis','Analysis']].map(([k,l]) =>
          `<a class="sec-nav-item ${section.toLowerCase() === k ? 'on' : ''}" href="#/${k}/team/${t.id}">${esc(l)}</a>`).join('')}
      </div>
    </div>
  </div>`;
}
FI.teamHead = teamHead;

function playerHead(p, t, section, season){
  return `<div class="phead">
    ${avatar(p.name, 84, true)}
    <div class="phead-body">
      <div class="eyebrow row" style="gap:8px">
        <a href="#/stats/team/${t.id}" class="row" style="gap:6px">${crest(t.id,16)} ${esc(t.name.toUpperCase())}</a>
        <span class="dim">·</span><span>${esc(section.toUpperCase())}</span>
      </div>
      <h1 style="margin-top:7px">${esc(p.name)}</h1>
      <div class="phead-meta">
        <span class="meta-pill">Position <b>${esc(p.posLabel)}</b></span>
        <span class="meta-pill">Age <b>${p.age}</b></span>
        <span class="meta-pill">Shirt <b>#${p.num}</b></span>
        <span class="meta-pill">Foot <b>${esc(p.foot)}</b></span>
        <span class="meta-pill">Height <b>${p.height}cm</b></span>
        ${season ? `<span class="meta-pill">Season <b>${esc(season)}</b></span>` : ''}
      </div>
      <div class="phead-actions">
        <a class="btn btn-primary" href="#/compare?type=player&a=${p.id}">${ic('compare')}Compare</a>
        ${V.saveBtn('players', p.id, p.name)}
        ${V.addBtn({ type:'player', title:p.name, text:`${p.name} (${t.name}, ${p.posLabel}) — ${p.s.g} goals and ${p.s.a} assists in ${nf(p.s.min)} minutes.`, src:FI.SRC.season, href:`#/stats/player/${p.id}`, suggestPack:p.name + ' research' }, { big:true })}
      </div>
      <div class="sec-nav">
        ${[['stats','Stats'],['facts','Facts'],['tactics','Tactics'],['analysis','Analysis']].map(([k,l]) =>
          `<a class="sec-nav-item ${section.toLowerCase() === k ? 'on' : ''}" href="#/${k}/player/${p.id}">${esc(l)}</a>`).join('')}
      </div>
    </div>
  </div>`;
}
FI.playerHead = playerHead;
})();

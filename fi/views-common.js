/* ============================================================
   FOOTBALL INTELLIGENCE — shared view components
   ============================================================ */
(function(){
'use strict';
const { esc, attr, ic, nf, src, srcDot, crest, avatar, formRow, CH } = FI;
const V = FI.V = {};
const ord = FI.ord;

/* ---- action registry: lets buttons carry rich payloads safely ---- */
const REG = new Map();
V.resetReg = () => REG.clear();
V.reg = obj => { const k = 'a' + REG.size; REG.set(k, obj); return k; };
V.get = k => REG.get(k);

V.addBtn = (item, o) => {
  o = o || {};
  return `<button class="btn ${o.big ? '' : 'btn-sm'} btn-ghost" data-add="${V.reg(item)}" title="Add to a research pack">
    ${ic('plus')}${o.label || 'Add to Research'}</button>`;
};
V.saveBtn = (kind, id, label, o) => {
  o = o || {};
  const on = FI.isSaved(kind, id);
  return `<button class="btn ${o.small ? 'btn-sm' : ''} ${on ? 'saved' : ''}" data-save="${kind}|${attr(id)}|${attr(label)}">
    ${ic('bookmark')}${on ? 'Saved' : 'Save'}</button>`;
};
V.saveStatBtn = obj => `<button class="btn btn-sm btn-ghost" data-savestat="${V.reg(obj)}" title="Save this statistic">${ic('bookmark')}Save</button>`;

/* ---- section wrapper ---- */
V.sec = (title, body, note, right) => `
  <section class="sec">
    <div class="sec-head">
      <h2 class="sec-title">${esc(title)}</h2>
      ${right || (note ? `<span class="sec-note">${esc(note)}</span>` : '')}
    </div>
    ${body}
  </section>`;

V.empty = (title, body, cta) => `<div class="empty"><b>${esc(title)}</b>${esc(body)}${cta ? `<div style="margin-top:14px">${cta}</div>` : ''}</div>`;

/* ---- plain stat tile ---- */
V.stat = (label, value, o) => {
  o = o || {};
  return `<div class="stat">
    <div class="stat-k">${esc(label)}${o.src ? srcDot(o.src) : ''}</div>
    <div class="stat-v">${esc(value)}${o.unit ? `<span class="unit">${esc(o.unit)}</span>` : ''}</div>
    ${o.meta ? `<div class="stat-meta ${o.dir || ''}">${esc(o.meta)}</div>` : ''}
  </div>`;
};

/* ============================================================
   THE CORE COMPONENT OF THE PRODUCT
   Statistic + context + league rank, in one tile.
   ============================================================ */
V.metricTile = (t, key, o) => {
  o = o || {};
  const m = t.metrics[key], d = m.def;
  const unit = d.unit || '';
  const good = m.rank <= 3, bad = m.rank >= t.metrics[key].of - 2;
  const values = FI.teams.map(x => x[key]);
  const item = {
    type:'stat', tag:'DATA', title:`${t.name} — ${d.label}`,
    text:`${t.name}: ${d.label.toLowerCase()} ${m.value}${unit} — ${ord(m.rank)} of ${m.of} in the ${FI.league.name}, against a league average of ${m.leagueAvg}${unit}.`,
    src:FI.SRC.rank, href:`#/stats/team/${t.id}?metric=${key}`, suggestPack:`${t.name} research`
  };
  return `<button class="stat metric-tile ${o.on ? 'on' : ''}" data-metric="${key}" title="${attr(d.note || d.label)}">
    <div class="stat-k">${esc(d.label)}${srcDot(FI.SRC.rank)}</div>
    <div class="stat-v">${esc(nf(m.value, d.dp))}${unit ? `<span class="unit">${esc(unit)}</span>` : ''}</div>
    <div class="rank-line ${good ? 'good' : bad ? 'bad' : ''}">
      <b>${esc(ord(m.rank))}</b> of ${m.of} in the league
    </div>
    ${CH.rankStrip(values, m.value, d.better)}
    <div class="stat-meta">${d.agg === 'sum'
      ? `${esc(nf(m.perMatch,2))} per match · league avg ${esc(nf(m.leagueAvgPerMatch,2))}`
      : `League average ${esc(nf(m.leagueAvg, d.dp))}${esc(unit)}`}</div>
    <span class="tile-add" data-add="${V.reg(item)}" title="Add to Research">${ic('plus')}</span>
  </button>`;
};

/* full contextual breakdown of one metric — the "search a statistic" answer */
V.metricDetail = (t, key) => {
  const m = t.metrics[key], d = m.def, unit = d.unit || '';
  const values = FI.teams.map(x => x[key]);
  const sorted = FI.teams.slice().sort((x,y) => d.better === 'low' ? x[key] - y[key] : y[key] - x[key]);
  const isSum = d.agg === 'sum';
  const item = {
    type:'stat', tag:'DATA', title:`${t.name} — ${d.label}`,
    text:`${t.name}: ${d.label.toLowerCase()} ${m.value}${unit} (${ord(m.rank)} of ${m.of}). Per match ${m.perMatch}. League average ${m.leagueAvg}${unit}. Home ${m.home}${unit}, away ${m.away}${unit}. First half ${m.firstHalf}${unit}, second half ${m.secondHalf}${unit}. Previous season ${m.prevSeason}${unit}.`,
    src:FI.SRC.rank, href:`#/stats/team/${t.id}?metric=${key}`, suggestPack:`${t.name} research`
  };
  return `<div class="card metric-detail">
    <div class="spread" style="align-items:flex-start;gap:14px;flex-wrap:wrap">
      <div>
        <div class="eyebrow">${esc(d.label.toUpperCase())}</div>
        <div class="big-stat">${esc(nf(m.value, d.dp))}${unit ? `<span class="unit">${esc(unit)}</span>` : ''}</div>
        <div class="rank-line ${m.rank <= 3 ? 'good' : m.rank >= m.of - 2 ? 'bad' : ''}" style="font-size:13px">
          <b>${esc(ord(m.rank))}</b> in the ${esc(FI.league.name)} of ${m.of} clubs
        </div>
      </div>
      <div class="row" style="gap:8px">
        ${V.saveStatBtn(item)}${V.addBtn(item)}
      </div>
    </div>
    ${d.note ? `<p class="small dim" style="margin-top:10px;line-height:1.5">${esc(d.note)}</p>` : ''}
    <div class="ctx-grid">
      ${isSum
        ? ctx('Per match', nf(m.perMatch,2), `League average ${nf(m.leagueAvgPerMatch,2)} per match`)
        : ctx('Season average', nf(m.value, d.dp) + unit, `League average ${nf(m.leagueAvg, d.dp)}${unit}`)}
      ${ctx('League average', nf(m.leagueAvg, d.dp) + unit, `${m.vsAvg > 0 ? '+' : ''}${nf(m.vsAvg,1)}${unit} versus average`, m.vsAvg === 0 ? '' : ((d.better === 'low' ? m.vsAvg < 0 : m.vsAvg > 0) ? 'up' : 'down'))}
      ${ctx('Home', nf(m.home, d.dp) + unit, isSum ? `${Math.round((m.home / (m.home + m.away)) * 100)}% of the total` : 'average at home')}
      ${ctx('Away', nf(m.away, d.dp) + unit, isSum ? `${Math.round((m.away / (m.home + m.away)) * 100)}% of the total` : 'average away')}
      ${ctx('First half', nf(m.firstHalf, d.dp) + unit, isSum ? `${Math.round((m.firstHalf / (m.firstHalf + m.secondHalf)) * 100)}% of the total` : 'first-half average')}
      ${ctx('Second half', nf(m.secondHalf, d.dp) + unit, isSum ? `${Math.round((m.secondHalf / (m.firstHalf + m.secondHalf)) * 100)}% of the total` : 'second-half average')}
      ${ctx('Previous season', nf(m.prevSeason, d.dp) + unit, `${m.value >= m.prevSeason ? '+' : ''}${nf(m.value - m.prevSeason,1)}${unit} year on year`, (d.better === 'low' ? m.value < m.prevSeason : m.value > m.prevSeason) ? 'up' : 'down')}
      ${ctx('League rank', ord(m.rank), `of ${m.of} clubs`)}
    </div>
    <div class="divider"></div>
    <div class="eyebrow" style="margin-bottom:10px">HOW EVERY CLUB COMPARES</div>
    <div class="league-bars">
      ${sorted.map(x => {
        const v = x[key], max = Math.max(...values);
        return `<a class="lb-row ${x.id === t.id ? 'me' : ''}" href="#/stats/team/${x.id}?metric=${key}">
          <span class="lb-name">${crest(x.id, 20)}<b>${esc(x.name)}</b></span>
          <span class="lb-bar"><i style="width:${Math.max(2,(v / max) * 100)}%"></i></span>
          <span class="lb-val">${esc(nf(v, d.dp))}${esc(unit)}</span>
        </a>`;
      }).join('')}
    </div>
  </div>`;
  function ctx(label, value, note, dir){
    return `<div class="ctx"><span class="ctx-k">${esc(label)}</span>
      <span class="ctx-v">${esc(value)}</span>
      <span class="ctx-n ${dir || ''}">${esc(note)}</span></div>`;
  }
};

/* player metric tile with league rank */
V.playerMetricTile = (p, key, o) => {
  o = o || {};
  const d = FI.playerMetricDef(key) || { label:key, dp:0 };
  const v = p.s[key], rk = p.ranks[key];
  const item = {
    type:'stat', tag:'DATA', title:`${p.name} — ${d.label}`,
    text:`${p.name}: ${d.label.toLowerCase()} ${v}${d.unit || ''}${rk ? ` — ${ord(rk.rank)} of ${rk.of} qualified players in the ${FI.league.name}` : ''}.`,
    src:FI.SRC.rank, href:`#/stats/player/${p.id}`, suggestPack:`${p.name} research`
  };
  return `<div class="stat">
    <div class="stat-k">${esc(d.label)}${srcDot(FI.SRC.rank)}</div>
    <div class="stat-v">${esc(nf(v, d.dp))}${d.unit ? `<span class="unit">${esc(d.unit)}</span>` : ''}</div>
    ${rk ? `<div class="rank-line ${rk.rank <= 10 ? 'good' : ''}"><b>${esc(ord(rk.rank))}</b> of ${rk.of} in the league</div>`
         : `<div class="rank-line dim">Below the ${FI.QUALIFY}-minute qualification</div>`}
    ${o.per90 !== false && p.p90[key] !== undefined ? `<div class="stat-meta">${esc(nf(p.p90[key],2))} per 90</div>` : ''}
    <span class="tile-add" data-add="${V.reg(item)}" title="Add to Research">${ic('plus')}</span>
  </div>`;
};

/* ---- tagged card (DATA / FACT / INSIGHT) ---- */
V.tagged = (tag, text, source, actions, title) => `
  <div class="insight">
    <div class="spread">
      <span class="tag tag-${esc(tag)}">${esc(tag)}</span>
      ${title ? `<span class="small dim">${esc(title)}</span>` : ''}
    </div>
    <div class="insight-txt">${esc(text)}</div>
    <div class="insight-foot">
      <span class="src" data-tip="${attr(source)}">${ic('info')}${esc(source)}</span>
      <span class="row" style="gap:6px">${actions || ''}</span>
    </div>
  </div>`;

/* fact card with save + add */
V.fact = (f, ctx) => {
  const item = { type:'fact', tag:f.kind, title:ctx.title, text:f.text, src:f.src, href:ctx.href, suggestPack:ctx.suggestPack };
  return `<div class="insight">
    <span class="tag tag-${esc(f.kind)}" style="align-self:flex-start">${esc(f.kind)}</span>
    <div class="insight-txt">${esc(f.text)}</div>
    <div class="insight-foot">
      <span class="src" data-tip="${attr(f.src)}">${ic('info')}${esc(f.src)}</span>
      <span class="row" style="gap:6px">${V.saveStatBtn(item)}${V.addBtn(item)}</span>
    </div>
  </div>`;
};

/* AI-generated notice */
V.aiNotice = text => (FI.state.settings.aiLabels === false ? '' : `
  <div class="banner">${ic('info')}<div>${esc(text || 'AI-style output · prototype. This is an interpretation of the statistics, generated from the demo dataset. It is not a verified statistic and no AI service is used.')}</div></div>`);

/* ============================================================
   INFORMATION HIERARCHY LADDER
   STATISTIC → CONTEXT → FACT → ANALYSIS → INSIGHT
   ============================================================ */
V.ladder = rungs => `
  <div class="ladder">
    ${rungs.map((r,i) => `
      <div class="rung rung-${esc(r.step.toLowerCase())}">
        <div class="rung-side">
          <span class="rung-step">${esc(r.step)}</span>
          ${i < rungs.length - 1 ? '<span class="rung-line"></span>' : ''}
        </div>
        <div class="rung-body">
          <div class="rung-q">${esc(r.question)}</div>
          <div class="rung-txt">${esc(r.text)}</div>
          ${r.src ? `<span class="src" data-tip="${attr(r.src)}">${ic('info')}${esc(r.src)}</span>` : ''}
        </div>
      </div>`).join('')}
  </div>`;

/* ---- links ---- */
V.playerLink = (p, sub) => `
  <a class="row" href="#/stats/player/${p.id}" style="gap:10px;min-width:0">
    ${avatar(p.name, 30)}
    <span style="min-width:0">
      <b style="font-size:13.5px;font-weight:600;display:block">${esc(p.name)}</b>
      <span class="small dim">${esc(sub || (p.pos + ' · ' + FI.team(p.team).name))}</span>
    </span>
  </a>`;

V.teamLink = (t, sub) => `
  <a class="row" href="#/stats/team/${t.id}" style="gap:10px;min-width:0">
    ${crest(t.id, 30)}
    <span style="min-width:0">
      <b style="font-size:13.5px;font-weight:600;display:block">${esc(t.name)}</b>
      <span class="small dim">${esc(sub || (ord(t.pos) + ' · ' + t.pts + ' pts'))}</span>
    </span>
  </a>`;

/* ---- fixture row ---- */
V.fixture = m => {
  const h = FI.team(m.home), a = FI.team(m.away);
  return `<div class="fixture">
    <a class="fx-team" href="#/stats/team/${h.id}">${crest(h.id, 28)}<b>${esc(h.name)}</b></a>
    <div class="fx-mid">
      <div class="fx-ko">${esc(m.ko)}</div>
      <div class="fx-comp">${esc(m.round)} · ${esc(m.date)}</div>
    </div>
    <a class="fx-team away" href="#/stats/team/${a.id}"><b>${esc(a.name)}</b>${crest(a.id, 28)}</a>
    <span class="fx-cta"><a class="btn btn-sm" href="#/analysis/match/${m.id}">${ic('search')}Research</a></span>
  </div>`;
};

/* ---- comparison bar row ---- */
V.cmpRow = (label, va, vb, o) => {
  o = o || {};
  const max = Math.max(Math.abs(va), Math.abs(vb), 0.0001);
  const lower = o.lowerBetter;
  const aWin = lower ? va < vb : va > vb;
  const bWin = lower ? vb < va : vb > va;
  const d = o.dp === undefined ? (Number.isInteger(va) && Number.isInteger(vb) ? 0 : 2) : o.dp;
  const u = o.unit || '';
  const fmt = v => (d === 0 ? Number(v).toLocaleString('en-GB') : nf(v, d)) + u;
  return `<div class="cmp-row">
    <div class="cmp-val a ${aWin ? 'win' : ''}">${esc(fmt(va))}</div>
    <div class="cmp-bar a"><i style="width:${(Math.abs(va)/max)*100}%;background:var(--accent)"></i></div>
    <div class="cmp-label">${esc(label)}${o.note ? `<span class="src-i" data-tip="${attr(o.note)}">i</span>` : ''}</div>
    <div class="cmp-bar b"><i style="width:${(Math.abs(vb)/max)*100}%;background:var(--data)"></i></div>
    <div class="cmp-val b ${bWin ? 'win' : ''}">${esc(fmt(vb))}</div>
  </div>`;
};

/* ---- rating rows ---- */
V.ratingRows = (rows, colour) => `<div style="display:grid;gap:13px">${rows.map(r => `
  <div class="rate">
    <div class="rate-top"><span>${esc(r.label)}</span><b style="color:${colour || 'var(--accent)'}">${esc(nf(r.value, r.dp === undefined ? 0 : r.dp))}${esc(r.unit || '')}</b></div>
    <div class="bar"><i style="width:${Math.min(100, (r.value / (r.max || 100)) * 100)}%;background:${colour || 'var(--accent)'}"></i></div>
    ${r.note ? `<span class="small dim">${esc(r.note)}</span>` : ''}
  </div>`).join('')}</div>`;

/* ---- TEAM / PLAYER chooser used by Stats, Facts, Tactics and Analysis ---- */
V.chooser = (section, title, blurb) => `
  <h1 class="page-title">${esc(title)}</h1>
  <p class="page-sub">${esc(blurb)}</p>
  <div class="grid g2" style="margin-top:24px;max-width:840px">
    <a class="qa chooser" href="#/${section}/team/a">
      <span class="qa-ic">${ic('shield')}</span>
      <b>TEAM</b>
      <span>Explore a club: season figures, league ranks and how they compare with the rest of the division.</span>
      <span class="chooser-go">Choose a team ${ic('arrow')}</span>
    </a>
    <a class="qa chooser" href="#/${section}/player/a9">
      <span class="qa-ic">${ic('user')}</span>
      <b>PLAYER</b>
      <span>Explore a player: output, league ranks, form and their contribution within their team.</span>
      <span class="chooser-go">Choose a player ${ic('arrow')}</span>
    </a>
  </div>
  ${V.sec('Or jump straight in', `<div class="grid g4">
    ${FI.teams.slice(0,4).map(t => `<a class="card card-hover row" href="#/${section}/team/${t.id}" style="gap:10px">
      ${crest(t.id,32)}<span style="min-width:0"><b style="font-size:13.5px;display:block">${esc(t.name)}</b>
      <span class="small dim">${esc(ord(t.pos))} · ${t.pts} pts</span></span></a>`).join('')}
  </div>
  <div class="grid g4" style="margin-top:12px">
    ${FI.namedPlayers().filter(p => p.s.min >= 900).slice(0,4).map(p => `<a class="card card-hover row" href="#/${section}/player/${p.id}" style="gap:10px">
      ${avatar(p.name,32)}<span style="min-width:0"><b style="font-size:13.5px;display:block">${esc(p.name)}</b>
      <span class="small dim">${esc(p.pos)} · ${esc(FI.team(p.team).name)}</span></span></a>`).join('')}
  </div>`)}`;

/* ---- entity pickers (select controls) ---- */
V.teamSelect = (current, attrName, exclude) => `
  <select data-${attrName || 'team'}="1" aria-label="Select team">
    <option value="" ${current ? '' : 'selected'}>Select a club…</option>
    ${FI.teams.filter(t => t.id !== exclude).map(t => `<option value="${t.id}" ${t.id === current ? 'selected' : ''}>${esc(t.name)} — ${esc(ord(t.pos))}</option>`).join('')}
  </select>`;

V.playerSelect = (current, attrName, teamId, exclude) => {
  const pool = (teamId ? FI.squadOf(teamId) : FI.players).filter(p => p.s.min >= 300 && p.id !== exclude);
  return `<select data-${attrName || 'player'}="1" aria-label="Select player">
    ${current ? '' : '<option value="" selected>Select a player…</option>'}
    ${pool.map(p => `<option value="${p.id}" ${p.id === current ? 'selected' : ''}>${esc(p.name)} — ${esc(p.pos)}${teamId ? '' : ' · ' + esc(FI.team(p.team).short)}</option>`).join('')}
  </select>`;
};
})();

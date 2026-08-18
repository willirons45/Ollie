/* ============================================================
   VIEWS — FACTS, TACTICS, ANALYSIS and MATCH RESEARCH
   ============================================================ */
(function(){
'use strict';
const { esc, attr, ic, nf, src, srcDot, crest, avatar, formRow, V, CH } = FI;
const W = FI.Views;
const ord = FI.ord;

/* ============================ FACTS ============================ */
W.facts = () => ({ html: V.chooser('facts', 'Facts',
  'Quick, quotable facts split into general, current and contextual — the information a commentator or journalist needs at a glance.') });

W.factsTeam = id => {
  const t = FI.team(id);
  if (!t) return { html: V.empty('Team not found', 'Choose a club from the Facts section.', `<a class="btn btn-sm" href="#/facts">Back to Facts</a>`) };
  const f = FI.factsForTeam(id);
  const href = '#/facts/team/' + t.id, pack = t.name + ' research';
  const ctx = { title:t.name, href, suggestPack:pack };
  const group = (title, list, note) => list.length
    ? V.sec(title, `<div class="grid g2">${list.map(x => V.fact(x, ctx)).join('')}</div>`, note,
        `<button class="btn btn-sm btn-ghost" data-addall="${V.reg({ type:'factset', tag:list[0].kind, title:`${t.name} — ${title}`,
          text:list.map(x => x.text).join('\n'), src:'Prototype dataset · mixed', href, suggestPack:pack })}">${ic('folder')}Add all</button>`)
    : '';

  return { html: `
    ${FI.teamHead(t, 'Facts')}

    <div class="row" style="margin:18px 0 0;gap:9px">
      <button class="btn btn-primary btn-lg" id="tp-btn">${ic('spark')}Generate Talking Points</button>
      ${V.addBtn({ type:'team', title:t.name, text:`${t.name}: ${ord(t.pos)} with ${t.pts} points.`, src:FI.SRC.rank, href, suggestPack:pack }, { big:true })}
    </div>
    <div id="tp-panel" hidden style="margin-top:18px"></div>

    ${group('General facts', f.general, 'Background that does not change week to week')}
    ${group('Current facts', f.current, 'This season’s numbers, with league context')}
    ${group('Upcoming match facts', f.upcoming, f.opp ? `Ahead of ${f.opp.name}` : '')}
    ${group('Records', f.records)}
    ${group('Streaks', f.streaks)}
    ${group('Milestones', f.milestones)}
  `,
  mount(){
    bindAddAll();
    const btn = FI.$('#tp-btn'), panel = FI.$('#tp-panel');
    btn.onclick = () => {
      if (!panel.hidden){ panel.hidden = true; btn.innerHTML = ic('spark') + 'Generate Talking Points'; return; }
      const points = buildTalkingPoints(t);
      panel.innerHTML = talkingPointsPanel(`${t.name} — talking points`, points, href, pack);
      panel.hidden = false;
      btn.innerHTML = ic('x') + 'Hide talking points';
      bindTalkingPoints(points, `${t.name} — talking points`);
      panel.scrollIntoView({ behavior:'smooth', block:'nearest' });
    };
  }};
};

W.factsPlayer = id => {
  const p = FI.player(id);
  if (!p) return { html: V.empty('Player not found', 'Choose a player from the Facts section.', `<a class="btn btn-sm" href="#/facts">Back to Facts</a>`) };
  const t = FI.team(p.team), f = FI.factsForPlayer(id);
  const href = '#/facts/player/' + p.id, pack = p.name + ' research';
  const ctx = { title:p.name, href, suggestPack:pack };
  const group = (title, list, note) => list.length
    ? V.sec(title, `<div class="grid g2">${list.map(x => V.fact(x, ctx)).join('')}</div>`, note,
        `<button class="btn btn-sm btn-ghost" data-addall="${V.reg({ type:'factset', tag:list[0].kind, title:`${p.name} — ${title}`,
          text:list.map(x => x.text).join('\n'), src:'Prototype dataset · mixed', href, suggestPack:pack })}">${ic('folder')}Add all</button>`)
    : '';

  return { html: `
    ${FI.playerHead(p, t, 'Facts')}

    ${f.opp && f.h ? V.sec(`${p.name} vs ${f.opp.name}`, `<div class="card">
      <div class="spread" style="margin-bottom:14px;flex-wrap:wrap;gap:12px">
        <div class="row" style="gap:10px">${avatar(p.name,34)}<b>${esc(p.name)}</b>
          <span class="dim small">against</span>${crest(f.opp.id,34)}<b>${esc(f.opp.name)}</b></div>
        <a class="btn btn-sm btn-ghost" href="#/analysis/match/${f.nextMatch.id}">${ic('swords')}Match research</a>
      </div>
      <div class="grid g-auto">
        ${V.stat('Appearances', f.h.apps, { src:FI.SRC.h2h })}
        ${V.stat('Goals', f.h.g, { src:FI.SRC.h2h, meta: f.h.minsPerGoal ? `a goal every ${f.h.minsPerGoal} minutes` : 'yet to score' })}
        ${V.stat('Assists', f.h.a, { src:FI.SRC.h2h })}
        ${V.stat('Won', f.h.w, { src:FI.SRC.h2h, meta:`${f.h.d} drawn, ${f.h.l} lost` })}
        ${V.stat('Last goal', f.h.lastGoal === 'never' ? '—' : f.h.lastGoal, { src:FI.SRC.h2h })}
        ${V.stat('Last appearance', f.h.lastApp, { src:FI.SRC.h2h })}
      </div>
      <div class="insight-foot" style="margin-top:14px">
        <span class="src" data-tip="${attr(FI.SRC.h2h)}">${ic('info')}${esc(FI.SRC.h2h)}</span>
        ${V.addBtn({ type:'fact', tag:'CONTEXT', title:`${p.name} vs ${f.opp.name}`,
          text:`${p.name} has ${f.h.g} goals and ${f.h.a} assists in ${f.h.apps} appearances against ${f.opp.name} (${f.h.w}W ${f.h.d}D ${f.h.l}L).`,
          src:FI.SRC.h2h, href, suggestPack:pack })}
      </div>
    </div>`, 'Historical record against the next opponent') : ''}

    ${group('General facts', f.general, 'Permanent and background information')}
    ${group('Current facts', f.current, 'This season, with league ranking')}
    ${group('Contextual facts', f.contextual, f.opp ? `Relevant to the fixture against ${f.opp.name}` : '')}
    ${group('Records', f.records)}
    ${group('Milestones', f.milestones)}
  `,
  mount(){ bindAddAll(); }};
};

function bindAddAll(){
  FI.$$('[data-addall]').forEach(b => b.onclick = () => FI.addToResearch(V.get(b.dataset.addall)));
}

/* ---- talking points, generated from the fact engine ---- */
function buildTalkingPoints(t){
  const f = FI.factsForTeam(t.id), tac = FI.tacticsOf(t.id);
  const pts = [];
  const push = (tag, title, text) => pts.push({ tag, title, text });
  push('DATA', 'Where they stand', f.current[0].text);
  push('DATA', 'Scoring record', f.current[1].text);
  push('DATA', 'Chance creation', f.current[3].text);
  push('FACT', 'A streak to mention', (f.streaks[0] || f.records[0]).text);
  push('FACT', 'Set-piece share', f.records[1].text);
  push('DATA', 'Form', f.current[5].text);
  push('INSIGHT', 'Their biggest strength', `${t.strengths[0].label} scores ${t.strengths[0].score}/10 in the prototype model, built on ${t.strengths[0].drivers.map(d => `${d.def.label.toLowerCase()} ${ord(d.rank)} of ${d.of}`).join(' and ')}.`);
  push('INSIGHT', 'Where they can be hurt', t.weaknesses[0].score < 6
    ? `${t.weaknesses[0].label} is their weakest category at ${t.weaknesses[0].score}/10, below the divisional average.`
    : `${t.weaknesses[0].label} is their lowest-scoring category at ${t.weaknesses[0].score}/10 — a relative weakness rather than an absolute one.`);
  push('INSIGHT', 'How they play', tac.attackingOverview);
  if (f.upcoming.length) push('FACT', 'Ahead of the next match', f.upcoming[f.upcoming.length - 1].text);
  return pts.slice(0, 10);
}

function talkingPointsPanel(title, points, href, pack){
  return `<div class="card" style="border-color:var(--accent-line);background:linear-gradient(160deg,rgba(31,216,127,.05),var(--card) 55%)">
    <div class="spread" style="margin-bottom:10px;flex-wrap:wrap;gap:10px">
      <div class="row" style="gap:9px">
        <span class="qa-ic" style="width:30px;height:30px">${ic('spark')}</span>
        <div><b style="font-size:15px">${esc(title)}</b>
          <div class="small dim">${points.length} points generated from the dataset · prototype</div></div>
      </div>
      <div class="row" style="gap:6px">
        <button class="btn btn-sm btn-ghost" id="tp-copy">${ic('copy')}Copy all</button>
        ${V.addBtn({ type:'talkingpoints', tag:'INSIGHT', title, text:points.map((x,i) => `${i+1}. ${x.title} — ${x.text}`).join('\n'),
          src:'Prototype dataset · mixed', href, suggestPack:pack }, { label:'Add all to Research' })}
      </div>
    </div>
    ${V.aiNotice('Generated talking points · prototype. Each point is tagged so you can see whether it is a statistic, a fact, or an interpretation. No AI service is used — these are assembled from the demo dataset.')}
    <div style="display:grid;gap:10px;margin-top:14px">
      ${points.map((x,i) => `<div class="rp-item">
        <span class="mono dim" style="width:20px;flex:none;font-size:12px;padding-top:2px">${String(i+1).padStart(2,'0')}</span>
        <div class="rp-item-body">
          <div class="row" style="gap:8px;margin-bottom:5px"><span class="tag tag-${esc(x.tag)}">${esc(x.tag)}</span>
            <b style="font-size:13px;font-weight:620">${esc(x.title)}</b></div>
          <p style="color:var(--muted)">${esc(x.text)}</p>
        </div>
        ${V.addBtn({ type:'talkingpoint', tag:x.tag, title:x.title, text:x.text,
          src: x.tag === 'INSIGHT' ? FI.SRC.model : FI.SRC.season, href, suggestPack:pack })}
      </div>`).join('')}
    </div>
  </div>`;
}
function bindTalkingPoints(points, title){
  const c = FI.$('#tp-copy');
  if (c) c.onclick = () => FI.copy(
    `${title}\nFootball Intelligence prototype · demo data\n\n` +
    points.map((x,i) => `${i+1}. [${x.tag}] ${x.title}\n   ${x.text}`).join('\n\n'), 'Talking points copied');
}

/* ============================ TACTICS ============================ */
W.tactics = () => ({ html: V.chooser('tactics', 'Tactics',
  'Last match, shape in and out of possession, individual roles and what changed between matches.') });

W.tacticsTeam = (id, params) => {
  const t = FI.team(id);
  if (!t) return { html: V.empty('Team not found', 'Choose a club from the Tactics section.', `<a class="btn btn-sm" href="#/tactics">Back to Tactics</a>`) };
  const tac = FI.tacticsOf(id);
  const view = ['attacking','defensive','changes'].indexOf(params.view) > -1 ? params.view : 'attacking';
  const activePos = params.pos || null;
  const lm = tac.lastMatch, opp = FI.team(lm.opp);
  const href = '#/tactics/team/' + t.id, pack = t.name + ' research';
  const deep = !!FI.tactics[id];

  const shape = view === 'defensive' ? (tac.defensive || tac.xi) : view === 'attacking' ? (tac.attacking || tac.xi) : tac.xi;
  const overview = view === 'defensive' ? tac.defensiveOverview : tac.attackingOverview;

  return { html: `
    ${FI.teamHead(t, 'Tactics')}

    ${V.sec('Last match', `<div class="card">
      <div class="lastmatch">
        <div class="lm-teams">
          ${crest(t.id, 44)}<b>${esc(t.name)}</b>
          <span class="lm-score">${esc(lm.score)}</span>
          <b>${esc(opp.name)}</b>${crest(opp.id, 44)}
        </div>
        <div class="lm-meta">
          <span class="meta-pill">${esc(lm.comp)}</span>
          <span class="meta-pill">${esc(lm.round)}</span>
          <span class="meta-pill">${esc(lm.date)}</span>
          <span class="meta-pill">${lm.ha === 'H' ? 'Home' : 'Away'}</span>
          <span class="meta-pill">xG <b>${esc(lm.xg)}</b></span>
          <span class="meta-pill">Result <b class="${lm.result === 'W' ? 'pos' : lm.result === 'L' ? 'neg' : ''}">${lm.result === 'W' ? 'Win' : lm.result === 'L' ? 'Defeat' : 'Draw'}</b></span>
        </div>
      </div>
      <div class="divider"></div>
      <div class="grid g2">
        <div>
          <div class="eyebrow" style="margin-bottom:10px">STARTING XI · ${esc(tac.formation)}</div>
          ${CH.pitchXI(tac.xi, { caption:'Listed formation · attacking left to right' })}
          <p class="small dim" style="margin-top:8px">Positions are shown as generic role codes rather than names. ${srcDot(FI.SRC.events)}</p>
        </div>
        <div>
          <div class="eyebrow" style="margin-bottom:10px">SHAPE SUMMARY</div>
          ${V.ratingRows([
            { label:'Possession', value:t.metrics.poss.value, unit:'%', dp:1, note:`${ord(t.metrics.poss.rank)} of ${t.metrics.poss.of} in the division` },
            { label:'Field tilt', value:t.metrics.fieldTilt.value, unit:'%', note:`${ord(t.metrics.fieldTilt.rank)} of ${t.metrics.fieldTilt.of}` },
            { label:'Defensive line', value:t.metrics.defLine.value, max:55, unit:'m', dp:1, note:`${ord(t.metrics.defLine.rank)} highest in the division` },
            { label:'Press intensity (0–100)', value:Math.round(100 - t.metrics.ppda.value * 5), note:`PPDA ${t.metrics.ppda.value}, ${ord(t.metrics.ppda.rank)} of ${t.metrics.ppda.of} — lower PPDA means a more aggressive press` }
          ])}
          <div class="grid g2" style="margin-top:14px">
            ${V.stat('In possession', tac.inPossession || '—', { src:FI.SRC.events })}
            ${V.stat('Out of possession', tac.outOfPossession || '—', { src:FI.SRC.events })}
          </div>
        </div>
      </div>
    </div>`, null, `<a class="btn btn-sm btn-ghost" href="#/analysis/team/${t.id}">${ic('target')}Full analysis ${ic('arrow')}</a>`)}

    <div class="tabs">
      ${[['attacking','Attacking shape'],['defensive','Defensive shape'],['changes','Tactical changes']].map(([k,l]) =>
        `<a class="tab ${view === k ? 'on' : ''}" href="${href}?view=${k}">${esc(l)}</a>`).join('')}
    </div>

    ${view !== 'changes' ? `
      ${V.sec(view === 'attacking' ? 'Attacking shape' : 'Defensive shape', `<div class="grid g2">
        <div class="card">
          <div class="eyebrow" style="margin-bottom:10px">${view === 'attacking' ? 'IN POSSESSION · ' + esc(tac.inPossession || '') : 'OUT OF POSSESSION · ' + esc(tac.outOfPossession || '')}</div>
          ${CH.pitchXI(shape, { clickable:true, active:activePos,
            caption: view === 'attacking' ? 'Average in-possession positions' : 'Average out-of-possession positions' })}
          <p class="small dim" style="margin-top:8px">${deep ? 'Click a position to open its individual role.' : 'Generic shape — this club is not deeply modelled in the prototype.'} ${srcDot(FI.SRC.events)}</p>
        </div>
        <div class="card" style="display:flex;flex-direction:column;gap:14px">
          <div>
            <div class="eyebrow" style="margin-bottom:8px">${view === 'attacking' ? 'ATTACKING OVERVIEW' : 'DEFENSIVE OVERVIEW'}</div>
            <p style="font-size:14px;line-height:1.65;color:var(--muted)">${esc(overview)}</p>
          </div>
          ${CH.pitchZones(view === 'attacking' ? tac.zones : (tac.zonesDef || tac.zones),
            view === 'attacking' ? 'Share of chances created by zone' : 'Share of chances conceded by zone')}
          <div class="insight-foot">
            <span class="src" data-tip="${attr(FI.SRC.model)}">${ic('info')}${esc(FI.SRC.model)}</span>
            ${V.addBtn({ type:'insight', tag:'INSIGHT', title:`${t.name} — ${view} shape`, text:overview, src:FI.SRC.model, href, suggestPack:pack })}
          </div>
        </div>
      </div>
      ${V.aiNotice('Tactical descriptions are generated summaries of the prototype event data, not verified analysis.')}`)}

      ${V.sec('Player usage', activePos && deep ? playerRole(t, activePos, view, href) : `
        <p class="small dim" style="margin:-4px 0 12px">Select a position from the pitch above, or choose one here, to see how that role is used.</p>
        <div class="chips">
          ${(shape || []).map(sp => `<a class="chip" href="${href}?view=${view}&pos=${encodeURIComponent(sp.code)}">${esc(sp.code)}</a>`).join('')}
        </div>`)}
    ` : `
      ${V.sec('This match vs previous match', tac.changes ? `<div class="grid g2">
        <div class="card">
          <div class="eyebrow" style="margin-bottom:12px">COMPARISON</div>
          <div class="tbl-wrap" style="border:none"><table class="tbl">
            <thead><tr><th></th><th class="num">${esc(tac.prevMatch ? 'vs ' + FI.team(tac.prevMatch.opp).short : 'Previous')}</th><th class="num">${esc('vs ' + opp.short)}</th></tr></thead>
            <tbody>${tac.changes.rows.map(([k,a,b]) => `<tr>
              <td class="muted">${esc(k)}</td><td class="num">${esc(a)}</td>
              <td class="num" style="color:var(--accent);font-weight:650">${esc(b)}</td></tr>`).join('')}</tbody></table></div>
          <p class="small dim" style="margin-top:10px">${tac.changes.xiChanges} change${tac.changes.xiChanges === 1 ? '' : 's'} to the starting XI. ${srcDot(FI.SRC.events)}</p>
        </div>
        <div class="card">
          <div class="eyebrow" style="margin-bottom:12px">WHAT CHANGED?</div>
          <div style="display:grid;gap:11px">
            ${tac.changes.insights.map(x => `<div class="rp-item">
              <div class="rp-item-body">
                <span class="tag tag-${esc(x.tag)}" style="margin-bottom:6px;display:inline-flex">${esc(x.tag)}</span>
                <p style="color:var(--muted)">${esc(x.text)}</p>
              </div>
              ${V.addBtn({ type:'insight', tag:x.tag, title:`${t.name} — tactical change`, text:x.text,
                src: x.tag === 'INSIGHT' ? FI.SRC.model : FI.SRC.events, href, suggestPack:pack })}
            </div>`).join('')}
          </div>
        </div>
      </div>` : V.empty('Not modelled for this club',
        'Match-to-match tactical change detail is only built for the two fully modelled clubs in this prototype.',
        `<a class="btn btn-primary btn-sm" href="#/tactics/team/a?view=changes">Open Team A</a>`))}
    `}
  `,
  mount(){
    FI.$$('.xi-dot.click').forEach(g => g.onclick = () => {
      location.hash = `${href}?view=${view}&pos=${encodeURIComponent(g.dataset.pos)}`;
    });
  }};
};

/* individual role from the shape */
function playerRole(t, code, view, href){
  const tac = FI.tacticsOf(t.id);
  const spot = (tac.attacking || []).concat(tac.defensive || [], tac.xi || []).find(s => s.code === code);
  const base = (tac.xi || []).find(s => s.code === code);
  const att = (tac.attacking || []).find(s => s.code === code);
  const def = (tac.defensive || []).find(s => s.code === code);
  /* pick the squad player who plays that role */
  const p = t.squad.find(x => x.pos === code) || t.squad.find(x => x.pos[0] === code[0]);
  const grid = p ? p.touchMap : null;
  const pack = t.name + ' research';
  const moved = base && att ? Math.round(att.x - base.x) : 0;
  return `<div class="grid g2">
    <div class="card">
      <div class="spread" style="margin-bottom:12px">
        <div><div class="eyebrow">ROLE</div>
          <b style="font-size:18px;font-weight:700">${esc(code)}</b>
          ${p ? `<div class="small dim">${esc(p.name)} · ${esc(p.posLabel)}</div>` : ''}</div>
        ${p ? `<a class="btn btn-sm btn-ghost" href="#/tactics/player/${p.id}">${ic('user')}Player tactics</a>` : ''}
      </div>
      ${grid ? CH.heat(grid, 'Share of touches by zone · attacking left to right') : ''}
    </div>
    <div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div class="grid g2">
        ${V.stat('Starting position', base ? `${base.x}m` : '—', { src:FI.SRC.events, meta:'along the pitch, own goal = 0' })}
        ${V.stat('Average in possession', att ? `${att.x}m` : '—', { src:FI.SRC.events, meta: moved ? `${moved > 0 ? '+' : ''}${moved}m versus the listed position` : '', dir: moved > 0 ? 'up' : moved < 0 ? 'down' : '' })}
      </div>
      ${p ? V.ratingRows([
        { label:'Attacking involvement', value:p.ratings.finishing, note:`${nf(p.p90.shots,2)} shots per 90` },
        { label:'Chance creation', value:p.ratings.creation, note:`${nf(p.p90.cc,2)} chances per 90` },
        { label:'Ball progression', value:p.ratings.progression, note:`${nf(p.p90.progC,2)} progressive carries per 90` },
        { label:'Defensive involvement', value:p.ratings.defending, note:`${nf(p.p90.tackles + p.p90.inter,2)} tackles and interceptions per 90` }
      ]) : ''}
      ${att && att.note ? `<div>${V.tagged('INSIGHT', `In possession: ${att.note.toLowerCase()}.`, FI.SRC.model, '')}</div>` : ''}
      ${def && def.note ? `<div>${V.tagged('INSIGHT', `Out of possession: ${def.note.toLowerCase()}.`, FI.SRC.model, '')}</div>` : ''}
      <div class="insight-foot">
        <span class="src" data-tip="${attr(FI.SRC.events)}">${ic('info')}${esc(FI.SRC.events)}</span>
        ${V.addBtn({ type:'insight', tag:'DATA', title:`${t.name} — ${code} role`,
          text:`${code}${p ? ' (' + p.name + ')' : ''}: listed position ${base ? base.x + 'm' : '—'}, average in possession ${att ? att.x + 'm' : '—'}${moved ? ` (${moved > 0 ? '+' : ''}${moved}m)` : ''}.${att && att.note ? ' ' + att.note + '.' : ''}`,
          src:FI.SRC.events, href, suggestPack:pack })}
      </div>
    </div>
  </div>`;
}

W.tacticsPlayer = id => {
  const p = FI.player(id);
  if (!p) return { html: V.empty('Player not found', 'Choose a player from the Tactics section.', `<a class="btn btn-sm" href="#/tactics">Back to Tactics</a>`) };
  const t = FI.team(p.team), tac = FI.tacticsOf(p.team);
  const base = (tac.xi || []).find(s => s.code === p.pos);
  const att = (tac.attacking || []).find(s => s.code === p.pos);
  const href = '#/tactics/player/' + p.id, pack = p.name + ' research';
  return { html: `
    ${FI.playerHead(p, t, 'Tactics')}
    ${V.sec('Tactical role', `<div class="grid g2">
      <div class="card">
        <div class="eyebrow" style="margin-bottom:10px">TOUCH MAP</div>
        ${CH.heat(p.touchMap, 'Share of touches by zone · attacking left to right')}
        <p class="small dim" style="margin-top:8px">Generated from the position archetype in this prototype. ${srcDot(FI.SRC.events)}</p>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:13px">
        <div class="grid g2">
          ${V.stat('Listed position', p.pos, { src:FI.SRC.events, meta:p.posLabel })}
          ${V.stat('Average position', att ? `${att.x}m` : base ? `${base.x}m` : '—', { src:FI.SRC.events, meta:'along the pitch in possession' })}
        </div>
        ${V.ratingRows([
          { label:'Attacking involvement', value:p.ratings.finishing, note:`${nf(p.p90.shots,2)} shots per 90` },
          { label:'Chance creation', value:p.ratings.creation, note:`${nf(p.p90.cc,2)} chances created per 90` },
          { label:'Ball progression', value:p.ratings.progression, note:`${nf(p.p90.progC,2)} carries, ${nf(p.p90.progP,2)} passes per 90` },
          { label:'Defensive involvement', value:p.ratings.defending, note:`${nf(p.p90.tackles + p.p90.inter,2)} tackles and interceptions per 90` },
          { label:'Pressing', value:p.ratings.pressing, note:`${nf(p.p90.press,1)} pressures per 90` }
        ])}
        <p class="small dim">Ratings are percentiles against players in the same position group. ${srcDot(FI.SRC.model)}</p>
      </div>
    </div>`)}
    ${V.sec('Main areas occupied', `<div class="grid g2">
      ${V.tagged('DATA', `${p.name} takes ${nf(p.p90.shots,2)} shots and creates ${nf(p.p90.cc,2)} chances per 90 minutes from a ${p.posLabel.toLowerCase()} position.`,
        FI.SRC.derived, V.addBtn({ type:'stat', tag:'DATA', title:p.name + ' — role', text:`${p.name} takes ${nf(p.p90.shots,2)} shots and creates ${nf(p.p90.cc,2)} chances per 90 from a ${p.posLabel.toLowerCase()} position.`, src:FI.SRC.derived, href, suggestPack:pack }))}
      ${V.tagged('INSIGHT', att && att.note
        ? `In possession this role ${att.note.toLowerCase()}, which is what shapes ${p.name}’s touch distribution.`
        : `${p.name}’s touch map is concentrated in the areas a ${p.posLabel.toLowerCase()} would be expected to occupy in ${t.name}’s ${tac.formation}.`,
        FI.SRC.model, V.addBtn({ type:'insight', tag:'INSIGHT', title:p.name + ' — role interpretation',
          text: att && att.note ? `In possession this role ${att.note.toLowerCase()}.` : `${p.name} occupies the areas expected of a ${p.posLabel.toLowerCase()} in ${t.name}’s ${tac.formation}.`,
          src:FI.SRC.model, href, suggestPack:pack }))}
    </div>`)}
    ${V.sec('Team shape', `<div class="card">
      ${CH.pitchXI(tac.attacking || tac.xi, { active:p.pos, caption:`${t.name} in possession · ${tac.inPossession || tac.formation}` })}
      <p class="small dim" style="margin-top:8px">${esc(p.name)}’s role is highlighted. ${srcDot(FI.SRC.events)}</p>
    </div>`, null, `<a class="btn btn-sm btn-ghost" href="#/tactics/team/${t.id}">${ic('layers')}Full team tactics ${ic('arrow')}</a>`)}
  ` };
};

/* ============================ ANALYSIS ============================ */
W.analysis = () => ({ html: `
  ${V.chooser('analysis', 'Analysis',
    'Overall ratings broken into categories, strengths and weaknesses tied back to the underlying statistics, and set-piece detail.')}
  ${V.sec('Match research', `<div class="card" style="padding:0;overflow:hidden">
    ${FI.matches.map(V.fixture).join('')}</div>`,
    'Select a match for a full research page')}
`});

W.analysisTeam = (id, params) => {
  const t = FI.team(id);
  if (!t) return { html: V.empty('Team not found', 'Choose a club from the Analysis section.', `<a class="btn btn-sm" href="#/analysis">Back to Analysis</a>`) };
  const tab = ['overview','strengths','setpieces'].indexOf(params.tab) > -1 ? params.tab : 'overview';
  const href = '#/analysis/team/' + t.id, pack = t.name + ' research';
  const sp = t.setPieces;
  let body = '';

  if (tab === 'overview'){
    body = `
      ${V.sec('Overall performance', `<div class="grid g3">
        <div class="card" style="text-align:center;display:flex;flex-direction:column;justify-content:center">
          ${CH.gauge(t.overall, 10, 'Overall rating')}
          <p class="small dim" style="margin-top:4px">${esc(FI.meta.ratingNote)}</p>
        </div>
        <div class="card" style="grid-column:span 2">
          <div class="eyebrow" style="margin-bottom:14px">CATEGORY BREAKDOWN</div>
          ${V.ratingRows(FI.analysisCats.map(c => ({
            label:c.label, value:t.analysis[c.key].score, max:10, dp:1,
            note:t.analysis[c.key].drivers.map(d => `${d.def.label.toLowerCase()} ${ord(d.rank)} of ${d.of}`).join(' · ')
          })))}
        </div>
      </div>`, null,
      V.addBtn({ type:'insight', tag:'INSIGHT', title:`${t.name} — analysis summary`,
        text:`${t.name} overall prototype rating ${t.overall}/10. ` + FI.analysisCats.map(c => `${c.label} ${t.analysis[c.key].score}`).join(', ') + '.',
        src:FI.SRC.model, href, suggestPack:pack }))}

      ${V.sec('Reading the numbers', `<div class="card">${V.ladder([
        { step:'STATISTIC', question:'What happened?', text:`${t.name} scored ${t.gf} goals and conceded ${t.ga} in ${t.played} matches.`, src:FI.SRC.season },
        { step:'CONTEXT', question:'How does it compare?', text:`That is ${ord(t.metrics.gf.rank)} of ${t.metrics.gf.of} for goals and ${ord(t.metrics.ga.rank)} for goals conceded, against league averages of ${t.metrics.gf.leagueAvg} and ${t.metrics.ga.leagueAvg}.`, src:FI.SRC.rank },
        { step:'FACT', question:'Why is it interesting?', text:`${Math.round((t.setPieceGf / t.gf) * 100)}% of their goals came from set pieces — ${ord(t.metrics.setPieceGf.rank)} in the division.`, src:FI.SRC.rank },
        { step:'ANALYSIS', question:'Why might it be happening?', text:`Their strongest category is ${t.strengths[0].label.toLowerCase()} (${t.strengths[0].score}/10) and their weakest is ${t.weaknesses[0].label.toLowerCase()} (${t.weaknesses[0].score}/10).`, src:FI.SRC.model },
        { step:'INSIGHT', question:'What does it mean?', text:`With ${t.metrics.xg.value} xG against ${t.gf} goals, the output is broadly in line with the chances created rather than a finishing outlier.`, src:FI.SRC.model }
      ])}</div>`)}

      ${V.sec('Underlying versus actual', `<div class="grid g2">
        <div class="card">
          <div class="eyebrow" style="margin-bottom:12px">GOALS AND EXPECTED GOALS</div>
          ${CH.bars({ labels:['Scored','xG','Conceded','xGA'], height:44,
            series:[{ name:t.name, colour:'var(--accent)', values:[t.gf, t.xg, t.ga, t.xga] }], format:v => nf(v,1) })}
          <div class="chart-legend"><span class="src" data-tip="${attr(FI.SRC.season)}">${ic('info')}${esc(FI.SRC.season)}</span></div>
        </div>
        <div class="card" style="display:flex;flex-direction:column;gap:12px;justify-content:center">
          ${V.stat('Goals minus xG', (t.gf - t.xg >= 0 ? '+' : '') + nf(t.gf - t.xg,1), { src:FI.SRC.derived, meta: t.gf >= t.xg ? 'Scoring above expectation' : 'Scoring below expectation', dir: t.gf >= t.xg ? 'up' : 'down' })}
          ${V.stat('xGA minus conceded', (t.xga - t.ga >= 0 ? '+' : '') + nf(t.xga - t.ga,1), { src:FI.SRC.derived, meta: t.ga <= t.xga ? 'Conceding fewer than expected' : 'Conceding more than expected', dir: t.ga <= t.xga ? 'up' : 'down' })}
          ${V.stat('Points per match', nf(t.pts / t.played, 2), { src:FI.SRC.derived, meta:`${t.formPoints} from the last 10` })}
        </div>
      </div>`)}
    `;
  }

  if (tab === 'strengths'){
    const scoreColour = (v, kind) => v < 5 ? 'var(--loss)' : v < 6.5 ? 'var(--fact)' : kind === 'good' ? 'var(--accent)' : '#4E6480';
    const card = (c, kind) => `<div class="card sw-card ${kind} ${c.score < 6.5 ? 'low' : ''}">
      <div class="spread" style="margin-bottom:10px">
        <b style="font-size:15px;font-weight:660">${esc(c.label)}</b>
        <span class="sw-score">${esc(nf(c.score,1))}<span>/10</span></span>
      </div>
      <div class="bar" style="margin-bottom:12px"><i style="width:${(c.score / 10) * 100}%;background:${scoreColour(c.score, kind)}"></i></div>
      <div class="eyebrow" style="margin-bottom:8px">THE STATISTICS BEHIND IT</div>
      <div style="display:grid;gap:8px">
        ${c.drivers.map(d => `<a class="driver" href="#/stats/team/${t.id}?metric=${d.def.key}">
          <span class="driver-k">${esc(d.def.label)}</span>
          <span class="driver-v">${esc(nf(d.value, d.def.dp))}${esc(d.def.unit || '')}</span>
          <span class="driver-r ${d.rank <= 3 ? 'good' : d.rank >= d.of - 2 ? 'bad' : ''}">${esc(ord(d.rank))} of ${d.of}</span>
        </a>`).join('')}
      </div>
      <div class="insight-foot" style="margin-top:auto;padding-top:12px">
        <span class="src" data-tip="${attr(FI.SRC.model)}">${ic('info')}${esc(FI.SRC.model)}</span>
        ${V.addBtn({ type:'insight', tag:'INSIGHT', title:`${t.name} — ${c.label}`,
          text:`${c.label}: ${c.score}/10. ${c.drivers.map(d => `${d.def.label} ${d.value}${d.def.unit || ''} (${ord(d.rank)} of ${d.of})`).join('; ')}.`,
          src:FI.SRC.model, href, suggestPack:pack })}
      </div>
    </div>`;
    body = `
      ${V.sec('Strengths', `<div class="grid g3">${t.strengths.map(c => card(c,'good')).join('')}</div>`,
        'The three highest-scoring categories, each linked back to the statistics that produced them')}
      ${V.sec(t.weaknesses[0].score < 6 ? 'Weaknesses' : 'Relative weaknesses', `<div class="grid g3">${t.weaknesses.map(c => card(c,'bad')).join('')}</div>`,
        t.weaknesses[0].score < 6
          ? 'The three lowest-scoring categories'
          : `${t.name}’s lowest categories still sit above the divisional average — these are relative, not absolute, weaknesses`)}
      ${V.sec('Interpretation', `${V.aiNotice()}
        <div style="margin-top:14px">${V.tagged('INSIGHT',
          `${t.name} are strongest in ${t.strengths[0].label.toLowerCase()} (${t.strengths[0].score}/10) and weakest in ${t.weaknesses[0].label.toLowerCase()} (${t.weaknesses[0].score}/10). The ${nf(t.strengths[0].score - t.weaknesses[0].score,1)}-point gap between them is the clearest structural feature of their season.`,
          FI.SRC.model,
          V.addBtn({ type:'insight', tag:'INSIGHT', title:`${t.name} — strengths and weaknesses`,
            text:`Strongest: ${t.strengths.map(c => `${c.label} ${c.score}`).join(', ')}. Weakest: ${t.weaknesses.map(c => `${c.label} ${c.score}`).join(', ')}.`,
            src:FI.SRC.model, href, suggestPack:pack }))}</div>`)}
    `;
  }

  if (tab === 'setpieces'){
    body = `
      ${V.sec('Attacking set pieces', `<div class="grid g2">
        <div class="card">
          <div class="grid g2">
            ${V.stat('Goals', sp.attacking.goals, { src:FI.SRC.rank, meta:`${ord(t.metrics.setPieceGf.rank)} of ${t.metrics.setPieceGf.of} in the division` })}
            ${V.stat('Share of all goals', sp.attacking.share, { unit:'%', src:FI.SRC.derived, meta:`${sp.attacking.goals} of ${t.gf}` })}
            ${V.stat('Corners', sp.attacking.corners, { src:FI.SRC.events })}
            ${V.stat('Free kicks', sp.attacking.freeKicks, { src:FI.SRC.events })}
            ${V.stat('Shots', sp.attacking.shots, { src:FI.SRC.events })}
            ${V.stat('xG', nf(sp.attacking.xg,1), { src:FI.SRC.derived })}
          </div>
          <div style="margin-top:14px">${V.ratingRows([{ label:'First-contact rate', value:sp.attacking.firstContact, unit:'%', note:'Share of deliveries where they win the first header or touch' }])}</div>
        </div>
        <div class="card" style="display:flex;flex-direction:column;gap:13px">
          <div><div class="eyebrow" style="margin-bottom:6px">MOST COMMON ROUTINE</div>
            <p style="font-size:14px;line-height:1.6">${esc(sp.attacking.routine)}</p></div>
          <div><div class="eyebrow" style="margin-bottom:6px">PRIMARY DELIVERY AREA</div>
            <p style="font-size:14px;line-height:1.6;color:var(--accent)">${esc(sp.attacking.zone)}</p></div>
          <div><div class="eyebrow" style="margin-bottom:8px">KEY PLAYERS</div>
            <div class="row" style="gap:8px">
              ${t.squad.filter(p => ['CB','ST','AM','CM'].indexOf(p.pos) > -1).slice(0,3).map(p =>
                `<a class="chip" href="#/stats/player/${p.id}">${esc(p.name)} · ${esc(p.pos)}</a>`).join('')}
            </div></div>
          <div class="insight-foot" style="margin-top:auto">
            <span class="src" data-tip="${attr(FI.SRC.events)}">${ic('info')}${esc(FI.SRC.events)}</span>
            ${V.addBtn({ type:'stat', tag:'DATA', title:`${t.name} — attacking set pieces`,
              text:`${t.name} have scored ${sp.attacking.goals} set-piece goals (${sp.attacking.share}% of their total, ${ord(t.metrics.setPieceGf.rank)} of ${t.metrics.setPieceGf.of}) from ${sp.attacking.corners} corners and ${sp.attacking.freeKicks} free kicks, with a ${sp.attacking.firstContact}% first-contact rate.`,
              src:FI.SRC.events, href, suggestPack:pack })}
          </div>
        </div>
      </div>`)}

      ${V.sec('Defending set pieces', `<div class="grid g2">
        <div class="card">
          <div class="grid g2">
            ${V.stat('Goals conceded', sp.defending.goals, { src:FI.SRC.rank, meta:`${ord(t.metrics.setPieceGa.rank)} of ${t.metrics.setPieceGa.of} in the division` })}
            ${V.stat('Share of goals conceded', sp.defending.share, { unit:'%', src:FI.SRC.derived, meta:`${sp.defending.goals} of ${t.ga}` })}
            ${V.stat('Corners faced', sp.defending.cornersFaced, { src:FI.SRC.events })}
            ${V.stat('Shots conceded', sp.defending.shots, { src:FI.SRC.events })}
            ${V.stat('xGA', nf(sp.defending.xga,1), { src:FI.SRC.derived })}
            ${V.stat('First contact won', sp.defending.firstContact, { unit:'%', src:FI.SRC.events })}
          </div>
        </div>
        <div class="card" style="display:flex;flex-direction:column;gap:13px">
          <div><div class="eyebrow" style="margin-bottom:6px">MOST COMMON WEAKNESS</div>
            <p style="font-size:14px;line-height:1.6">${esc(sp.defending.weakness)}</p></div>
          <div>${V.ratingRows([
            { label:'Defensive success rate', value:Math.max(0, 100 - Math.round((sp.defending.goals / Math.max(1, sp.defending.cornersFaced)) * 100 * 8)), unit:'%', note:`${sp.defending.goals} goals from ${sp.defending.cornersFaced} corners faced` },
            { label:'First contact won', value:sp.defending.firstContact, unit:'%', note:'Share of deliveries cleared at the first attempt' }
          ])}</div>
          <div class="insight-foot" style="margin-top:auto">
            <span class="src" data-tip="${attr(FI.SRC.events)}">${ic('info')}${esc(FI.SRC.events)}</span>
            ${V.addBtn({ type:'stat', tag:'DATA', title:`${t.name} — defending set pieces`,
              text:`${t.name} have conceded ${sp.defending.goals} set-piece goals (${ord(t.metrics.setPieceGa.rank)} of ${t.metrics.setPieceGa.of}) with a ${sp.defending.firstContact}% first-contact rate. Recurring weakness: ${sp.defending.weakness.toLowerCase()}.`,
              src:FI.SRC.events, href, suggestPack:pack })}
          </div>
        </div>
      </div>`)}

      ${V.sec('Set-piece balance across the division', `<div class="card">
        ${CH.bars({ labels:FI.teams.map(x => x.short), height:44,
          series:[{ name:'Scored', colour:'var(--accent)', values:FI.teams.map(x => x.setPieceGf) },
                  { name:'Conceded', colour:'var(--loss)', values:FI.teams.map(x => x.setPieceGa) }], format:v => nf(v,0) })}
        <div class="chart-legend"><span><i style="background:var(--accent)"></i>Set-piece goals scored</span>
          <span><i style="background:var(--loss)"></i>Set-piece goals conceded</span>
          <span class="src" data-tip="${attr(FI.SRC.rank)}">${ic('info')}${esc(FI.SRC.rank)}</span></div>
      </div>`)}
    `;
  }

  return { html: `
    ${FI.teamHead(t, 'Analysis')}
    <div class="tabs">
      ${[['overview','Overall performance'],['strengths','Strengths and weaknesses'],['setpieces','Set pieces']].map(([k,l]) =>
        `<a class="tab ${tab === k ? 'on' : ''}" href="${href}?tab=${k}">${esc(l)}</a>`).join('')}
    </div>
    ${body}
  ` };
};

W.analysisPlayer = id => {
  const p = FI.player(id);
  if (!p) return { html: V.empty('Player not found', 'Choose a player from the Analysis section.', `<a class="btn btn-sm" href="#/analysis">Back to Analysis</a>`) };
  const t = FI.team(p.team);
  const href = '#/analysis/player/' + p.id, pack = p.name + ' research';
  const cats = FI.ratingCats.filter(c => p.pos !== 'GK' || ['passing','defending','decision'].indexOf(c.key) > -1);
  const sorted = FI.ratingCats.slice().sort((a,b) => p.ratings[b.key] - p.ratings[a.key]);
  const strong = sorted.slice(0,3), weak = sorted.slice(-3).reverse();

  return { html: `
    ${FI.playerHead(p, t, 'Analysis')}

    ${V.sec('Performance rating', `<div class="grid g3">
      <div class="card" style="text-align:center;display:flex;flex-direction:column;justify-content:center">
        ${CH.gauge(p.rating, 10, 'Prototype rating')}
        <div class="small dim">${p.ratingRank ? `${ord(p.ratingRank.rank)} of ${p.ratingRank.of} qualified players` : `Below the ${FI.QUALIFY}-minute qualification`}</div>
        ${p.groupRank ? `<div class="small dim">${ord(p.groupRank.rank)} of ${p.groupRank.of} ${esc(p.groupRank.group.toLowerCase())}s</div>` : ''}
      </div>
      <div class="card" style="grid-column:span 2">
        <div class="eyebrow" style="margin-bottom:14px">HOW THE RATING IS BUILT</div>
        <p class="small dim" style="margin-bottom:12px;line-height:1.55">This prototype uses an explicit formula rather than a hidden model, so every point can be traced. Base ${FI.ratingFormula.base.toFixed(2)}, then:</p>
        <div class="formula">
          ${p.ratingParts.map(part => `<div class="frow">
            <span class="frow-k">${esc(part.label)}</span>
            <span class="frow-v">${esc(nf(part.value,2))}</span>
            <span class="frow-w">× ${esc(part.weight)}</span>
            <span class="frow-p ${part.points >= 0 ? 'pos' : 'neg'}">${part.points >= 0 ? '+' : ''}${esc(nf(part.points,2))}</span>
          </div>`).join('')}
          <div class="frow total">
            <span class="frow-k"><b>Prototype rating</b></span><span class="frow-v"></span><span class="frow-w"></span>
            <span class="frow-p"><b>${esc(nf(p.rating,1))}</b></span>
          </div>
        </div>
        <p class="small dim" style="margin-top:12px">${esc(FI.meta.ratingNote)} ${srcDot(FI.SRC.model)}</p>
      </div>
    </div>`, null,
      V.addBtn({ type:'insight', tag:'INSIGHT', title:`${p.name} — performance rating`,
        text:`${p.name} prototype rating ${p.rating}${p.ratingRank ? `, ${ord(p.ratingRank.rank)} of ${p.ratingRank.of} qualified players` : ''}. Built from ${p.ratingParts.map(x => `${x.label} ${x.value}`).join(', ')}.`,
        src:FI.SRC.model, href, suggestPack:pack }))}

    ${V.sec('Category breakdown', `<div class="grid g2">
      <div class="card">
        ${V.ratingRows(FI.ratingCats.map(c => ({ label:c.label, value:p.ratings[c.key], max:100,
          note:'Percentile against ' + p.group.toLowerCase() + 's in the division' })))}
      </div>
      <div class="card" style="display:flex;flex-direction:column;justify-content:center">
        ${CH.radar({ axes:FI.ratingCats.map(c => shortLabel(c.label)), size:300,
          series:[{ name:p.name, colour:'var(--accent)', values:FI.ratingCats.map(c => p.ratings[c.key]) }] })}
        <div class="chart-legend" style="justify-content:center"><span><i style="background:var(--accent)"></i>${esc(p.name)}</span></div>
      </div>
    </div>`, 'Percentiles are measured against players in the same position group')}

    ${V.sec('Strengths and weaknesses', `<div class="grid g2">
      <div class="card">
        <div class="eyebrow" style="margin-bottom:12px;color:var(--accent)">STRONGEST AREAS</div>
        <div style="display:grid;gap:9px">${strong.map(c => `<div class="driver">
          <span class="driver-k">${esc(c.label)}</span><span class="driver-v">${p.ratings[c.key]}</span>
          <span class="driver-r ${band(p.ratings[c.key]).cls}">${esc(band(p.ratings[c.key]).label)}</span></div>`).join('')}</div>
      </div>
      <div class="card">
        <div class="eyebrow" style="margin-bottom:12px;color:var(--loss)">WEAKEST AREAS</div>
        <div style="display:grid;gap:9px">${weak.map(c => `<div class="driver">
          <span class="driver-k">${esc(c.label)}</span><span class="driver-v">${p.ratings[c.key]}</span>
          <span class="driver-r ${band(p.ratings[c.key]).cls}">${esc(band(p.ratings[c.key]).label)}</span></div>`).join('')}</div>
      </div>
    </div>`)}

    ${V.sec('Recent form and trend', `<div class="card">
      ${CH.line({ labels:p.form.map(f => FI.team(f.opp).short), height:44,
        series:[{ name:'Match rating', colour:'var(--accent)', area:true, values:p.form.map(f => f.rating) }],
        format:v => nf(v,1), yZero:false })}
      <div class="chart-legend">
        <span><i style="background:var(--accent)"></i>Match rating, last 8</span>
        <span class="dim">Average ${nf(p.formAvg,1)} versus a season rating of ${nf(p.rating,1)}</span>
      </div>
      <div style="margin-top:14px">${V.tagged(p.formAvg >= p.rating ? 'INSIGHT' : 'INSIGHT',
        p.formAvg >= p.rating
          ? `${p.name}’s eight-match average of ${nf(p.formAvg,1)} is above his season rating of ${nf(p.rating,1)}, so recent form is running ahead of the season as a whole.`
          : `${p.name}’s eight-match average of ${nf(p.formAvg,1)} sits below his season rating of ${nf(p.rating,1)}, so recent form is a dip rather than the norm.`,
        FI.SRC.model,
        V.addBtn({ type:'insight', tag:'INSIGHT', title:`${p.name} — form trend`,
          text:`Eight-match average ${nf(p.formAvg,1)} against a season rating of ${nf(p.rating,1)}.`,
          src:FI.SRC.model, href, suggestPack:pack }))}</div>
    </div>`)}

    ${V.sec('Tactical role', `<div class="grid g2">
      <div class="card">${CH.heat(p.touchMap, 'Share of touches by zone · attacking left to right')}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:12px;justify-content:center">
        ${V.stat('Position', p.posLabel, { src:FI.SRC.events, meta:`${t.name} · ${FI.tacticsOf(t.id).formation}` })}
        ${V.stat('Minutes', nf(p.s.min), { src:FI.SRC.season, meta:`${p.s.starts} starts in ${p.s.apps} appearances` })}
        <a class="btn btn-sm" href="#/tactics/player/${p.id}">${ic('layers')}Full tactical role</a>
      </div>
    </div>`)}
  ` };
};
function shortLabel(l){
  return ({ 'Chance creation':'Creation', 'Ball progression':'Progression', 'Defensive contribution':'Defending',
            'Decision making':'Decisions' })[l] || l;
}
/* percentile → plain-English band, so a 40 is never described as "top half" */
function band(v){
  if (v >= 75) return { label:'top quartile', cls:'good' };
  if (v >= 50) return { label:'top half',     cls:'good' };
  if (v >= 25) return { label:'bottom half',  cls:'' };
  return { label:'bottom quartile', cls:'bad' };
}

/* ============================ MATCH RESEARCH ============================ */
W.matchResearch = (id, params) => {
  const m = FI.match(id);
  if (!m) return { html: V.empty('Match not found', 'Choose a fixture from the Analysis section.', `<a class="btn btn-sm" href="#/analysis">Back to Analysis</a>`) };
  const h = FI.team(m.home), a = FI.team(m.away);
  const title = `${h.name} vs ${a.name}`;
  const href = '#/analysis/match/' + m.id, pack = `${title} — match research`;
  const h2h = FI.h2h[m.id];
  const facts = buildMatchFacts(m, h, a, h2h);
  const battles = buildBattles(h, a);

  return { html: `
    <div class="phead" style="align-items:center">
      <div style="flex:1;display:flex;align-items:center;justify-content:center;gap:20px;flex-wrap:wrap;position:relative">
        <a href="#/stats/team/${h.id}" style="display:flex;flex-direction:column;align-items:center;gap:9px;min-width:110px">
          ${crest(h.id,60)}<b style="font-size:16px">${esc(h.name)}</b>
          <span class="small dim">${esc(ord(h.pos))} · ${h.pts} pts</span></a>
        <div style="text-align:center">
          <div class="dim" style="font-size:13px;letter-spacing:.16em;font-weight:600">VS</div>
          <div style="font-size:24px;font-weight:740;margin-top:5px;font-family:var(--mono)">${esc(m.ko)}</div>
          <div class="small dim" style="margin-top:3px">${esc(m.date)}</div>
        </div>
        <a href="#/stats/team/${a.id}" style="display:flex;flex-direction:column;align-items:center;gap:9px;min-width:110px">
          ${crest(a.id,60)}<b style="font-size:16px">${esc(a.name)}</b>
          <span class="small dim">${esc(ord(a.pos))} · ${a.pts} pts</span></a>
      </div>
    </div>
    <div class="row" style="margin-top:12px;gap:8px">
      <span class="meta-pill">Competition <b>${esc(m.comp)}</b></span>
      <span class="meta-pill">Round <b>${esc(m.round)}</b></span>
      <span class="meta-pill">Venue <b>${esc(m.venue)}</b></span>
      <span class="meta-pill">Official <b>${esc(m.ref)}</b></span>
    </div>

    <div class="row" style="margin-top:16px;gap:9px">
      <button class="btn btn-primary btn-lg" id="tp-btn">${ic('spark')}Generate Talking Points</button>
      ${V.saveBtn('matches', m.id, title)}
      ${V.addBtn({ type:'match', title, text:`${title} — ${m.comp}, ${m.venue}, ${m.date} ${m.ko}.`, src:FI.SRC.season, href, suggestPack:pack }, { big:true })}
      <button class="btn btn-ghost" id="mk-pack">${ic('folder')}Start a research pack</button>
    </div>
    <div id="tp-panel" hidden style="margin-top:18px"></div>

    ${V.sec('Match overview', `<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th style="text-align:right">${esc(h.name)}</th><th style="text-align:center">Metric</th><th>${esc(a.name)}</th></tr></thead>
      <tbody>
        ${ovRow('League position', ord(h.pos), ord(a.pos))}
        ${ovRow('Points', h.pts, a.pts)}
        ${ovRow('Form (last 5)', formRow(h.form,5), formRow(a.form,5), true)}
        ${ovRow('Goals scored', h.gf, a.gf)}
        ${ovRow('Goals conceded', h.ga, a.ga)}
        ${ovRow('xG', nf(h.xg,1), nf(a.xg,1))}
        ${ovRow('xGA', nf(h.xga,1), nf(a.xga,1))}
        ${ovRow('Possession', nf(h.poss,1) + '%', nf(a.poss,1) + '%')}
        ${ovRow('Shots', h.shots, a.shots)}
        ${ovRow('Chances created', h.chances, a.chances)}
        ${ovRow('Big chances', h.bigCh, a.bigCh)}
        ${ovRow('Clean sheets', h.cs, a.cs)}
      </tbody></table></div>
      <p class="small dim" style="margin-top:9px">${esc(FI.meta.season)} league figures. ${srcDot(FI.SRC.rank)}</p>`)}

    ${h2h ? V.sec('Previous meetings', `<div class="grid g2">
      <div class="card">
        <div class="eyebrow" style="margin-bottom:14px">LAST ${h2h.list.length} MEETINGS</div>
        <div style="display:grid;gap:9px">
          ${h2h.list.map(x => `<div class="row" style="gap:10px;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line-soft)">
            <span style="min-width:0"><b style="font-size:13px;font-weight:560">${esc(x.home)} ${esc(x.score)} ${esc(x.away)}</b>
              <span class="small dim" style="display:block">${esc(x.comp)} · ${esc(x.venue)}</span></span>
            <span class="small dim">${esc(x.date)}</span></div>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="eyebrow" style="margin-bottom:14px">RECORD</div>
        <div class="grid g3" style="gap:10px">
          ${V.stat(h.short + ' wins', h2h.homeWins, { src:FI.SRC.h2h })}
          ${V.stat('Draws', h2h.draws, { src:FI.SRC.h2h })}
          ${V.stat(a.short + ' wins', h2h.awayWins, { src:FI.SRC.h2h })}
        </div>
        <div class="grid g2" style="gap:10px;margin-top:10px">
          ${V.stat('Goals', h2h.goalsHome + h2h.goalsAway, { src:FI.SRC.h2h, meta:`${h2h.goalsHome} — ${h2h.goalsAway}` })}
          ${V.stat('Average goals', nf((h2h.goalsHome + h2h.goalsAway) / h2h.played, 1), { src:FI.SRC.h2h, meta:'per meeting' })}
        </div>
        <div style="margin-top:12px">${V.addBtn({ type:'stat', tag:'FACT', title:'Head-to-head',
          text:`Last ${h2h.played} meetings: ${h2h.homeWins} ${h.short} wins, ${h2h.draws} draw, ${h2h.awayWins} ${a.short} wins, ${h2h.goalsHome + h2h.goalsAway} goals.`,
          src:FI.SRC.h2h, href, suggestPack:pack })}</div>
      </div>
    </div>`) : ''}

    ${V.sec('Key player battles', `<div class="grid g2">
      ${battles.map(b => `<div class="card">
        <div class="row" style="gap:10px;margin-bottom:12px;flex-wrap:wrap">
          ${avatar(b.a.name,32)}<b style="font-size:13.5px">${esc(b.a.name)}</b>
          <span class="dim small">vs</span>
          ${avatar(b.b.name,32)}<b style="font-size:13.5px">${esc(b.b.name)}</b>
        </div>
        <div class="small dim" style="margin-bottom:10px">${esc(b.label)}</div>
        ${b.rows.map(([label, va, vb, dp]) => V.cmpRow(label, va, vb, { dp })).join('')}
        <div class="insight-foot" style="margin-top:10px">
          <span class="src" data-tip="${attr(FI.SRC.season)}">${ic('info')}${esc(FI.SRC.season)}</span>
          <span class="row" style="gap:6px">
            <a class="btn btn-sm btn-ghost" href="#/compare?type=player&a=${b.a.id}&b=${b.b.id}">${ic('compare')}Compare</a>
            ${V.addBtn({ type:'battle', tag:'DATA', title:`${b.a.name} vs ${b.b.name}`,
              text:`${b.label}. ` + b.rows.map(([l,x,y]) => `${l}: ${nf(x,2)} vs ${nf(y,2)}`).join('; ') + '.',
              src:FI.SRC.season, href, suggestPack:pack })}
          </span>
        </div>
      </div>`).join('')}
    </div>`)}

    ${V.sec('Tactical battle', `<div class="card">
      <div class="row" style="justify-content:space-between;margin-bottom:14px">
        <span class="row" style="gap:9px">${crest(h.id,28)}<b>${esc(h.name)}</b>
          <i style="width:10px;height:10px;border-radius:3px;background:var(--accent);display:inline-block"></i></span>
        <span class="row" style="gap:9px"><i style="width:10px;height:10px;border-radius:3px;background:var(--data);display:inline-block"></i>
          <b>${esc(a.name)}</b>${crest(a.id,28)}</span>
      </div>
      <div class="cmp-row" style="border-bottom:1px solid var(--line)">
        <div class="cmp-val a">${esc(FI.tacticsOf(h.id).formation)}</div><div></div>
        <div class="cmp-label">Formation</div><div></div>
        <div class="cmp-val b">${esc(FI.tacticsOf(a.id).formation)}</div>
      </div>
      ${V.cmpRow('Possession', h.poss, a.poss, { unit:'%', dp:1 })}
      ${V.cmpRow('Chances created', h.chances, a.chances, { dp:0 })}
      ${V.cmpRow('Big chances', h.bigCh, a.bigCh, { dp:0 })}
      ${V.cmpRow('Pressing (PPDA)', h.ppda, a.ppda, { dp:1, lowerBetter:true, note:'Lower is a more aggressive press' })}
      ${V.cmpRow('Defensive line', h.defLine, a.defLine, { unit:'m', dp:1 })}
      ${V.cmpRow('Set-piece goals', h.setPieceGf, a.setPieceGf, { dp:0 })}
      ${V.cmpRow('Field tilt', h.fieldTilt, a.fieldTilt, { unit:'%', dp:0 })}
    </div>
    <div class="grid g2" style="margin-top:14px">
      <div class="card"><div class="eyebrow" style="margin-bottom:10px">${esc(h.short)} IN POSSESSION</div>
        ${CH.pitchXI(FI.tacticsOf(h.id).attacking || FI.tacticsOf(h.id).xi, { caption:FI.tacticsOf(h.id).inPossession || '' })}</div>
      <div class="card"><div class="eyebrow" style="margin-bottom:10px">${esc(a.short)} IN POSSESSION</div>
        ${CH.pitchXI(FI.tacticsOf(a.id).attacking || FI.tacticsOf(a.id).xi, { colour:'var(--data)', caption:FI.tacticsOf(a.id).inPossession || '' })}</div>
    </div>`)}

    ${V.sec('Match facts', `<div class="grid g2">
      ${facts.map(f => V.fact(f, { title, href, suggestPack:pack })).join('')}
    </div>`, `${facts.length} facts generated from the dataset`,
      `<button class="btn btn-sm btn-ghost" data-addall="${V.reg({ type:'factset', tag:'FACT', title:title + ' — match facts',
        text:facts.map(f => f.text).join('\n'), src:'Prototype dataset · mixed', href, suggestPack:pack })}">${ic('folder')}Add all</button>`)}
  `,
  mount(){
    bindAddAll();
    const btn = FI.$('#tp-btn'), panel = FI.$('#tp-panel');
    btn.onclick = () => {
      if (!panel.hidden){ panel.hidden = true; btn.innerHTML = ic('spark') + 'Generate Talking Points'; return; }
      const points = buildMatchPoints(m, h, a, h2h, battles);
      panel.innerHTML = talkingPointsPanel(`${title} — talking points`, points, href, pack);
      panel.hidden = false;
      btn.innerHTML = ic('x') + 'Hide talking points';
      bindTalkingPoints(points, `${title} — talking points`);
      panel.scrollIntoView({ behavior:'smooth', block:'nearest' });
    };
    FI.$('#mk-pack').onclick = () => {
      const p = FI.createPack(pack);
      FI.addToPack(p.id, { type:'match', title, text:`${title} — ${m.comp}, ${m.venue}, ${m.date} ${m.ko}.`, src:FI.SRC.season, href });
      location.hash = '#/research/' + p.id;
    };
  }};
};

function ovRow(label, av, bv, raw){
  const f = v => raw ? v : esc(v);
  return `<tr>
    <td style="text-align:right;font-family:var(--mono);font-weight:600">${f(av)}</td>
    <td style="text-align:center;color:var(--muted);font-size:12px">${esc(label)}</td>
    <td style="font-family:var(--mono);font-weight:600">${f(bv)}</td></tr>`;
}

function buildBattles(h, a){
  const pick = (t, positions) => t.squad.filter(p => positions.indexOf(p.pos) > -1)
    .sort((x,y) => y.s.min - x.s.min)[0];
  const pairs = [
    [pick(h,['ST']), pick(a,['CB']), 'Striker against centre-back'],
    [pick(h,['RW','LW']), pick(a,['LB','RB']), 'Wide forward against full-back'],
    [pick(h,['AM','CM']), pick(a,['DM','CM']), 'Midfield battle'],
    [pick(h,['CB']), pick(a,['ST']), 'Centre-back against striker']
  ];
  return pairs.filter(([x,y]) => x && y).map(([x,y,label]) => ({
    a:x, b:y, label,
    rows:[
      ['Goals per 90', x.p90.g, y.p90.g, 2],
      ['Chances created per 90', x.p90.cc, y.p90.cc, 2],
      ['Duels won per 90', x.p90.duels, y.p90.duels, 2],
      ['Prototype rating', x.rating, y.rating, 1]
    ]
  }));
}

function buildMatchFacts(m, h, a, h2h){
  const F = (kind, text, src) => ({ kind, text, src });
  const out = [
    F('DATA', `${h.name} are ${ord(h.pos)} with ${h.pts} points; ${a.name} are ${ord(a.pos)} with ${a.pts}.`, FI.SRC.rank),
    F('DATA', `${h.name} have scored ${h.gf} goals (${ord(h.metrics.gf.rank)}) and conceded ${h.ga} (${ord(h.metrics.ga.rank)}). ${a.name} have scored ${a.gf} (${ord(a.metrics.gf.rank)}) and conceded ${a.ga} (${ord(a.metrics.ga.rank)}).`, FI.SRC.rank),
    F('DATA', `${h.name} create ${h.metrics.chances.perMatch} chances per match against ${a.name}’s ${a.metrics.chances.perMatch}.`, FI.SRC.derived),
    F('FACT', `${h.name} have taken ${h.formPoints} points from their last 10 matches (${h.form.join('')}); ${a.name} have taken ${a.formPoints} (${a.form.join('')}).`, FI.SRC.events),
    F('DATA', `${h.name} average ${h.poss}% possession, ${a.name} ${a.poss}%. Field tilt favours ${h.fieldTilt >= a.fieldTilt ? h.name : a.name} (${Math.max(h.fieldTilt, a.fieldTilt)}% against ${Math.min(h.fieldTilt, a.fieldTilt)}%).`, FI.SRC.derived),
    F('DATA', `${h.name} have scored ${h.setPieceGf} set-piece goals and ${a.name} have conceded ${a.setPieceGa}.`, FI.SRC.rank),
    F('FACT', `${h.name} have kept ${h.cs} clean sheets this season; ${a.name} have kept ${a.cs}.`, FI.SRC.season),
    F('DATA', `Pressing: ${h.name} PPDA ${h.ppda} (${ord(h.metrics.ppda.rank)}), ${a.name} PPDA ${a.ppda} (${ord(a.metrics.ppda.rank)}). Lower is more aggressive.`, FI.SRC.derived)
  ];
  if (h2h) out.push(F('FACT', `The last ${h2h.played} meetings produced ${h2h.goalsHome + h2h.goalsAway} goals at an average of ${nf((h2h.goalsHome + h2h.goalsAway) / h2h.played, 1)} per game.`, FI.SRC.h2h));
  const hs = h.squad.slice().sort((x,y) => y.s.g - x.s.g)[0];
  const as = a.squad.slice().sort((x,y) => y.s.g - x.s.g)[0];
  out.push(F('FACT', `Leading scorers: ${hs.name} with ${hs.s.g} for ${h.name}, ${as.name} with ${as.s.g} for ${a.name}.`, FI.SRC.season));
  return out;
}

function buildMatchPoints(m, h, a, h2h, battles){
  const facts = buildMatchFacts(m, h, a, h2h);
  const pts = facts.slice(0,6).map((f,i) => ({ tag:f.kind, title:['Where they stand','Goals for and against','Chance creation','Form going in','Territory','Set pieces'][i] || 'Data point', text:f.text }));
  pts.push({ tag:'INSIGHT', title:'Where the game is decided',
    text:`${h.name}’s strongest category is ${h.strengths[0].label.toLowerCase()} (${h.strengths[0].score}/10) and ${a.name}’s weakest is ${a.weaknesses[0].label.toLowerCase()} (${a.weaknesses[0].score}/10). That mismatch is the most likely source of a goal.` });
  pts.push({ tag:'INSIGHT', title:'The tactical contrast',
    text:`${FI.tacticsOf(h.id).formation} against ${FI.tacticsOf(a.id).formation}. ${h.name} hold a defensive line at ${h.defLine}m, ${a.name} at ${a.defLine}m — a ${nf(Math.abs(h.defLine - a.defLine),1)}m difference in how much space each side leaves in behind.` });
  if (battles[0]) pts.push({ tag:'DATA', title:'The individual battle to watch',
    text:`${battles[0].a.name} against ${battles[0].b.name}: ${nf(battles[0].a.p90.g,2)} goals per 90 against ${nf(battles[0].b.p90.duels,2)} duels won per 90.` });
  if (h2h) pts.push({ tag:'FACT', title:'History',
    text:`${h2h.homeWins} wins for ${h.name}, ${h2h.draws} draw and ${h2h.awayWins} for ${a.name} in the last ${h2h.played} meetings.` });
  return pts.slice(0,10);
}
})();

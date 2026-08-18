/* ============================================================
   VIEWS — COMPARE, RESEARCH, CONTENT, FPL, SAVED, SETTINGS, ASK
   ============================================================ */
(function(){
'use strict';
const { esc, attr, ic, nf, src, srcDot, crest, avatar, formRow, V, CH } = FI;
const W = FI.Views;
const ord = FI.ord;

/* ============================ COMPARE ============================ */
W.compare = params => {
  const type = params.type === 'team' ? 'team' : 'player';
  return type === 'team' ? compareTeams(params) : comparePlayers(params);
};

function comparePlayers(params){
  const pool = FI.players.filter(p => p.s.min >= 300);
  const valid = id => pool.some(p => p.id === id);
  const aId = valid(params.a) ? params.a : 'a9';
  const bId = valid(params.b) && params.b !== aId ? params.b : (aId === 'b9' ? 'a9' : 'b9');
  const a = FI.player(aId), b = FI.player(bId);
  const rows = [
    ['Goals','g',0], ['Assists','a',0], ['xG','xg',1], ['xA','xa',1], ['Chances created','cc',0],
    ['Shots','shots',0], ['Shots on target','sot',0], ['Progressive carries','progC',0],
    ['Progressive passes','progP',0], ['Tackles','tackles',0], ['Interceptions','inter',0],
    ['Pass completion','passPct',1,'%'], ['Minutes','min',0]
  ];
  const p90rows = [['Goals','g'],['Assists','a'],['Chances created','cc'],['Progressive carries','progC'],['Shots','shots']];
  const lead = a.p90.gi >= b.p90.gi ? a : b, other = lead === a ? b : a;
  const verdict = `${lead.name} has the higher output per 90 minutes (${nf(lead.p90.gi,2)} goal involvements against ${nf(other.p90.gi,2)}). ` +
    (a.pos === b.pos
      ? `Both are listed as ${a.posLabel.toLowerCase()}s, so this is close to a like-for-like comparison.`
      : `They play different roles — ${a.name} as a ${a.posLabel.toLowerCase()}, ${b.name} as a ${b.posLabel.toLowerCase()} — so the totals are not directly equivalent and the underlying actions matter more than the headline numbers.`) +
    ` Prototype ratings: ${a.name} ${nf(a.rating,1)}, ${b.name} ${nf(b.rating,1)}.`;

  return { html: `
    <h1 class="page-title">Compare</h1>
    <p class="page-sub">Two players side by side across thirteen metrics, with per-90 figures derived from minutes played so game time does not distort the picture.</p>
    ${modeTabs('player', aId, bId)}

    <div class="psel" style="margin-top:16px">
      <div class="row" style="flex:1;gap:11px;min-width:0">${avatar(a.name,40)}
        <div style="min-width:0;flex:1">${V.playerSelect(aId,'a',null,bId)}
          <div class="small dim" style="margin-top:5px">${esc(a.posLabel)} · ${esc(FI.team(a.team).name)} · ${nf(a.s.min)} mins</div></div></div>
      <span class="vs-badge">VS</span>
      <div class="row" style="flex:1;gap:11px;min-width:0;justify-content:flex-end">
        <div style="min-width:0;flex:1;text-align:right">${V.playerSelect(bId,'b',null,aId)}
          <div class="small dim" style="margin-top:5px">${esc(b.posLabel)} · ${esc(FI.team(b.team).name)} · ${nf(b.s.min)} mins</div></div>
        ${avatar(b.name,40)}</div>
    </div>

    <div class="row" style="margin-top:12px;gap:8px">
      <button class="btn btn-sm" id="cmp-swap">${ic('compare')}Swap</button>
      <a class="btn btn-sm btn-ghost" href="#/stats/player/${a.id}">${ic('user')}${esc(a.name)}</a>
      <a class="btn btn-sm btn-ghost" href="#/stats/player/${b.id}">${ic('user')}${esc(b.name)}</a>
      ${V.addBtn({ type:'comparison', tag:'DATA', title:`${a.name} vs ${b.name}`,
        text: rows.map(([l,k,dp,u]) => `${l}: ${nf(a.s[k],dp)}${u||''} vs ${nf(b.s[k],dp)}${u||''}`).join('\n'),
        src:FI.SRC.season, href:`#/compare?type=player&a=${a.id}&b=${b.id}`, suggestPack:`${a.name} vs ${b.name}` },
        { label:'Add comparison to Research' })}
    </div>

    ${V.sec('Season totals', `<div class="card">
      ${legend(a.name, b.name)}
      ${rows.map(([label,key,dp,unit]) => V.cmpRow(label, a.s[key], b.s[key], { dp, unit:unit || '' })).join('')}
      <p class="small dim" style="margin-top:12px">Green and blue mark the higher value; higher is not automatically better for every metric. ${srcDot(FI.SRC.season)}</p>
    </div>`, `${esc(FI.meta.season)} · ${esc(FI.meta.asOf)}`)}

    ${V.sec('Per 90 minutes', `<div class="grid g2">
      <div class="card">
        ${legend(a.name, b.name)}
        ${p90rows.map(([label,key]) => V.cmpRow(label, a.p90[key], b.p90[key], { dp:2 })).join('')}
      </div>
      <div class="card" style="display:flex;flex-direction:column;justify-content:center">
        ${CH.radar({ axes:FI.ratingCats.map(c => shortLabel(c.label)), size:290, series:[
          { name:a.name, colour:'var(--accent)', values:FI.ratingCats.map(c => a.ratings[c.key]) },
          { name:b.name, colour:'var(--data)',   values:FI.ratingCats.map(c => b.ratings[c.key]) }
        ]})}
        <div class="chart-legend" style="justify-content:center">
          <span><i style="background:var(--accent)"></i>${esc(a.name)}</span>
          <span><i style="background:var(--data)"></i>${esc(b.name)}</span></div>
        <p class="small dim" style="text-align:center">Percentiles against players in the same position group</p>
      </div>
    </div>`)}

    ${V.sec('League ranking', `<div class="card">
      <div class="tbl-wrap" style="border:none"><table class="tbl">
        <thead><tr><th>Metric</th><th class="num">${esc(a.name)}</th><th class="num">Rank</th><th class="num">${esc(b.name)}</th><th class="num">Rank</th></tr></thead>
        <tbody>${['g','a','cc','shots','progC','min'].map(k => {
          const d = FI.playerMetricDef(k);
          return `<tr><td class="muted">${esc(d.label)}</td>
            <td class="num">${nf(a.s[k], d.dp)}</td>
            <td class="num ${a.ranks[k] && a.ranks[k].rank <= 10 ? 'pos' : 'dim'}">${a.ranks[k] ? ord(a.ranks[k].rank) : '—'}</td>
            <td class="num">${nf(b.s[k], d.dp)}</td>
            <td class="num ${b.ranks[k] && b.ranks[k].rank <= 10 ? 'pos' : 'dim'}">${b.ranks[k] ? ord(b.ranks[k].rank) : '—'}</td></tr>`;
        }).join('')}</tbody></table></div>
      <p class="small dim" style="margin-top:9px">Ranks are across the ${FI.rankedCount} players with at least ${FI.QUALIFY} minutes. A dash means the player is below that threshold. ${srcDot(FI.SRC.rank)}</p>
    </div>`)}

    ${V.sec('Verdict', `${V.aiNotice('Generated verdict · prototype. This is an interpretation of the metrics above, not an objective ranking, and it is derived only from the selected metrics.')}
      <div class="card" style="margin-top:14px">
        <div class="row" style="gap:8px;margin-bottom:11px"><span class="tag tag-INSIGHT">INSIGHT</span>
          <span class="small dim">Generated from the selected metrics</span></div>
        <p style="font-size:15px;line-height:1.65">${esc(verdict)}</p>
        <div class="insight-foot" style="margin-top:14px">
          <span class="src" data-tip="${attr(FI.SRC.model)}">${ic('info')}${esc(FI.SRC.model)}</span>
          <span class="row" style="gap:6px">
            ${V.saveStatBtn({ type:'insight', tag:'INSIGHT', title:`${a.name} vs ${b.name} — verdict`, text:verdict, src:FI.SRC.model })}
            ${V.addBtn({ type:'insight', tag:'INSIGHT', title:`${a.name} vs ${b.name} — verdict`, text:verdict, src:FI.SRC.model,
              href:`#/compare?type=player&a=${a.id}&b=${b.id}`, suggestPack:`${a.name} vs ${b.name}` })}
          </span>
        </div>
      </div>`)}
  `,
  mount(){
    FI.$$('[data-a]').forEach(s => s.onchange = () => location.hash = `#/compare?type=player&a=${s.value}&b=${bId}`);
    FI.$$('[data-b]').forEach(s => s.onchange = () => location.hash = `#/compare?type=player&a=${aId}&b=${s.value}`);
    FI.$('#cmp-swap').onclick = () => location.hash = `#/compare?type=player&a=${bId}&b=${aId}`;
  }};
}

function compareTeams(params){
  const valid = id => FI.teams.some(t => t.id === id);
  const aId = valid(params.a) ? params.a : 'a';
  const bId = valid(params.b) && params.b !== aId ? params.b : (aId === 'b' ? 'a' : 'b');
  const a = FI.team(aId), b = FI.team(bId);
  const rows = FI.teamMetrics.map(d => [d.label, d.key, d.dp, d.unit || '', d.better === 'low']);
  const verdict = `${a.name} rate ${nf(a.overall,1)}/10 overall in the prototype model against ${nf(b.overall,1)} for ${b.name}. ` +
    `${a.name}’s strongest category is ${a.strengths[0].label.toLowerCase()} (${nf(a.strengths[0].score,1)}) and ${b.name}’s is ${b.strengths[0].label.toLowerCase()} (${nf(b.strengths[0].score,1)}). ` +
    `The largest single gap between them is in ${largestGap(a,b).label.toLowerCase()}.`;
  return { html: `
    <h1 class="page-title">Compare</h1>
    <p class="page-sub">Two clubs side by side across every metric on the platform, with league ranks alongside.</p>
    ${modeTabs('team', aId, bId)}

    <div class="psel" style="margin-top:16px">
      <div class="row" style="flex:1;gap:11px;min-width:0">${crest(a.id,40)}
        <div style="min-width:0;flex:1">${V.teamSelect(aId,'a',bId)}
          <div class="small dim" style="margin-top:5px">${esc(ord(a.pos))} · ${a.pts} points</div></div></div>
      <span class="vs-badge">VS</span>
      <div class="row" style="flex:1;gap:11px;min-width:0;justify-content:flex-end">
        <div style="min-width:0;flex:1;text-align:right">${V.teamSelect(bId,'b',aId)}
          <div class="small dim" style="margin-top:5px">${esc(ord(b.pos))} · ${b.pts} points</div></div>
        ${crest(b.id,40)}</div>
    </div>

    <div class="row" style="margin-top:12px;gap:8px">
      <button class="btn btn-sm" id="cmp-swap">${ic('compare')}Swap</button>
      <a class="btn btn-sm btn-ghost" href="#/stats/team/${a.id}">${ic('shield')}${esc(a.name)}</a>
      <a class="btn btn-sm btn-ghost" href="#/stats/team/${b.id}">${ic('shield')}${esc(b.name)}</a>
      ${V.addBtn({ type:'comparison', tag:'DATA', title:`${a.name} vs ${b.name}`,
        text: rows.map(([l,k,dp,u]) => `${l}: ${nf(a[k],dp)}${u} vs ${nf(b[k],dp)}${u}`).join('\n'),
        src:FI.SRC.rank, href:`#/compare?type=team&a=${a.id}&b=${b.id}`, suggestPack:`${a.name} vs ${b.name}` },
        { label:'Add comparison to Research' })}
    </div>

    ${V.sec('Category ratings', `<div class="grid g2">
      <div class="card">
        ${legend(a.name, b.name)}
        ${FI.analysisCats.map(c => V.cmpRow(c.label, a.analysis[c.key].score, b.analysis[c.key].score, { dp:1 })).join('')}
      </div>
      <div class="card" style="display:flex;flex-direction:column;justify-content:center">
        ${CH.radar({ axes:FI.analysisCats.map(c => shortLabel(c.label)), size:290, series:[
          { name:a.name, colour:'var(--accent)', values:FI.analysisCats.map(c => a.analysis[c.key].score * 10) },
          { name:b.name, colour:'var(--data)',   values:FI.analysisCats.map(c => b.analysis[c.key].score * 10) }
        ]})}
        <div class="chart-legend" style="justify-content:center">
          <span><i style="background:var(--accent)"></i>${esc(a.name)}</span>
          <span><i style="background:var(--data)"></i>${esc(b.name)}</span></div>
      </div>
    </div>`)}

    ${V.sec('Every metric', `<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Metric</th><th class="num">${esc(a.name)}</th><th class="num">Rank</th>
        <th class="num">${esc(b.name)}</th><th class="num">Rank</th><th class="num">League avg</th></tr></thead>
      <tbody>${rows.map(([label,key,dp,unit]) => `<tr>
        <td class="muted">${esc(label)}</td>
        <td class="num" style="${a.metrics[key].rank < b.metrics[key].rank ? 'color:var(--accent);font-weight:650' : ''}">${nf(a[key],dp)}${esc(unit)}</td>
        <td class="num dim">${esc(ord(a.metrics[key].rank))}</td>
        <td class="num" style="${b.metrics[key].rank < a.metrics[key].rank ? 'color:var(--data);font-weight:650' : ''}">${nf(b[key],dp)}${esc(unit)}</td>
        <td class="num dim">${esc(ord(b.metrics[key].rank))}</td>
        <td class="num dim">${nf(a.metrics[key].leagueAvg,dp)}${esc(unit)}</td></tr>`).join('')}</tbody></table></div>
      <p class="small dim" style="margin-top:9px">Highlighting marks the better league rank, which for metrics like goals conceded means the lower value. ${srcDot(FI.SRC.rank)}</p>`)}

    ${V.sec('Verdict', `${V.aiNotice()}
      <div class="card" style="margin-top:14px">
        <div class="row" style="gap:8px;margin-bottom:11px"><span class="tag tag-INSIGHT">INSIGHT</span></div>
        <p style="font-size:15px;line-height:1.65">${esc(verdict)}</p>
        <div class="insight-foot" style="margin-top:14px">
          <span class="src" data-tip="${attr(FI.SRC.model)}">${ic('info')}${esc(FI.SRC.model)}</span>
          ${V.addBtn({ type:'insight', tag:'INSIGHT', title:`${a.name} vs ${b.name} — verdict`, text:verdict, src:FI.SRC.model,
            href:`#/compare?type=team&a=${a.id}&b=${b.id}`, suggestPack:`${a.name} vs ${b.name}` })}
        </div>
      </div>`)}
  `,
  mount(){
    FI.$$('[data-a]').forEach(s => s.onchange = () => location.hash = `#/compare?type=team&a=${s.value}&b=${bId}`);
    FI.$$('[data-b]').forEach(s => s.onchange = () => location.hash = `#/compare?type=team&a=${aId}&b=${s.value}`);
    FI.$('#cmp-swap').onclick = () => location.hash = `#/compare?type=team&a=${bId}&b=${aId}`;
  }};
}
function largestGap(a,b){
  return FI.analysisCats.map(c => ({ label:c.label, gap:Math.abs(a.analysis[c.key].score - b.analysis[c.key].score) }))
    .sort((x,y) => y.gap - x.gap)[0];
}
function modeTabs(mode, a, b){
  return `<div class="tabs" style="margin:18px 0 0">
    <a class="tab ${mode === 'player' ? 'on' : ''}" href="#/compare?type=player">Players</a>
    <a class="tab ${mode === 'team' ? 'on' : ''}" href="#/compare?type=team">Teams</a>
  </div>`;
}
function legend(an, bn){
  return `<div class="row" style="justify-content:space-between;margin-bottom:10px">
    <span class="row" style="gap:8px"><i style="width:10px;height:10px;border-radius:3px;background:var(--accent);display:inline-block"></i><b>${esc(an)}</b></span>
    <span class="row" style="gap:8px"><b>${esc(bn)}</b><i style="width:10px;height:10px;border-radius:3px;background:var(--data);display:inline-block"></i></span>
  </div>`;
}
function shortLabel(l){
  return ({ 'Chance creation':'Creation','Ball progression':'Progression','Defensive contribution':'Defending',
            'Decision making':'Decisions','Possession':'Poss','Transitions':'Transition','Set pieces':'Set play' })[l] || l;
}

/* ============================ RESEARCH ============================ */
const TYPE_LABEL = { player:'Players', team:'Teams', match:'Matches', stat:'Statistics', fact:'Facts',
  factset:'Fact sets', insight:'Analysis and insight', comparison:'Comparisons', battle:'Key battles',
  talkingpoint:'Talking points', talkingpoints:'Talking points', note:'Notes', content:'Content', fpl:'FPL' };

W.research = () => {
  const ps = FI.packs();
  return { html: `
    <div class="spread" style="flex-wrap:wrap;gap:12px">
      <div><h1 class="page-title">Research</h1>
      <p class="page-sub">A research pack collects the statistics, facts, comparisons, tactical insights and notes for one piece of work into a single document.</p></div>
      <button class="btn btn-primary" id="new-pack">${ic('plus')}New research pack</button>
    </div>

    ${ps.length ? `<div class="grid g2" style="margin-top:22px">
      ${ps.map(p => `<a class="rp-card card-hover" href="#/research/${p.id}">
        <div class="spread">
          <span class="row" style="gap:10px;min-width:0">
            <span class="qa-ic" style="width:32px;height:32px">${ic('folder')}</span>
            <span style="min-width:0"><b style="font-size:15px;font-weight:640;display:block">${esc(p.title)}</b>
              <span class="small dim">${p.items.length} item${p.items.length === 1 ? '' : 's'} · ${when(p.created)}</span></span>
          </span><span class="dim">${ic('arrow')}</span>
        </div>
        ${p.items.length ? `<div class="row" style="gap:6px">
            ${Array.from(new Set(p.items.map(i => TYPE_LABEL[i.type] || i.type))).slice(0,4).map(x => `<span class="chip">${esc(x)}</span>`).join('')}
          </div>
          <p class="small dim clamp2">${esc(p.items[0].text)}</p>`
          : `<p class="small dim">Empty — add statistics and facts from anywhere in the app.</p>`}
      </a>`).join('')}
    </div>` : `<div style="margin-top:22px">${V.empty('No research packs yet',
        'Use the “Add to Research” button on any statistic, fact, comparison or insight, or start a pack from a match research page.',
        `<div class="row" style="justify-content:center;gap:8px">
          <button class="btn btn-primary btn-sm" id="new-pack-2">${ic('plus')}New research pack</button>
          <button class="btn btn-sm" id="demo-pack">${ic('spark')}Build a sample pack</button>
        </div>`)}</div>`}

    ${V.sec('What a research pack is for', `<div class="grid g4">
      ${[['doc','Articles','Previews, reports and features with sourced numbers.'],
         ['video','Video','A shot list of statistics that stand up on screen.'],
         ['spark','Podcasts','Discussion prompts with the data behind them.'],
         ['bolt','Commentary','Facts and milestones ready to read out live.']]
        .map(([i,t,s2]) => `<div class="card"><span class="qa-ic" style="width:30px;height:30px;margin-bottom:10px">${ic(i)}</span>
          <b style="font-size:14px;font-weight:640;display:block;margin-bottom:4px">${esc(t)}</b>
          <span class="small dim" style="line-height:1.5">${esc(s2)}</span></div>`).join('')}
    </div>`)}
  `,
  mount(){
    const mk = () => FI.askName('Name your research pack', 'Match Research', name => {
      location.hash = '#/research/' + FI.createPack(name || 'Match Research').id;
    });
    FI.$('#new-pack').onclick = mk;
    const b2 = FI.$('#new-pack-2'); if (b2) b2.onclick = mk;
    const d = FI.$('#demo-pack'); if (d) d.onclick = () => location.hash = '#/research/' + FI.buildSamplePack().id;
  }};
};

W.researchPack = id => {
  const p = FI.packs().find(x => x.id === id);
  if (!p) return { html: V.empty('Research pack not found', 'It may have been deleted.', `<a class="btn btn-sm" href="#/research">Back to Research</a>`) };
  const groups = {};
  p.items.forEach(i => { const k = TYPE_LABEL[i.type] || 'Other'; (groups[k] = groups[k] || []).push(i); });
  return { html: `
    <a class="back-link no-print" href="#/research">${ic('arrow')}Back to Research</a>
    <div class="spread" style="flex-wrap:wrap;gap:12px">
      <div style="min-width:0">
        <div class="eyebrow">RESEARCH PACK · ${p.items.length} ITEM${p.items.length === 1 ? '' : 'S'}</div>
        <h1 class="page-title" style="margin-top:6px">${esc(p.title)}</h1>
        <p class="small dim" style="margin-top:5px">Created ${when(p.created)} · ${esc(FI.meta.source)}</p>
      </div>
      <div class="row no-print" style="gap:8px">
        <button class="btn btn-sm" id="rename">${ic('doc')}Rename</button>
        <button class="btn btn-sm" id="copy-pack">${ic('copy')}Copy as text</button>
        <button class="btn btn-sm" id="print-pack">${ic('print')}Print</button>
        <button class="btn btn-sm" id="del-pack" style="color:var(--loss)">${ic('trash')}Delete</button>
      </div>
    </div>

    ${p.items.length ? Object.keys(groups).map(k => V.sec(k, `<div class="rp-items">
      ${groups[k].map(i => `<div class="rp-item">
        <div class="rp-item-body">
          <div class="row" style="gap:8px;margin-bottom:5px">
            ${i.tag ? `<span class="tag tag-${esc(i.tag)}">${esc(i.tag)}</span>` : ''}
            <b style="font-size:13px;font-weight:620">${esc(i.title || k)}</b>
          </div>
          <p style="white-space:pre-line">${esc(i.text)}</p>
          <div class="row" style="gap:10px;margin-top:8px">
            ${i.src ? `<span class="src" data-tip="${attr(i.src)}">${ic('info')}${esc(i.src)}</span>` : ''}
            ${i.href ? `<a class="small no-print" style="color:var(--accent)" href="${attr(i.href)}">Open source page</a>` : ''}
          </div>
        </div>
        <button class="rp-x no-print" data-del="${i.id}" title="Remove from pack">${ic('x')}</button>
      </div>`).join('')}
    </div>`)).join('') : `<div style="margin-top:22px">${V.empty('This pack is empty',
      'Add statistics, facts, comparisons and insights using the “Add to Research” button throughout the app.',
      `<div class="row" style="justify-content:center;gap:8px">
        <a class="btn btn-primary btn-sm" href="#/analysis/match/ab">${ic('swords')}Research a match</a>
        <a class="btn btn-sm" href="#/stats/team/a">${ic('chart')}Open a team</a>
        <a class="btn btn-sm" href="#/compare?type=player">${ic('compare')}Compare players</a>
      </div>`)}</div>`}

    ${V.sec('Notes', `<textarea class="note-area" id="pack-notes" placeholder="Angle, running order, questions to ask, things to check…">${esc(p.notes || '')}</textarea>
      <p class="small dim" style="margin-top:8px">Notes save automatically to this browser.</p>`)}

    <div class="banner no-print" style="margin-top:24px">${ic('info')}<div>${esc(FI.meta.disclaimer)} Research packs are stored locally in this browser only.</div></div>
  `,
  mount(){
    FI.$$('[data-del]').forEach(b => b.onclick = () => {
      p.items = p.items.filter(x => x.id !== b.dataset.del);
      FI.save(); FI.toast('Removed from pack'); FI.render();
    });
    const notes = FI.$('#pack-notes');
    let t; notes.oninput = () => { clearTimeout(t); t = setTimeout(() => { p.notes = notes.value; FI.save(); }, 400); };
    FI.$('#rename').onclick = () => FI.askName('Rename research pack', p.title, n => {
      p.title = n; FI.save(); FI.toast('Renamed'); FI.render();
    });
    FI.$('#del-pack').onclick = () => FI.askConfirm('Delete this research pack?',
      `“${p.title}” and its ${p.items.length} item${p.items.length === 1 ? '' : 's'} will be removed. This cannot be undone.`,
      () => { FI.deletePack(p.id); FI.toast('Research pack deleted'); location.hash = '#/research'; });
    FI.$('#print-pack').onclick = () => window.print();
    FI.$('#copy-pack').onclick = () => {
      const txt = `${p.title}\nFootball Intelligence research pack · ${FI.meta.season} · prototype demo data\n\n` +
        Object.keys(groups).map(k => `== ${k.toUpperCase()} ==\n` +
          groups[k].map(i => `• ${i.title ? i.title + ' — ' : ''}${i.text}${i.src ? `\n  Source: ${i.src}` : ''}`).join('\n\n')).join('\n\n') +
        (p.notes ? `\n\n== NOTES ==\n${p.notes}` : '') + `\n\n${FI.meta.disclaimer}`;
      FI.copy(txt, 'Research pack copied to clipboard');
    };
  }};
};
function when(ts){
  const d = Math.floor((Date.now() - ts) / 86400000);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? d + ' days ago' : new Date(ts).toLocaleDateString('en-GB');
}

FI.buildSamplePack = () => {
  const t = FI.teams[0], b = FI.teams[1], p = FI.player('a9');
  const pack = FI.createPack(`${t.name} vs ${b.name} — Match Research`);
  const add = o => FI.state.packs.find(x => x.id === pack.id).items.push(Object.assign({ id:FI.uid(), at:Date.now() }, o));
  add({ type:'match', title:`${t.name} vs ${b.name}`, text:`${FI.matches[0].round}, ${FI.matches[0].venue}, ${FI.matches[0].date} ${FI.matches[0].ko}.`, src:FI.SRC.season, href:'#/analysis/match/ab' });
  add({ type:'stat', tag:'DATA', title:`${t.name} — chances created`, text:`${t.name}: chances created ${t.chances} — ${ord(t.metrics.chances.rank)} of ${t.metrics.chances.of}, league average ${t.metrics.chances.leagueAvg}.`, src:FI.SRC.rank, href:`#/stats/team/${t.id}?metric=chances` });
  const f = FI.factsForTeam(t.id);
  add({ type:'fact', tag:'STREAK', title:`${t.name} fact`, text:f.streaks[0].text, src:f.streaks[0].src, href:`#/facts/team/${t.id}` });
  add({ type:'player', title:p.name, text:`${p.name} (${FI.team(p.team).name}, ${p.posLabel}) — ${p.s.g} goals and ${p.s.a} assists in ${nf(p.s.min)} minutes.`, src:FI.SRC.season, href:`#/stats/player/${p.id}` });
  add({ type:'insight', tag:'INSIGHT', title:`${t.name} — strengths`, text:`${t.strengths[0].label}: ${nf(t.strengths[0].score,1)}/10, built on ${t.strengths[0].drivers.map(d => `${d.def.label.toLowerCase()} ${ord(d.rank)} of ${d.of}`).join(' and ')}.`, src:FI.SRC.model, href:`#/analysis/team/${t.id}?tab=strengths` });
  FI.save(); FI.emit();
  return pack;
};

/* ============================ CONTENT STUDIO ============================ */
W.content = params => {
  const fmt = params.fmt || 'article';
  const q = params.q || '';
  const format = FI.contentFormats.find(f => f.id === fmt) || FI.contentFormats[2];
  const result = q ? FI.generateContent(q, fmt) : null;
  return { html: `
    <h1 class="page-title">Content Studio</h1>
    <p class="page-sub">Turn the dataset into something publishable. Pick a format, describe what you need, and every result comes back with the statistic, an explanation and a source indicator.</p>

    ${V.sec('What are you creating?', `<div class="grid g-auto">
      ${FI.contentFormats.map(f => `<button class="qa" data-fmt="${f.id}" style="min-height:auto;padding:14px;${f.id === fmt ? 'border-color:var(--accent-line);background:var(--accent-soft)' : ''}">
        <b style="font-size:13.5px">${esc(f.label)}</b>
        <span style="font-size:11.5px">${esc(f.hint)}</span>
      </button>`).join('')}
    </div>`)}

    ${V.sec('What are you researching?', `
      <div class="hero-search" style="max-width:none;margin:0">
        ${ic('spark')}
        <input id="cs-q" type="search" value="${attr(q)}" autocomplete="off"
          placeholder="Find me 5 interesting facts about this team." aria-label="Content prompt">
        <button class="btn btn-primary btn-sm" id="cs-go">Generate</button>
      </div>
      <div class="ex-row" style="justify-content:flex-start;margin-top:12px">
        ${['Find me 5 interesting facts about Team A.','Five research points on Team B.',
           'Interesting statistics about Player A.','What should I know about Team J?']
          .map(x => `<button class="ex" data-cq="${attr(x)}">${esc(x)}</button>`).join('')}
      </div>`, `Format: ${format.label}`)}

    ${result ? V.sec(result.title, `
      ${V.aiNotice(`Generated for the ${format.label} format · prototype. The statistics come from the demo dataset; the framing and explanation are assembled by the app. No AI service is used.`)}
      <div class="grid g2" style="margin-top:14px">
        ${result.items.map(it => `<div class="card" style="display:flex;flex-direction:column;gap:10px">
          <div class="row" style="gap:8px"><span class="tag tag-${esc(it.tag)}">${esc(it.tag)}</span>
            <span class="small dim">${esc(format.label)}</span></div>
          <b style="font-size:15px;font-weight:660;line-height:1.35">${esc(it.headline)}</b>
          <div class="stat-callout">${esc(it.stat)}</div>
          <p class="small muted" style="line-height:1.6">${esc(it.why)}</p>
          <div class="insight-foot">
            <span class="src" data-tip="${attr(it.src)}">${ic('info')}${esc(it.src)}</span>
            <span class="row" style="gap:6px">
              ${V.saveStatBtn({ type:'stat', tag:it.tag, title:it.headline, text:`${it.stat} — ${it.why}`, src:it.src })}
              ${V.addBtn({ type:'content', tag:it.tag, title:it.headline, text:`${it.stat}\n${it.why}`, src:it.src, suggestPack:result.title },
                { label:'Save to Research' })}
            </span>
          </div>
        </div>`).join('')}
      </div>
      <div class="row" style="margin-top:14px;gap:8px">
        <button class="btn btn-sm" id="cs-copy">${ic('copy')}Copy as ${esc(format.label)} notes</button>
        ${V.addBtn({ type:'content', tag:'DATA', title:result.title,
          text:result.items.map((it,i) => `${i+1}. ${it.headline}\n   ${it.stat}\n   ${it.why}`).join('\n\n'),
          src:'Prototype dataset · mixed', suggestPack:result.title }, { label:'Add all to Research' })}
      </div>`) : ''}

    ${V.sec('Content ideas', `<div class="grid g2">
      ${FI.contentIdeas().map(idea => `<div class="card card-hover" style="display:flex;flex-direction:column;gap:9px">
        <div class="spread">
          <span class="chip">${esc(idea.angle)}</span>
          <a class="small dim row" href="${attr(idea.href)}" style="gap:4px">Open ${ic('arrow')}</a>
        </div>
        <b style="font-size:14.5px;font-weight:640;line-height:1.35">${esc(idea.title)}</b>
        <div class="small" style="color:var(--accent);font-family:var(--mono)">${esc(idea.metric)}</div>
        <div class="insight-foot">
          <span class="src" data-tip="${attr(FI.SRC.model)}">${ic('info')}Prototype suggestion</span>
          ${V.addBtn({ type:'content', tag:'INSIGHT', title:idea.title, text:`Angle: ${idea.angle}. Hook: ${idea.metric}.`,
            src:FI.SRC.model, href:idea.href, suggestPack:'Content ideas' })}
        </div>
      </div>`).join('')}
    </div>`, 'Story angles the data supports')}
  `,
  mount(){
    FI.$$('[data-fmt]').forEach(b => b.onclick = () => go(b.dataset.fmt, q));
    FI.$$('[data-cq]').forEach(b => b.onclick = () => go(fmt, b.dataset.cq));
    const input = FI.$('#cs-q');
    FI.$('#cs-go').onclick = () => go(fmt, input.value.trim());
    input.onkeydown = e => { if (e.key === 'Enter') go(fmt, input.value.trim()); };
    const cp = FI.$('#cs-copy');
    if (cp && result) cp.onclick = () => FI.copy(
      `${result.title} — ${format.label} notes (Football Intelligence prototype · demo data)\n\n` +
      result.items.map((it,i) => `${i+1}. ${it.headline}\n   STAT: ${it.stat}\n   WHY: ${it.why}\n   SOURCE: ${it.src}`).join('\n\n'),
      'Copied to clipboard');
    function go(f, qq){ location.hash = '#/content?fmt=' + f + (qq ? '&q=' + encodeURIComponent(qq) : ''); }
  }};
};

/* ============================ FPL ============================ */
W.fpl = params => {
  const pool = FI.players.filter(p => p.s.min >= 600 && p.pos !== 'GK').map(p => ({ p, f:FI.fplFor(p) }));
  const score = x => x.f.form * 1.5 + (6 - x.f.fixtures.reduce((n,y) => n + y.diff, 0) / 5) * 1.4
    + (x.p.p90.xg + x.p.p90.xa) * 9 + Math.min(1, x.p.s.min / 1400) * 3
    + (x.f.setPieces !== 'None' ? 1.4 : 0) + x.f.teamStrength * 0.25;
  const ranked = pool.slice().sort((a,b) => score(b) - score(a)).slice(0, 12);
  const focusRow = ranked.find(x => x.p.id === params.p) || ranked[0];
  const p = focusRow.p, f = focusRow.f;

  return { html: `
    <h1 class="page-title">FPL Insight</h1>
    <p class="page-sub">A simple demonstration of how the same research data applies to fantasy football: form, fixtures, expected involvement, minutes and set-piece duties in one view.</p>

    <div class="banner" style="margin-top:16px">${ic('info')}<div><b>Demonstration only.</b> Prices, points and ownership are invented for this prototype and describe fictional players in a fictional league. Nothing here is advice.</div></div>

    ${V.sec('Best upcoming picks', `<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>#</th><th>Player</th><th>Club</th><th class="num">Price</th><th class="num">Points</th>
        <th class="num">Form</th><th class="num">xGI/90</th><th class="num">Owned</th><th>Next 5</th><th>Minutes risk</th><th></th></tr></thead>
      <tbody>${ranked.map((x,i) => `<tr class="clickable" data-p="${x.p.id}" ${x.p.id === p.id ? 'style="background:rgba(31,216,127,.05)"' : ''}>
        <td class="muted mono">${i+1}</td>
        <td>${V.playerLink(x.p, x.p.posLabel)}</td>
        <td>${crest(x.p.team,22)}</td>
        <td class="num">£${nf(x.f.price,1)}m</td>
        <td class="num" style="font-weight:650">${x.f.points}</td>
        <td class="num" style="color:var(--accent)">${nf(x.f.form,1)}</td>
        <td class="num muted">${nf(x.p.p90.xg + x.p.p90.xa,2)}</td>
        <td class="num muted">${nf(x.f.ownership,1)}%</td>
        <td>${fdr(x.f.fixtures)}</td>
        <td class="muted">${esc(x.f.minutesRisk)}</td>
        <td class="num">${V.addBtn({ type:'fpl', tag:'DATA', title:x.p.name + ' — FPL',
          text:`${x.p.name}: £${nf(x.f.price,1)}m, ${x.f.points} points, form ${nf(x.f.form,1)}, ${nf(x.f.ownership,1)}% owned, minutes risk ${x.f.minutesRisk}.`,
          src:'Prototype dataset · fantasy demo', href:'#/fpl?p=' + x.p.id, suggestPack:'FPL research' })}</td>
      </tr>`).join('')}</tbody></table></div>
      <p class="small dim" style="margin-top:9px">Ranking blends form, fixture difficulty, expected attacking involvement per 90, minutes security, set-piece duties and the club’s attacking rating. ${srcDot(FI.SRC.model)}</p>`,
      'Click a row to open the player card')}

    ${V.sec(p.name + ' — FPL Insight', `<div class="card">
      <div class="row" style="gap:14px;margin-bottom:16px;flex-wrap:wrap">
        ${avatar(p.name,52,true)}
        <div style="flex:1;min-width:0">
          <b style="font-size:17px;font-weight:680;display:block">${esc(p.name)}</b>
          <span class="small dim">${esc(p.posLabel)} · ${esc(FI.team(p.team).name)} · ${esc(ord(FI.team(p.team).pos))} in the division</span>
        </div>
        <a class="btn btn-sm btn-ghost" href="#/stats/player/${p.id}">${ic('user')}Full profile</a>
      </div>
      <div class="grid g-auto">
        ${V.stat('Current price', '£' + nf(f.price,1) + 'm', { src:'Prototype dataset · fantasy demo' })}
        ${V.stat('Total points', f.points, { src:'Prototype dataset · fantasy demo', meta:nf(f.ppg,1) + ' per appearance' })}
        ${V.stat('Form', nf(f.form,1), { src:'Prototype dataset · fantasy demo', meta:'Last 5 matches' })}
        ${V.stat('Ownership', nf(f.ownership,1), { unit:'%', src:'Prototype dataset · fantasy demo' })}
        ${V.stat('Goals', p.s.g, { src:FI.SRC.season, meta:`${nf(p.p90.g,2)} per 90` })}
        ${V.stat('Assists', p.s.a, { src:FI.SRC.season, meta:`${nf(p.p90.a,2)} per 90` })}
        ${V.stat('xG + xA per 90', nf(p.p90.xg + p.p90.xa,2), { src:FI.SRC.derived, meta:'Expected involvement' })}
        ${V.stat('Expected minutes', nf(Math.round(p.s.min / p.s.apps)), { src:FI.SRC.derived, meta:`${p.s.starts} starts in ${p.s.apps} appearances` })}
      </div>
      <div class="grid g2" style="margin-top:14px">
        <div>
          <div class="eyebrow" style="margin-bottom:9px">UPCOMING FIXTURES</div>
          ${fdr(f.fixtures, true)}
          <p class="small dim" style="margin-top:9px">Difficulty 2 (easiest) to 5 (hardest), based on the opponent’s league position.</p>
        </div>
        <div style="display:grid;gap:12px">
          <div><div class="eyebrow" style="margin-bottom:5px">SET PIECES</div><div class="small">${esc(f.setPieces)}</div></div>
          <div><div class="eyebrow" style="margin-bottom:5px">ROTATION RISK</div>
            <div class="row" style="gap:8px"><span class="chip ${/low/i.test(f.minutesRisk) ? 'on' : ''}">${esc(f.minutesRisk)}</span>
              <span class="small dim">${nf(p.s.min)} minutes played</span></div></div>
          <div><div class="eyebrow" style="margin-bottom:5px">TEAM ATTACKING STRENGTH</div>
            <div class="bar"><i style="width:${(f.teamStrength / 10) * 100}%"></i></div>
            <span class="small dim">${nf(f.teamStrength,1)}/10 for ${esc(FI.team(p.team).name)}</span></div>
        </div>
      </div>
      <div class="divider"></div>
      ${V.tagged('INSIGHT', fplInsight(p, f), FI.SRC.model,
        V.addBtn({ type:'fpl', tag:'INSIGHT', title:p.name + ' — FPL insight', text:fplInsight(p, f), src:FI.SRC.model, href:'#/fpl?p=' + p.id, suggestPack:'FPL research' }))}
    </div>`)}
  `,
  mount(){
    FI.$$('tr[data-p]').forEach(tr => tr.onclick = e => { if (!e.target.closest('button,a')) location.hash = '#/fpl?p=' + tr.dataset.p; });
  }};
};
function fplInsight(p, f){
  const avgDiff = f.fixtures.reduce((n,x) => n + x.diff, 0) / f.fixtures.length;
  const t = FI.team(p.team);
  const parts = [];
  parts.push(`${p.name} carries an expected involvement of ${nf(p.p90.xg + p.p90.xa,2)} per 90 in a side rated ${nf(t.analysis.attack.score,1)}/10 for attack.`);
  parts.push(avgDiff <= 3 ? `The next five fixtures average ${nf(avgDiff,1)} for difficulty, which is favourable.`
    : `The next five fixtures average ${nf(avgDiff,1)} for difficulty, which is on the harder side.`);
  parts.push(f.setPieces !== 'None' ? `Set-piece duties (${f.setPieces.toLowerCase()}) raise the floor.` : `No set-piece duties, so the returns depend on open play.`);
  parts.push(/very low|low/i.test(f.minutesRisk) ? `Minutes look secure.` : `Minutes carry ${f.minutesRisk.toLowerCase()} risk, which is the main caveat.`);
  return parts.join(' ');
}
function fdr(fixtures, big){
  if (!fixtures || !fixtures.length) return '<span class="dim small">—</span>';
  return `<span class="fdr">${fixtures.map(x => `<span class="fdr-box fdr-${x.diff}" ${big ? 'style="width:52px;padding:8px 0"' : ''}>${esc(x.opp)}<span class="fdr-ha">${x.ha}</span></span>`).join('')}</span>`;
}

/* ============================ SAVED ============================ */
W.saved = params => {
  const S = FI.state;
  const tab = params.tab || 'players';
  const counts = { players:S.players.length, teams:S.teams.length, matches:S.matches.length, stats:S.stats.length, packs:S.packs.length };
  const tabs = [['players','Players'],['teams','Teams'],['matches','Matches'],['stats','Statistics'],['packs','Research packs']];
  let body = '';

  if (tab === 'players') body = counts.players
    ? `<div class="grid g3">${S.players.map(id => FI.player(id)).filter(Boolean).map(p => `
        <div class="card" style="display:flex;flex-direction:column;gap:12px">
          ${V.playerLink(p, p.posLabel + ' · ' + FI.team(p.team).name)}
          <div class="row" style="gap:14px">
            <span><span class="small dim">G</span> <b class="mono">${p.s.g}</b></span>
            <span><span class="small dim">A</span> <b class="mono">${p.s.a}</b></span>
            <span><span class="small dim">Rating</span> <b class="mono">${nf(p.rating,1)}</b></span>
          </div>
          <div class="row" style="gap:6px">${V.saveBtn('players', p.id, p.name, { small:true })}
            <a class="btn btn-sm btn-ghost" href="#/compare?type=player&a=${p.id}">${ic('compare')}Compare</a></div>
        </div>`).join('')}</div>`
    : V.empty('No saved players', 'Open a player and press Save.', `<a class="btn btn-sm" href="#/stats">Browse players</a>`);

  if (tab === 'teams') body = counts.teams
    ? `<div class="grid g3">${S.teams.map(id => FI.team(id)).filter(Boolean).map(t => `
        <div class="card" style="display:flex;flex-direction:column;gap:12px">
          ${V.teamLink(t)}
          ${formRow(t.form,5)}
          <div class="row" style="gap:6px">${V.saveBtn('teams', t.id, t.name, { small:true })}
            <a class="btn btn-sm btn-ghost" href="#/analysis/team/${t.id}">${ic('target')}Analysis</a></div>
        </div>`).join('')}</div>`
    : V.empty('No saved teams', 'Open a club and press Save.', `<a class="btn btn-sm" href="#/stats">Browse teams</a>`);

  if (tab === 'matches') body = counts.matches
    ? `<div class="card" style="padding:0;overflow:hidden">${S.matches.map(id => FI.match(id)).filter(Boolean).map(V.fixture).join('')}</div>`
    : V.empty('No saved matches', 'Open a match research page and press Save.', `<a class="btn btn-sm" href="#/analysis/match/ab">Open a match</a>`);

  if (tab === 'stats') body = counts.stats
    ? `<div class="grid g2">${S.stats.map(s => `<div class="insight">
        <div class="spread">${s.tag ? `<span class="tag tag-${esc(s.tag)}">${esc(s.tag)}</span>` : '<span></span>'}
          <button class="rp-x" data-unsave="${s.id}" title="Remove">${ic('x')}</button></div>
        ${s.title ? `<b style="font-size:13px;font-weight:620">${esc(s.title)}</b>` : ''}
        <div class="insight-txt">${esc(s.text)}</div>
        <div class="insight-foot">
          <span class="src" data-tip="${attr(s.src || FI.SRC.season)}">${ic('info')}${esc(s.src || FI.SRC.season)}</span>
          ${V.addBtn(Object.assign({}, s, { suggestPack:'Saved statistics' }))}
        </div></div>`).join('')}</div>`
    : V.empty('No saved statistics', 'Press Save on any statistic, fact or insight.', `<a class="btn btn-sm" href="#/facts/team/a">See some facts</a>`);

  if (tab === 'packs') body = counts.packs
    ? `<div class="grid g2">${S.packs.map(p => `<a class="rp-card card-hover" href="#/research/${p.id}">
        <div class="spread"><span class="row" style="gap:10px">
          <span class="qa-ic" style="width:30px;height:30px">${ic('folder')}</span>
          <span><b style="font-size:14.5px;font-weight:640;display:block">${esc(p.title)}</b>
          <span class="small dim">${p.items.length} item${p.items.length === 1 ? '' : 's'}</span></span></span>
          <span class="dim">${ic('arrow')}</span></div></a>`).join('')}</div>`
    : V.empty('No research packs', 'Build one from any match, team, player or comparison.', `<a class="btn btn-sm" href="#/research">Open Research</a>`);

  return { html: `
    <h1 class="page-title">Saved</h1>
    <p class="page-sub">Everything you have kept, stored locally in this browser.</p>
    <div class="tabs">${tabs.map(([k,l]) => `<a class="tab ${tab === k ? 'on' : ''}" href="#/saved?tab=${k}">${esc(l)} <span class="dim">${counts[k]}</span></a>`).join('')}</div>
    ${body}
  `,
  mount(){
    FI.$$('[data-unsave]').forEach(b => b.onclick = () => {
      FI.state.stats = FI.state.stats.filter(x => x.id !== b.dataset.unsave);
      FI.save(); FI.toast('Removed'); FI.render();
    });
  }};
};

/* ============================ SETTINGS ============================ */
W.settings = () => {
  const st = FI.state.settings;
  return { html: `
    <h1 class="page-title">Settings</h1>
    <p class="page-sub">Prototype configuration. Everything is stored locally in this browser.</p>

    ${V.sec('Display', `<div class="card" style="display:grid;gap:16px">
      ${toggle('sources','Show source indicators','Display the small source markers next to statistics. Recommended — traceability is the point of the product.', st.sources)}
      ${toggle('aiLabels','Show generated-content labels','Keep the banners that mark interpretation as separate from data. Strongly recommended.', st.aiLabels)}
    </div>`)}

    ${V.sec('Data', `<div class="card" style="display:grid;gap:14px">
      <div class="row" style="justify-content:space-between;gap:12px">
        <div><b style="font-size:13.5px;font-weight:620;display:block">Data source</b>
          <span class="small dim">${esc(FI.meta.source)} · ${esc(FI.meta.season)} · ${esc(FI.meta.asOf)}</span></div>
        <span class="chip">Prototype</span>
      </div>
      <div class="banner">${ic('info')}<div>${esc(FI.meta.disclaimer)}</div></div>
      <div class="row" style="gap:8px">
        <button class="btn btn-sm" id="seed">${ic('spark')}Build a sample research pack</button>
        <button class="btn btn-sm" id="reset" style="color:var(--loss)">${ic('trash')}Clear all saved data</button>
      </div>
    </div>`)}

    ${V.sec('What this prototype contains', `<div class="grid g4">
      ${V.stat('Clubs', FI.teams.length, { meta:'a complete fictional division' })}
      ${V.stat('Players', FI.players.length, { meta:FI.rankedCount + ' qualified for ranking' })}
      ${V.stat('Rounds played', FI.league.roundsPlayed, { meta:'of ' + FI.league.roundsTotal })}
      ${V.stat('Team metrics', FI.teamMetrics.length, { meta:'each with rank and splits' })}
    </div>
    <div class="card" style="margin-top:14px">
      <div class="eyebrow" style="margin-bottom:10px">HOW THE DEMO DATA IS BUILT</div>
      <ul style="display:grid;gap:7px;padding-left:20px;color:var(--muted);font-size:13px;line-height:1.55">
        <li>League results balance: wins equal losses, and goals scored equal goals conceded across the division.</li>
        <li>Squad goals, assists and minutes are allocated from the club totals, so they always sum correctly.</li>
        <li>Every league rank and league average is calculated from the dataset rather than written by hand.</li>
        <li>Home/away and first-half/second-half splits are generated to sum back to the season total.</li>
        <li>Facts are generated from the statistics, so a fact cannot contradict the number behind it.</li>
      </ul>
    </div>`)}

    ${V.sec('About', `<div class="card">
      <p style="font-size:14px;line-height:1.7;color:var(--muted)">
        <b style="color:var(--text)">Football Intelligence</b> is a prototype for a football research and intelligence platform —
        one place to find the statistics, the facts, the tactics and the analysis, aimed at journalists, commentators,
        broadcasters, content creators, analysts and serious supporters.
      </p>
      <div class="divider"></div>
      <div class="eyebrow" style="margin-bottom:10px">INFORMATION HIERARCHY</div>
      ${V.ladder([
        { step:'STATISTIC', question:'What happened?', text:'The raw number.' },
        { step:'CONTEXT', question:'How does it compare?', text:'Rank, league average, and splits by venue and half.' },
        { step:'FACT', question:'Why is it interesting?', text:'The number turned into something quotable.' },
        { step:'ANALYSIS', question:'Why might it be happening?', text:'Categories and ratings tied back to the statistics.' },
        { step:'INSIGHT', question:'What does it mean?', text:'Interpretation — always labelled, never presented as data.' }
      ])}
    </div>`)}
  `,
  mount(){
    FI.$$('[data-toggle]').forEach(b => b.onclick = () => {
      const k = b.dataset.toggle;
      FI.state.settings[k] = !FI.state.settings[k];
      FI.save(); FI.toast(FI.state.settings[k] ? 'Turned on' : 'Turned off'); FI.render();
    });
    FI.$('#reset').onclick = () => FI.askConfirm('Clear all saved data?',
      'Saved players, teams, statistics and every research pack will be removed from this browser.',
      () => { try { localStorage.removeItem('fi-research-v1'); } catch(e){} location.reload(); });
    FI.$('#seed').onclick = () => location.hash = '#/research/' + FI.buildSamplePack().id;
  }};
};
function toggle(key, title, sub, on){
  return `<div class="row" style="justify-content:space-between;gap:14px">
    <div style="min-width:0"><b style="font-size:13.5px;font-weight:620;display:block">${esc(title)}</b>
      <span class="small dim" style="line-height:1.5">${esc(sub)}</span></div>
    <button class="btn btn-sm ${on ? 'saved' : ''}" data-toggle="${key}">${on ? ic('check') + 'On' : 'Off'}</button>
  </div>`;
}

/* ============================ ASK (full page) ============================ */
W.ask = params => {
  const q = params.q || '';
  const reply = q ? FI.ask(q) : null;
  return { html: `
    <h1 class="page-title">Ask FI</h1>
    <p class="page-sub">Ask a research question in plain English. Answers separate
      <span class="tag tag-DATA">DATA</span> <span class="tag tag-FACT">FACT</span> and <span class="tag tag-INSIGHT">INSIGHT</span>
      so you always know what is a statistic and what is an interpretation.</p>

    <div class="hero-search" style="max-width:none;margin:20px 0 0">
      ${ic('spark')}
      <input id="ask-q" type="search" value="${attr(q)}" autocomplete="off" placeholder="Ask anything about the clubs and players in this dataset…" aria-label="Ask a question">
      <button class="btn btn-primary btn-sm" id="ask-go">Ask</button>
    </div>
    <div class="ex-row" style="justify-content:flex-start;margin-top:12px">
      ${FI.assistantSuggestions.map(s => `<button class="ex" data-aq="${attr(s)}">${esc(s)}</button>`).join('')}
    </div>

    ${reply ? V.sec('Answer', `
      <div class="card" style="margin-bottom:14px">
        <div class="row" style="gap:9px">
          <span class="qa-ic" style="width:30px;height:30px">${ic('spark')}</span>
          <p style="flex:1;font-size:14.5px;line-height:1.6">${esc(reply.intro)}</p>
        </div>
      </div>
      <div class="grid g2">
        ${reply.blocks.map(bl => V.tagged(bl.tag, bl.text, bl.src,
          V.saveStatBtn({ type:'stat', tag:bl.tag, title:'Ask FI — ' + q, text:bl.text, src:bl.src }) +
          V.addBtn({ type:'stat', tag:bl.tag, title:'Ask FI — ' + q, text:bl.text, src:bl.src, suggestPack:'Ask FI results' }))).join('')}
      </div>
      ${reply.links && reply.links.length ? `<div class="row" style="margin-top:14px;gap:8px">
        ${reply.links.map(l => `<a class="btn btn-sm" href="${attr(l.href)}">${esc(l.label)} ${ic('arrow')}</a>`).join('')}
      </div>` : ''}
      <div style="margin-top:16px">${V.aiNotice()}</div>`) : ''}
  `,
  mount(){
    const input = FI.$('#ask-q');
    const go = () => { const v = input.value.trim(); if (v){ FI.pushRecent(v, '#/ask?q=' + encodeURIComponent(v)); location.hash = '#/ask?q=' + encodeURIComponent(v); } };
    FI.$('#ask-go').onclick = go;
    input.onkeydown = e => { if (e.key === 'Enter') go(); };
    FI.$$('[data-aq]').forEach(b => b.onclick = () => { input.value = b.dataset.aq; go(); });
    if (!q) input.focus();
  }};
};
})();

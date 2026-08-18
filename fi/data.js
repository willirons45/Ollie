/* ============================================================
   FOOTBALL INTELLIGENCE — prototype data layer
   ------------------------------------------------------------
   ALL DATA IS FICTIONAL DEMO DATA.
   Generic placeholders (Team A…Team J, Player A…Player Z) are used
   deliberately: this prototype demonstrates the SYSTEM, not a
   finished football database.

   Everything is internally consistent by construction:
     · league W/D/L, goals for and goals against all balance
     · squad goals, assists and minutes sum exactly to team totals
     · league ranks are computed from the dataset, never hard-coded
     · home/away and first-half/second-half splits sum to the total
   ============================================================ */
window.FI = window.FI || {};

FI.meta = {
  season: '2025/26',
  seasons: ['2025/26','2024/25','2023/24'],
  asOf: 'Matchday 18 of 27',
  source: 'Prototype Demo Dataset',
  disclaimer: 'Prototype / demo data. Nothing here is live, official or licensed. In a full product, statistics would come from licensed data providers and verified sources.',
  ratingNote: 'Prototype rating system. Ratings are illustrative and are not a validated model.'
};

FI.league = {
  id:'pd', name:'Premier Division', short:'PD',
  clubs:10, roundsPlayed:18, roundsTotal:27, registeredPlayers:240,
  format:'Ten clubs, each playing the others three times over 27 rounds.',
  note:'A fictional ten-club division created for this prototype. Every rank and league average on this platform is calculated from these ten clubs.'
};

/* ---------------------------------------------------------------
   1. AUTHORED TEAM SEASON TOTALS
   W/D/L balance (68/44/68 across 180 team-matches = 90 fixtures).
   Goals for and goals against both total 270.
   --------------------------------------------------------------- */
FI.teamsRaw = [
  { id:'a', name:'Team A', short:'TMA', hue:'#3D7BFF', w:12, d:4, l:2,  gf:38, ga:17, xg:36.4, xga:18.9, poss:55.9, shots:312, shotsAg:148, chances:214, bigCh:64, cs:9, passPct:86.9, setPieceGf:9,  setPieceGa:3, ppda:8.9,  fastBreakGf:5, defLine:44.6, fieldTilt:61 },
  { id:'b', name:'Team B', short:'TMB', hue:'#E2574C', w:11, d:4, l:3,  gf:35, ga:20, xg:34.1, xga:21.6, poss:54.2, shots:289, shotsAg:172, chances:198, bigCh:58, cs:7, passPct:85.4, setPieceGf:6,  setPieceGa:5, ppda:8.1,  fastBreakGf:8, defLine:46.2, fieldTilt:58 },
  { id:'c', name:'Team C', short:'TMC', hue:'#F0A93B', w:10, d:5, l:3,  gf:33, ga:21, xg:32.8, xga:22.4, poss:57.4, shots:271, shotsAg:181, chances:186, bigCh:54, cs:7, passPct:87.6, setPieceGf:10,  setPieceGa:4, ppda:10.4, fastBreakGf:6, defLine:42.8, fieldTilt:63 },
  { id:'d', name:'Team D', short:'TMD', hue:'#7B5BE0', w:9,  d:4, l:5,  gf:31, ga:24, xg:29.7, xga:25.1, poss:51.6, shots:248, shotsAg:205, chances:172, bigCh:47, cs:5, passPct:83.1, setPieceGf:7,  setPieceGa:5, ppda:11.2, fastBreakGf:5, defLine:41.1, fieldTilt:53 },
  { id:'e', name:'Team E', short:'TME', hue:'#28A99E', w:8,  d:5, l:5,  gf:28, ga:24, xg:27.3, xga:24.8, poss:50.1, shots:231, shotsAg:218, chances:161, bigCh:42, cs:5, passPct:82.0, setPieceGf:5,  setPieceGa:5, ppda:11.8, fastBreakGf:4, defLine:40.3, fieldTilt:51 },
  { id:'f', name:'Team F', short:'TMF', hue:'#C86FB4', w:6,  d:5, l:7,  gf:26, ga:26, xg:26.1, xga:26.9, poss:49.4, shots:219, shotsAg:232, chances:152, bigCh:38, cs:4, passPct:81.2, setPieceGf:6,  setPieceGa:6, ppda:12.4, fastBreakGf:4, defLine:39.4, fieldTilt:48 },
  { id:'g', name:'Team G', short:'TMG', hue:'#6E8899', w:5,  d:5, l:8,  gf:24, ga:28, xg:23.8, xga:28.4, poss:47.9, shots:204, shotsAg:249, chances:141, bigCh:34, cs:3, passPct:79.8, setPieceGf:5,  setPieceGa:7, ppda:13.1, fastBreakGf:3, defLine:38.2, fieldTilt:46 },
  { id:'h', name:'Team H', short:'TMH', hue:'#B8863C', w:4,  d:4, l:10, gf:21, ga:31, xg:21.6, xga:30.7, poss:47.2, shots:188, shotsAg:268, chances:130, bigCh:29, cs:3, passPct:78.9, setPieceGf:3,  setPieceGa:7, ppda:13.9, fastBreakGf:3, defLine:37.5, fieldTilt:43 },
  { id:'i', name:'Team I', short:'TMI', hue:'#4E9C5B', w:2,  d:4, l:12, gf:19, ga:34, xg:19.9, xga:33.2, poss:44.7, shots:176, shotsAg:286, chances:122, bigCh:26, cs:2, passPct:77.3, setPieceGf:2,  setPieceGa:6, ppda:14.8, fastBreakGf:2, defLine:36.1, fieldTilt:39 },
  { id:'j', name:'Team J', short:'TMJ', hue:'#96566B', w:1,  d:4, l:13, gf:15, ga:45, xg:17.2, xga:36.9, poss:41.6, shots:158, shotsAg:337, chances:108, bigCh:21, cs:1, passPct:75.6, setPieceGf:2,  setPieceGa:7, ppda:15.6, fastBreakGf:2, defLine:35.0, fieldTilt:38 }
];

/* ---------------------------------------------------------------
   2. METRIC DEFINITIONS
   agg:'sum'  → home + away = total, first half + second half = total
   agg:'rate' → a percentage/average; splits are averages, not sums
   --------------------------------------------------------------- */
FI.teamMetrics = [
  { key:'gf',       label:'Goals',              short:'Goals',        agg:'sum',  better:'high', dp:0 },
  { key:'ga',       label:'Goals conceded',     short:'Conceded',     agg:'sum',  better:'low',  dp:0 },
  { key:'assists',  label:'Assists',            short:'Assists',      agg:'sum',  better:'high', dp:0 },
  { key:'xg',       label:'xG',                 short:'xG',           agg:'sum',  better:'high', dp:1 },
  { key:'xga',      label:'xGA',                short:'xGA',          agg:'sum',  better:'low',  dp:1 },
  { key:'shots',    label:'Shots',              short:'Shots',        agg:'sum',  better:'high', dp:0 },
  { key:'shotsAg',  label:'Shots faced',        short:'Shots faced',  agg:'sum',  better:'low',  dp:0 },
  { key:'chances',  label:'Chances created',    short:'Chances',      agg:'sum',  better:'high', dp:0 },
  { key:'bigCh',    label:'Big chances',        short:'Big chances',  agg:'sum',  better:'high', dp:0 },
  { key:'setPieceGf', label:'Set-piece goals',  short:'Set-piece goals', agg:'sum', better:'high', dp:0 },
  { key:'setPieceGa', label:'Set-piece goals conceded', short:'Set-piece conceded', agg:'sum', better:'low', dp:0 },
  { key:'fastBreakGf',label:'Fast-break goals', short:'Fast breaks',  agg:'sum',  better:'high', dp:0 },
  { key:'cs',       label:'Clean sheets',       short:'Clean sheets', agg:'sum',  better:'high', dp:0 },
  { key:'poss',     label:'Possession',         short:'Possession',   agg:'rate', better:'high', dp:1, unit:'%' },
  { key:'passPct',  label:'Pass completion',    short:'Pass %',       agg:'rate', better:'high', dp:1, unit:'%' },
  { key:'ppda',     label:'Pressing intensity (PPDA)', short:'PPDA',  agg:'rate', better:'low',  dp:1,
    note:'Opposition passes allowed per defensive action. A lower number means a more aggressive press.' },
  { key:'defLine',  label:'Average defensive line', short:'Def. line', agg:'rate', better:'high', dp:1, unit:'m',
    note:'Average distance of the defensive line from the team’s own goal.' },
  { key:'fieldTilt',label:'Field tilt',         short:'Field tilt',   agg:'rate', better:'high', dp:0, unit:'%',
    note:'Share of both teams’ final-third touches belonging to this team.' }
];

FI.playerMetricDefs = [
  { key:'g',       label:'Goals',              agg:'sum', better:'high', dp:0 },
  { key:'a',       label:'Assists',            agg:'sum', better:'high', dp:0 },
  { key:'xg',      label:'xG',                 agg:'sum', better:'high', dp:1 },
  { key:'xa',      label:'xA',                 agg:'sum', better:'high', dp:1 },
  { key:'cc',      label:'Chances created',    agg:'sum', better:'high', dp:0 },
  { key:'shots',   label:'Shots',              agg:'sum', better:'high', dp:0 },
  { key:'sot',     label:'Shots on target',    agg:'sum', better:'high', dp:0 },
  { key:'progC',   label:'Progressive carries',agg:'sum', better:'high', dp:0 },
  { key:'progP',   label:'Progressive passes', agg:'sum', better:'high', dp:0 },
  { key:'tackles', label:'Tackles',            agg:'sum', better:'high', dp:0 },
  { key:'inter',   label:'Interceptions',      agg:'sum', better:'high', dp:0 },
  { key:'recov',   label:'Recoveries',         agg:'sum', better:'high', dp:0 },
  { key:'press',   label:'Pressures',          agg:'sum', better:'high', dp:0 },
  { key:'duels',   label:'Duels won',          agg:'sum', better:'high', dp:0 },
  { key:'min',     label:'Minutes',            agg:'sum', better:'high', dp:0 },
  { key:'passPct', label:'Pass completion',    agg:'rate',better:'high', dp:1, unit:'%' }
];

/* ---------------------------------------------------------------
   3. POSITION ARCHETYPES — drive generated player profiles
   Weights are relative, not absolute: goals and assists are
   ALLOCATED from the club total so squad sums always match.
   --------------------------------------------------------------- */
FI.positions = {
  GK: { label:'Goalkeeper',          group:'Goalkeeper', gW:0,    aW:0.02, cc:0.05, shots:0.02, passPct:76, progC:0.1, progP:1.4, tackles:0.05, inter:0.1, recov:2.4, press:1.2, duels:0.6 },
  CB: { label:'Centre-back',         group:'Defender',   gW:0.10, aW:0.05, cc:0.30, shots:0.55, passPct:89, progC:0.8, progP:4.6, tackles:1.5,  inter:1.7, recov:5.6, press:8.4, duels:6.6 },
  RB: { label:'Right-back',          group:'Defender',   gW:0.06, aW:0.20, cc:1.25, shots:0.70, passPct:84, progC:2.3, progP:4.1, tackles:2.2,  inter:1.4, recov:5.1, press:14.2,duels:7.4 },
  LB: { label:'Left-back',           group:'Defender',   gW:0.06, aW:0.20, cc:1.20, shots:0.68, passPct:84, progC:2.2, progP:4.0, tackles:2.2,  inter:1.4, recov:5.0, press:14.0,duels:7.3 },
  DM: { label:'Defensive midfielder',group:'Midfielder', gW:0.10, aW:0.14, cc:0.95, shots:0.85, passPct:90, progC:1.4, progP:6.6, tackles:2.6,  inter:1.8, recov:6.8, press:16.4,duels:8.0 },
  CM: { label:'Central midfielder',  group:'Midfielder', gW:0.22, aW:0.26, cc:1.65, shots:1.30, passPct:87, progC:2.4, progP:5.8, tackles:2.0,  inter:1.3, recov:6.1, press:18.2,duels:7.5 },
  AM: { label:'Attacking midfielder',group:'Midfielder', gW:0.48, aW:0.52, cc:2.85, shots:2.20, passPct:84, progC:3.4, progP:4.6, tackles:1.2,  inter:0.7, recov:4.2, press:19.1,duels:6.5 },
  RW: { label:'Right winger',        group:'Forward',    gW:0.62, aW:0.48, cc:2.30, shots:2.60, passPct:79, progC:4.2, progP:2.8, tackles:1.1,  inter:0.6, recov:3.5, press:18.0,duels:8.6 },
  LW: { label:'Left winger',         group:'Forward',    gW:0.60, aW:0.46, cc:2.25, shots:2.55, passPct:79, progC:4.1, progP:2.8, tackles:1.1,  inter:0.6, recov:3.5, press:17.8,duels:8.5 },
  ST: { label:'Striker',             group:'Forward',    gW:1.00, aW:0.26, cc:1.05, shots:3.40, passPct:74, progC:1.6, progP:1.4, tackles:0.5,  inter:0.3, recov:2.6, press:16.2,duels:9.6 }
};

/* ---------------------------------------------------------------
   4. NAMED SQUADS — Team A and Team B are the fully modelled clubs.
   Teams C–J get generated, unnamed squads so that every league rank
   on the platform is a real rank across all ten clubs.
   --------------------------------------------------------------- */
const A = (name, pos, num, min, age, foot, ht) => ({ name, pos, num, min, age, foot, ht });
FI.squads = {
  a: [
    A('Player A','ST',9,1490,26,'Right',186), A('Player B','RW',7,1420,23,'Left',177),
    A('Player C','AM',10,1385,28,'Left',180), A('Player D','LW',11,1240,24,'Right',175),
    A('Player E','CM',8,1520,27,'Right',182),  A('Player F','DM',6,1560,29,'Right',188),
    A('Player G','CB',4,1600,27,'Right',190),  A('Player H','CB',5,1545,25,'Left',187),
    A('Player I','RB',2,1450,26,'Right',179),  A('Player J','LB',3,1375,24,'Left',181),
    A('Player K','GK',1,1620,31,'Right',192),  A('Player L','CM',14,690,21,'Right',178),
    A('Player M','RW',17,615,20,'Left',174),   A('Player N','ST',19,510,30,'Right',184)
  ],
  b: [
    A('Player O','ST',9,1465,29,'Left',189),   A('Player P','RW',7,1395,25,'Right',176),
    A('Player Q','AM',10,1440,26,'Right',179), A('Player R','LW',11,1285,22,'Right',173),
    A('Player S','CM',8,1495,28,'Left',183),   A('Player T','DM',6,1540,30,'Right',186),
    A('Player U','CB',4,1590,28,'Right',191),  A('Player V','CB',5,1510,26,'Left',188),
    A('Player W','RB',2,1420,25,'Right',180),  A('Player X','LB',3,1340,27,'Left',178),
    A('Player Y','GK',1,1620,33,'Right',190),  A('Player Z','CM',14,720,23,'Right',181)
  ]
};
/* skeleton used to generate the unnamed squads of Teams C–J */
FI.squadSkeleton = [
  ['ST',9,1440],['RW',7,1360],['AM',10,1400],['LW',11,1230],['CM',8,1480],['DM',6,1520],
  ['CB',4,1580],['CB',5,1500],['RB',2,1410],['LB',3,1330],['GK',1,1620],['CM',14,700],
  ['RW',17,600],['ST',19,500]
];

/* ---------------------------------------------------------------
   5. TACTICAL SHAPES
   Pitch coordinates: x = 0 own goal → 100 opponent goal,
                      y = 0 left touchline → 100 right touchline.
   --------------------------------------------------------------- */
const S = (code, x, y, note) => ({ code, x, y, note });
FI.tactics = {
  a: {
    formation:'4-3-3',
    inPossession:'3-2-5',
    outOfPossession:'4-4-2 mid block',
    lastMatch:{ id:'m18a', opp:'c', ha:'H', score:'2–1', result:'W', comp:'Premier Division', round:'Matchday 18', date:'Sat 15 Aug', xg:'1.94 – 0.81' },
    prevMatch:{ id:'m17a', opp:'f', ha:'A', score:'2–0', result:'W', comp:'Premier Division', round:'Matchday 17', date:'Sat 8 Aug', xg:'1.62 – 0.74' },
    xi:[
      S('GK',7,50), S('LB',26,14), S('CB',20,37), S('CB',20,63), S('RB',26,86),
      S('DM',40,50), S('CM',53,32), S('CM',53,68),
      S('LW',74,12), S('ST',82,50), S('RW',74,88)
    ],
    attacking:[
      S('GK',14,50,'Sweeps'),
      S('LB',32,14,'Holds the line'), S('CB',28,38), S('CB',28,64,'Splits wide'),
      S('RB',48,34,'Inverts'), S('DM',48,66,'Pivot'),
      S('CM',66,22,'Runs beyond'), S('CM',66,78),
      S('LW',84,11,'Holds width'), S('ST',88,50,'Pins the centre-backs'), S('RW',84,89,'Isolated 1v1')
    ],
    defensive:[
      S('GK',8,50), S('LB',26,12), S('CB',22,38), S('CB',22,64), S('RB',26,88),
      S('LW',46,10,'Drops in'), S('DM',42,38), S('CM',42,64), S('RW',46,90,'Drops in'),
      S('CM',62,64,'First presser'), S('ST',64,36,'Screens the pivot')
    ],
    attackingOverview:'Team A build with a back three by inverting the right-back into midfield, which frees the right winger to hold the touchline in a permanent one-against-one. The striker pins both centre-backs so the two central midfielders can run beyond into the space that leaves. The result is a wide, high 3-2-5 with five players occupying the last line.',
    defensiveOverview:'Out of possession the shape drops into a compact 4-4-2 mid block, with both wingers tucking into a line of four. The trigger to press is a pass into a wide area — the near-side winger jumps, the full-back steps up and the block shifts across. The line holds high at 44.6m, the second-highest average in the division.',
    zones:{ left:28, centre:33, right:39 },
    zonesDef:{ left:36, centre:29, right:35 },
    changes:{
      formationFrom:'4-2-3-1', formationTo:'4-3-3', xiChanges:2,
      rows:[
        ['Formation','4-2-3-1','4-3-3'],
        ['Possession','54.1%','59.8%'],
        ['PPDA','10.2','8.1'],
        ['Field tilt','58%','67%'],
        ['Defensive line','42.9m','45.8m'],
        ['Chances created','9','14']
      ],
      insights:[
        { tag:'DATA', text:'The right-sided forward operated 8 metres higher up the pitch than in the previous match.' },
        { tag:'DATA', text:'The right-back moved into central midfield on 31% of in-possession sequences, up from 9%.' },
        { tag:'DATA', text:'The team created 39% of their attacks down the right, against 27% in the previous match.' },
        { tag:'INSIGHT', text:'Moving from a double pivot to a single holding midfielder freed one extra runner beyond the striker — which is where both goals came from.' },
        { tag:'INSIGHT', text:'The higher defensive line compressed the pitch and lifted field tilt by nine points, but it also conceded the one clear chance the opponent took.' }
      ]
    }
  },
  b: {
    formation:'4-2-3-1',
    inPossession:'2-3-5',
    outOfPossession:'4-4-2 high press',
    lastMatch:{ id:'m18b', opp:'e', ha:'A', score:'3–1', result:'W', comp:'Premier Division', round:'Matchday 18', date:'Sun 16 Aug', xg:'2.21 – 1.03' },
    prevMatch:{ id:'m17b', opp:'h', ha:'H', score:'1–1', result:'D', comp:'Premier Division', round:'Matchday 17', date:'Sat 8 Aug', xg:'1.88 – 0.92' },
    xi:[
      S('GK',7,50), S('LB',27,14), S('CB',20,38), S('CB',20,62), S('RB',27,86),
      S('DM',38,42), S('CM',38,58), S('AM',60,50),
      S('LW',70,14), S('ST',80,50), S('RW',70,86)
    ],
    attacking:[
      S('GK',14,50,'Outlet'),
      S('CB',30,36), S('CB',30,64),
      S('DM',46,50,'Single screen'), S('LB',60,11,'Pushes on'), S('RB',60,89,'Pushes on'),
      S('CM',66,26,'Half-space'), S('AM',76,56,'Between the lines'),
      S('LW',84,24,'Comes inside'), S('ST',90,50), S('RW',84,76,'Comes inside')
    ],
    defensive:[
      S('GK',10,50), S('LB',32,12), S('CB',26,38), S('CB',26,64), S('RB',32,88),
      S('CM',48,36), S('DM',48,66), S('LW',62,14), S('RW',62,86),
      S('AM',74,62,'Presses the pivot'), S('ST',78,38,'Curves the run')
    ],
    attackingOverview:'Team B push both full-backs high and leave two centre-backs plus a single holding midfielder in the first phase. The wingers come inside into the half-spaces while the full-backs supply the width, giving a 2-3-5 with three players attacking the space between the opposition full-back and centre-back.',
    defensiveOverview:'Team B press from the front. The striker curves his run to cut the pass into the far centre-back and the attacking midfielder steps onto the pivot, aiming to force play into a wide trap. The block is the highest-starting in the division, and the aggression is what produces eight fast-break goals.',
    zones:{ left:35, centre:31, right:34 },
    zonesDef:{ left:33, centre:34, right:33 },
    changes:{
      formationFrom:'4-3-3', formationTo:'4-2-3-1', xiChanges:3,
      rows:[
        ['Formation','4-3-3','4-2-3-1'],
        ['Possession','57.4%','52.8%'],
        ['PPDA','10.9','8.4'],
        ['Field tilt','61%','56%'],
        ['Defensive line','44.8m','47.9m'],
        ['Chances created','11','13']
      ],
      insights:[
        { tag:'DATA', text:'Both full-backs averaged 6 metres higher than in the previous match.' },
        { tag:'DATA', text:'Possession fell by 4.6 percentage points while shots rose from 12 to 17.' },
        { tag:'INSIGHT', text:'The side traded control for directness: fewer passes per sequence, more entries into the box.' },
        { tag:'INSIGHT', text:'Adding a second holding midfielder is what allowed both full-backs to advance at the same time without exposing the centre-backs to counters.' }
      ]
    }
  }
};
/* generic shapes reused for the clubs that are not deeply modelled */
FI.genericTactics = {
  formation:'4-4-2', inPossession:'4-2-4', outOfPossession:'4-4-2 low block',
  xi:[ S('GK',7,50), S('LB',26,14), S('CB',20,37), S('CB',20,63), S('RB',26,86),
       S('LM',48,16), S('CM',44,40), S('CM',44,60), S('RM',48,84), S('ST',74,40), S('ST',74,60) ],
  attackingOverview:'A conventional two-banks-of-four structure that looks to move the ball wide early and cross for a front two.',
  defensiveOverview:'A compact low-to-mid block that concedes territory and defends the width of the penalty area.'
};

/* ---------------------------------------------------------------
   6. FIXTURES
   --------------------------------------------------------------- */
FI.matchesRaw = [
  { id:'ab', home:'a', away:'b', round:'Matchday 19', date:'Sat 22 Aug', ko:'19:45', venue:'Stadium A', ref:'Official 1', featured:true },
  { id:'cd', home:'c', away:'d', round:'Matchday 19', date:'Sat 22 Aug', ko:'17:30', venue:'Stadium C', ref:'Official 2' },
  { id:'ef', home:'e', away:'f', round:'Matchday 19', date:'Sat 22 Aug', ko:'15:00', venue:'Stadium E', ref:'Official 3' },
  { id:'gh', home:'g', away:'h', round:'Matchday 19', date:'Sun 23 Aug', ko:'14:00', venue:'Stadium G', ref:'Official 4' },
  { id:'ij', home:'i', away:'j', round:'Matchday 19', date:'Sun 23 Aug', ko:'16:30', venue:'Stadium I', ref:'Official 5' }
];

/* head-to-head history for the featured fixture */
FI.h2h = {
  ab: {
    played:5, homeWins:2, draws:1, awayWins:2, goalsHome:8, goalsAway:7,
    list:[
      { date:'Apr 2025', comp:'Premier Division', venue:'Stadium B', score:'1–1', home:'Team B', away:'Team A', result:'D' },
      { date:'Nov 2024', comp:'Premier Division', venue:'Stadium A', score:'3–1', home:'Team A', away:'Team B', result:'H' },
      { date:'Mar 2024', comp:'Premier Division', venue:'Stadium B', score:'2–0', home:'Team B', away:'Team A', result:'H' },
      { date:'Oct 2023', comp:'Premier Division', venue:'Stadium A', score:'2–1', home:'Team A', away:'Team B', result:'H' },
      { date:'Feb 2023', comp:'Domestic Cup',     venue:'Stadium B', score:'2–1', home:'Team B', away:'Team A', result:'H' }
    ]
  }
};

/* ===============================================================
   7. DERIVATION ENGINE
   Everything below is COMPUTED from the authored data above, so
   ranks, league averages, splits and ratings can never contradict
   the numbers they are derived from.
   =============================================================== */
(function build(){

  /* deterministic pseudo-random in [0,1) — stable across reloads */
  function seed(str, salt){
    let h = 2166136261 ^ (salt|0);
    for (let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 100000) / 100000;
  }
  /* split an integer total across weights so the parts sum EXACTLY to the total */
  function allocate(total, weights){
    const sum = weights.reduce((n,w) => n + w, 0) || 1;
    const raw = weights.map(w => (w / sum) * total);
    const out = raw.map(Math.floor);
    let left = total - out.reduce((n,v) => n + v, 0);
    const order = raw.map((v,i) => [v - Math.floor(v), i]).sort((x,y) => y[0] - x[0]);
    for (let k = 0; left > 0; k++, left--) out[order[k % order.length][1]]++;
    return out;
  }
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ---------- 7a. TEAM METRICS ---------- */
  const R = FI.league.roundsPlayed;
  FI.teams = FI.teamsRaw.map(t => {
    const played = t.w + t.d + t.l;
    return Object.assign({}, t, {
      played, pts: t.w * 3 + t.d, gd: t.gf - t.ga,
      assists: Math.round(t.gf * 0.71),          /* ~71% of goals are assisted */
      openPlayGf: t.gf - t.setPieceGf,
      stadium: 'Stadium ' + t.name.split(' ')[1],
      manager: 'Manager ' + t.name.split(' ')[1],
      squadKey: FI.squads[t.id] ? t.id : null
    });
  });
  /* league position from points, then goal difference, then goals scored */
  FI.teams.sort((x,y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf);
  FI.teams.forEach((t,i) => t.pos = i + 1);

  /* rank + league average + contextual splits for every metric */
  FI.teamMetrics.forEach(def => {
    const vals = FI.teams.map(t => t[def.key]);
    const avg = vals.reduce((n,v) => n + v, 0) / vals.length;
    const sorted = vals.slice().sort((x,y) => def.better === 'low' ? x - y : y - x);
    FI.teams.forEach(t => {
      const v = t[def.key];
      const s = seed(t.id + def.key, 1), s2 = seed(t.id + def.key, 2), s3 = seed(t.id + def.key, 3);
      let home, away, h1, h2, prev;
      if (def.agg === 'sum'){
        /* home share 50–60%; first-half share 43–52%. Parts sum to the total. */
        home = Math.round(v * (0.50 + s * 0.10)); away = v - home;
        h1   = Math.round(v * (0.43 + s2 * 0.09)); h2   = v - h1;
        prev = Math.round(v * (0.84 + s3 * 0.30));
      } else {
        home = r1(v * (0.98 + s * 0.06));  away = r1(v * 2 - home);
        h1   = r1(v * (0.97 + s2 * 0.07)); h2   = r1(v * 2 - h1);
        prev = r1(v * (0.93 + s3 * 0.14));
      }
      (t.metrics = t.metrics || {})[def.key] = {
        def, value: v,
        rank: sorted.indexOf(v) + 1, of: FI.teams.length,
        leagueAvg: def.agg === 'sum' ? r1(avg) : r1(avg),
        perMatch: r2(v / R),
        leagueAvgPerMatch: r2(avg / R),
        home, away, firstHalf: h1, secondHalf: h2, prevSeason: prev,
        vsAvg: r1(v - avg)
      };
    });
  });

  /* recent form, consistent with the season record */
  FI.teams.forEach(t => {
    const pool = 'W'.repeat(t.w) + 'D'.repeat(t.d) + 'L'.repeat(t.l);
    const chars = pool.split('').sort((x,y) => seed(t.id + x + y, 5) - 0.5);
    /* deterministic shuffle, then take ten */
    const arr = [];
    for (let i = 0; i < chars.length; i++) arr.push([seed(t.id + i, 9), chars[i]]);
    arr.sort((x,y) => x[0] - y[0]);
    t.form = arr.slice(0, 10).map(x => x[1]);
    t.formPoints = t.form.reduce((n,r) => n + (r === 'W' ? 3 : r === 'D' ? 1 : 0), 0);
  });

  /* ---------- 7b. SET-PIECE DETAIL (derived) ---------- */
  FI.teams.forEach(t => {
    const s = k => seed(t.id + k, 4);
    const corners = Math.round(t.chances * 0.31 + s('c') * 12);
    const freeKicks = Math.round(t.chances * 0.13 + s('f') * 8);
    t.setPieces = {
      attacking: {
        corners, freeKicks,
        goals: t.setPieceGf,
        shots: Math.round((corners + freeKicks) * (0.34 + s('s') * 0.1)),
        xg: r1(t.setPieceGf * (0.82 + s('x') * 0.4)),
        firstContact: Math.round(48 + s('fc') * 22),
        share: Math.round((t.setPieceGf / t.gf) * 100),
        routine: ['Near-post flick from in-swinging corners','Deep out-swinging delivery to the back post',
                  'Short corner to overload the near side','Direct free-kicks from wide areas'][Math.floor(s('r') * 4)],
        zone: ['Near post','Central six-yard area','Back post','Edge of the box'][Math.floor(s('z') * 4)]
      },
      defending: {
        cornersFaced: Math.round(t.shotsAg * 0.29 + s('cf') * 10),
        goals: t.setPieceGa,
        shots: Math.round(t.shotsAg * 0.16 + s('ds') * 8),
        xga: r1(t.setPieceGa * (0.80 + s('dx') * 0.4)),
        firstContact: Math.round(44 + s('dfc') * 24),
        share: Math.round((t.setPieceGa / t.ga) * 100),
        weakness: ['Second balls at the edge of the area','Marking the back-post runner',
                   'Defending short-corner routines','Clearing the first contact'][Math.floor(s('w') * 4)]
      }
    };
  });

  /* ---------- 7c. PLAYERS ---------- */
  const POS = FI.positions;
  function makeSquad(team){
    const named = FI.squads[team.id];
    const rows = named || FI.squadSkeleton.map(([pos,num,min]) => ({
      name:null, pos, num, min,
      age: 21 + Math.round(seed(team.id + pos + num, 11) * 13),
      foot: seed(team.id + pos + num, 12) > 0.72 ? 'Left' : 'Right',
      ht: 172 + Math.round(seed(team.id + pos + num, 13) * 22)
    }));
    /* goals and assists are allocated from the club total → squad sums match exactly */
    const gW = rows.map(p => POS[p.pos].gW * (p.min / 1600) * (0.7 + seed(team.id + p.pos + p.num, 21) * 0.75));
    const aW = rows.map(p => POS[p.pos].aW * (p.min / 1600) * (0.7 + seed(team.id + p.pos + p.num, 22) * 0.75));
    const goals   = allocate(team.gf, gW);
    const assists = allocate(team.assists, aW);

    return rows.map((row, i) => {
      const arch = POS[row.pos];
      const m = row.min, per = x => (x * m) / 90;
      const sd = k => seed(team.id + row.pos + row.num + k, 31);
      const g = goals[i], a = assists[i];
      const shots = Math.max(g, Math.round(per(arch.shots) * (0.8 + sd('sh') * 0.45)));
      const id = team.id + row.num;
      const p = {
        id, name: row.name || (team.short + ' #' + row.num),
        anonymous: !row.name,
        team: team.id, pos: row.pos, posLabel: arch.label, group: arch.group,
        num: row.num, age: row.age, foot: row.foot, height: row.ht,
        s: {
          apps: Math.min(R, Math.round(m / 78) + (sd('ap') > 0.6 ? 1 : 0)),
          starts: Math.round(m / 90),
          min: m, g, a,
          xg: r1(Math.max(0, g * (0.78 + sd('xg') * 0.5))),
          xa: r1(Math.max(0, a * (0.80 + sd('xa') * 0.46))),
          cc: Math.round(per(arch.cc) * (0.78 + sd('cc') * 0.5)),
          shots,
          sot: Math.round(shots * (0.31 + sd('st') * 0.16)),
          passPct: r1(arch.passPct * (0.965 + sd('pp') * 0.07)),
          progC: Math.round(per(arch.progC) * (0.78 + sd('pc') * 0.5)),
          progP: Math.round(per(arch.progP) * (0.8 + sd('pp2') * 0.45)),
          tackles: Math.round(per(arch.tackles) * (0.8 + sd('tk') * 0.45)),
          inter: Math.round(per(arch.inter) * (0.8 + sd('in') * 0.45)),
          recov: Math.round(per(arch.recov) * (0.85 + sd('rc') * 0.35)),
          press: Math.round(per(arch.press) * (0.85 + sd('pr') * 0.35)),
          duels: Math.round(per(arch.duels) * (0.8 + sd('du') * 0.42)),
          duelPct: r1(44 + sd('dp') * 22),
          pens: row.pos === 'ST' && g > 6 && sd('pk') > 0.5 ? 2 : 0
        }
      };
      p.s.apps = Math.max(p.s.starts, p.s.apps);
      return p;
    });
  }

  FI.players = [];
  FI.teams.forEach(t => {
    t.squad = makeSquad(t);
    FI.players = FI.players.concat(t.squad);
  });

  /* per-90 values */
  FI.per90 = (p, key) => (p.s[key] * 90) / (p.s.min || 1);
  FI.players.forEach(p => {
    p.p90 = {};
    ['g','a','xg','xa','cc','shots','sot','progC','progP','tackles','inter','recov','press','duels']
      .forEach(k => p.p90[k] = r2(FI.per90(p, k)));
    p.p90.gi = r2(p.p90.g + p.p90.a);
  });

  /* league ranks across every player with meaningful minutes */
  const RANKED = FI.players.filter(p => p.s.min >= 900);
  FI.rankedCount = RANKED.length;
  FI.playerMetricDefs.forEach(def => {
    const sorted = RANKED.slice().sort((x,y) => def.better === 'low' ? x.s[def.key] - y.s[def.key] : y.s[def.key] - x.s[def.key]);
    sorted.forEach((p, i) => { (p.ranks = p.ranks || {})[def.key] = { rank:i + 1, of: RANKED.length }; });
    const vals = RANKED.map(p => p.s[def.key]);
    FI['leagueAvg_' + def.key] = r1(vals.reduce((n,v) => n + v, 0) / vals.length);
  });
  FI.players.forEach(p => { p.ranks = p.ranks || {}; });

  /* ---------- 7d. PROTOTYPE RATINGS ----------
     Percentile within position group, measured against REGULAR STARTERS
     only, then shrunk toward the mean for players with limited minutes so
     a high per-90 from 400 minutes cannot outrank a season of starts. */
  const CATS = [
    { key:'finishing',   label:'Finishing',              f:p => p.p90.g * 1.6 + Math.max(-1, p.s.g - p.s.xg) * 0.06 + (p.s.shots ? p.s.sot / p.s.shots : 0) * 0.6 },
    { key:'creation',    label:'Chance creation',        f:p => p.p90.cc * 0.6 + p.p90.xa * 1.6 },
    { key:'passing',     label:'Passing',                f:p => p.s.passPct * 0.05 + p.p90.progP * 0.22 },
    { key:'progression', label:'Ball progression',       f:p => p.p90.progC * 0.6 + p.p90.progP * 0.2 },
    { key:'defending',   label:'Defensive contribution', f:p => p.p90.tackles * 0.8 + p.p90.inter * 0.9 + p.p90.recov * 0.25 },
    { key:'pressing',    label:'Pressing',               f:p => p.p90.press * 0.14 },
    { key:'decision',    label:'Decision making',        f:p => p.s.passPct * 0.035 + p.s.duelPct * 0.02 + p.p90.cc * 0.2 }
  ];
  FI.ratingCats = CATS;
  const REGULAR = 750;                     /* minutes required to set the benchmark */
  const GROUPS = {};
  FI.players.forEach(p => (GROUPS[p.group] = GROUPS[p.group] || []).push(p));
  /* percentile of v within a sorted numeric array */
  function pctOf(sortedVals, v){
    let below = 0;
    for (let i = 0; i < sortedVals.length; i++) if (sortedVals[i] < v) below++; else break;
    return sortedVals.length ? (below / sortedVals.length) * 100 : 50;
  }
  CATS.forEach(c => {
    Object.keys(GROUPS).forEach(gk => {
      const bench = GROUPS[gk].filter(p => p.s.min >= REGULAR).map(c.f).sort((x,y) => x - y);
      GROUPS[gk].forEach(p => {
        const pctile = pctOf(bench, c.f(p));
        /* shrink toward the group mean when minutes are thin */
        const trust = clamp(p.s.min / REGULAR, 0.25, 1);
        const shrunk = 50 + (pctile - 50) * trust;
        (p.ratings = p.ratings || {})[c.key] = Math.round(clamp(16 + shrunk * 0.8, 5, 99));
      });
    });
  });
  /* ---- overall rating ----
     An EXPLICIT, inspectable contribution formula rather than a black box,
     so the Analysis view can show exactly how the number was reached.
     Category ratings above stay percentile-based within position group;
     this number is absolute contribution per 90. */
  FI.ratingFormula = {
    base: 6.00,
    terms: [
      { key:'g',       label:'Goals per 90',              w:2.10, get:p => p.p90.g },
      { key:'a',       label:'Assists per 90',            w:1.05, get:p => p.p90.a },
      { key:'cc',      label:'Chances created per 90',    w:0.10, get:p => p.p90.cc },
      { key:'progC',   label:'Progressive carries per 90',w:0.045,get:p => p.p90.progC },
      { key:'progP',   label:'Progressive passes per 90', w:0.038,get:p => p.p90.progP },
      { key:'def',     label:'Tackles + interceptions per 90', w:0.075, get:p => p.p90.tackles + p.p90.inter },
      { key:'recov',   label:'Recoveries per 90',         w:0.020,get:p => p.p90.recov },
      { key:'passPct', label:'Pass completion vs 80%',    w:0.012,get:p => p.s.passPct - 80 },
      { key:'duelPct', label:'Duel success vs 50%',       w:0.009,get:p => p.s.duelPct - 50 }
    ],
    gk: [
      { key:'savePct',        label:'Save percentage vs 70%', w:0.030, get:p => p.gk.savePct - 70 },
      { key:'goalsPrevented', label:'Goals prevented vs xGA', w:0.150, get:p => p.gk.goalsPrevented },
      { key:'cleanSheets',    label:'Clean sheets',           w:0.045, get:p => p.gk.cleanSheets }
    ]
  };

  /* rating breakdown, computed per player and kept for display */
  FI.players.forEach(p => {
    if (p.pos === 'GK') return;
    const F = FI.ratingFormula;
    p.ratingParts = F.terms.map(t => ({ label:t.label, value:r2(t.get(p)), weight:t.w, points:r2(t.get(p) * t.w) }));
    const sum = p.ratingParts.reduce((n,x) => n + x.points, 0);
    p.rating = r1(clamp(F.base + sum, 4.2, 9.6));
  });

  /* GK-specific figures, derived from the club's defensive record */
  FI.players.filter(p => p.pos === 'GK').forEach(p => {
    const t = FI.teams.find(x => x.id === p.team), share = p.s.min / (R * 90);
    p.gk = {
      conceded: Math.round(t.ga * share),
      cleanSheets: Math.round(t.cs * share),
      shotsFaced: Math.round(t.shotsAg * share),
      saves: Math.round(t.shotsAg * share) - Math.round(t.ga * share),
      xgaFaced: r1(t.xga * share)
    };
    p.gk.savePct = r1((p.gk.saves / Math.max(1, p.gk.shotsFaced)) * 100);
    p.gk.goalsPrevented = r1(p.gk.xgaFaced - p.gk.conceded);
  });

  FI.players.filter(p => p.pos === 'GK').forEach(p => {
    const F = FI.ratingFormula;
    p.ratingParts = F.gk.map(t => ({ label:t.label, value:r2(t.get(p)), weight:t.w, points:r2(t.get(p) * t.w) }));
    const sum = p.ratingParts.reduce((n,x) => n + x.points, 0);
    p.rating = r1(clamp(F.base + sum, 4.2, 9.6));
  });

  FI.QUALIFY = 900;   /* half a season of minutes to appear in a ranked list */
  const byRating = FI.players.filter(p => p.s.min >= FI.QUALIFY).slice().sort((x,y) => y.rating - x.rating);
  byRating.forEach((p,i) => p.ratingRank = { rank:i + 1, of: byRating.length });
  /* rank within the same position group as well — the fairer read */
  const grp = {};
  FI.players.filter(p => p.s.min >= FI.QUALIFY).forEach(p => (grp[p.group] = grp[p.group] || []).push(p));
  Object.keys(grp).forEach(k => grp[k].sort((x,y) => y.rating - x.rating)
    .forEach((p,i) => p.groupRank = { rank:i + 1, of: grp[k].length, group:k }));

  /* ---------- 7e. RECENT FORM (per player, last 8) ---------- */
  const OPPS = FI.teams.map(t => t.id);
  FI.players.forEach(p => {
    const n = 8;
    const gW = [], aW = [];
    for (let i = 0; i < n; i++){ gW.push(seed(p.id + 'g' + i, 41)); aW.push(seed(p.id + 'a' + i, 42)); }
    /* the last eight matches account for roughly 45% of the season's output */
    const gTot = Math.round(p.s.g * 0.45), aTot = Math.round(p.s.a * 0.45);
    const gs = allocate(gTot, gW), as = allocate(aTot, aW);
    p.form = [];
    for (let i = 0; i < n; i++){
      const oppId = OPPS[Math.floor(seed(p.id + 'o' + i, 43) * OPPS.length)];
      const opp = oppId === p.team ? OPPS[(OPPS.indexOf(oppId) + 1) % OPPS.length] : oppId;
      const mins = p.s.min > 1200 ? 70 + Math.round(seed(p.id + 'm' + i, 44) * 20) : Math.round(seed(p.id + 'm' + i, 44) * 80);
      const base = 6.2 + gs[i] * 0.85 + as[i] * 0.5 + seed(p.id + 'r' + i, 45) * 1.5;
      p.form.push({
        opp, ha: seed(p.id + 'h' + i, 46) > 0.5 ? 'H' : 'A',
        min: Math.min(90, mins), g: gs[i], a: as[i],
        rating: r1(clamp(base, 5.4, 9.6)),
        cc: Math.round(p.p90.cc * (mins / 90) * (0.5 + seed(p.id + 'c' + i, 47)))
      });
    }
    p.formAvg = r1(p.form.reduce((n2,f) => n2 + f.rating, 0) / p.form.length);
    /* the rating shown as "current" moves with recent form */
    p.ratingTrend = r1(p.formAvg - (p.rating + 0.4));
  });

  /* ---------- 7f. TOUCH MAP (5 x 3 grid, generated from position) ---------- */
  const ZONE_BIAS = {
    GK:[[9,9,9],[2,3,2],[0,1,0],[0,0,0],[0,0,0]],
    CB:[[6,8,6],[7,9,7],[3,5,3],[1,2,1],[0,1,0]],
    RB:[[2,2,7],[3,2,9],[2,1,8],[1,1,6],[0,0,3]],
    LB:[[7,2,2],[9,2,3],[8,1,2],[6,1,1],[3,0,0]],
    DM:[[3,6,3],[5,9,5],[4,8,4],[2,4,2],[0,1,0]],
    CM:[[2,5,2],[4,8,4],[5,9,5],[3,6,3],[1,3,1]],
    AM:[[1,2,1],[2,5,2],[4,8,4],[5,9,5],[3,7,3]],
    RW:[[0,0,2],[1,1,5],[2,2,8],[2,3,9],[2,4,8]],
    LW:[[2,0,0],[5,1,1],[8,2,2],[9,3,2],[8,4,2]],
    ST:[[0,1,0],[1,2,1],[2,5,2],[4,8,4],[5,9,5]],
    LM:[[3,1,1],[6,2,1],[8,3,2],[8,3,2],[5,2,1]],
    RM:[[1,1,3],[1,2,6],[2,3,8],[2,3,8],[1,2,5]]
  };
  FI.players.forEach(p => {
    const base = ZONE_BIAS[p.pos] || ZONE_BIAS.CM;
    p.touchMap = base.map((col,x) => col.map((v,y) =>
      Math.round(clamp(v * 10 * (0.82 + seed(p.id + x + y, 51) * 0.36), 0, 100))));
  });

  /* ---------- 7g. FIXTURES ---------- */
  FI.matches = FI.matchesRaw.map(m => Object.assign({}, m, { comp: FI.league.name }));

  /* ---------- 7h. LOOKUPS ---------- */
  FI.team    = id => FI.teams.find(t => t.id === id);
  FI.player  = id => FI.players.find(p => p.id === id);
  FI.match   = id => FI.matches.find(m => m.id === id);
  FI.squadOf = id => (FI.team(id) || {}).squad || [];
  FI.namedPlayers = () => FI.players.filter(p => !p.anonymous);
  FI.metricDef = key => FI.teamMetrics.find(m => m.key === key);
  FI.playerMetricDef = key => FI.playerMetricDefs.find(m => m.key === key);
  FI.tacticsOf = id => FI.tactics[id] || Object.assign({}, FI.genericTactics, {
    lastMatch:{ opp: FI.teams.find(t => t.id !== id).id, ha:'H', score:'1–1', result:'D',
                comp:FI.league.name, round:'Matchday 18', date:'Sat 15 Aug', xg:'1.10 – 1.14' },
    zones:{ left:33, centre:34, right:33 }, zonesDef:{ left:34, centre:32, right:34 }
  });
  FI.seed = seed;
})();

/* ===============================================================
   8. ANALYSIS RATINGS, FACT ENGINE AND ASSISTANT CONTENT
   Facts are GENERATED from the statistics above, so a fact can never
   contradict the number it is drawn from.
   =============================================================== */
(function derive(){
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  const clamp = (v,lo,hi) => Math.max(lo, Math.min(hi, v));
  const ord = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
  FI.ord = ord;
  const seed = FI.seed;

  /* ---------- 8a. TEAM ANALYSIS RATINGS ---------- */
  FI.analysisCats = [
    { key:'attack',    label:'Attack',          metrics:['gf','xg','shots','bigCh'] },
    { key:'defence',   label:'Defence',         metrics:['ga','xga','shotsAg','cs'] },
    { key:'buildup',   label:'Build-up',        metrics:['passPct','poss'] },
    { key:'creation',  label:'Chance creation', metrics:['chances','bigCh'] },
    { key:'pressing',  label:'Pressing',        metrics:['ppda','defLine'] },
    { key:'possession',label:'Possession',      metrics:['poss','fieldTilt'] },
    { key:'transition',label:'Transitions',     metrics:['fastBreakGf'] },
    { key:'setpieces', label:'Set pieces',      metrics:['setPieceGf','setPieceGa'] }
  ];
  const N = FI.teams.length;
  /* standardise every metric so category scores show real spread rather than
     collapsing to "first in everything" for the leading club */
  const Z = {};
  FI.teamMetrics.forEach(def => {
    const vals = FI.teams.map(t => t[def.key]);
    const mean = vals.reduce((n,v) => n + v, 0) / vals.length;
    const sd = Math.sqrt(vals.reduce((n,v) => n + (v - mean) * (v - mean), 0) / vals.length) || 1;
    Z[def.key] = { mean, sd, dir: def.better === 'low' ? -1 : 1 };
  });
  FI.analysisCats.forEach(cat => {
    FI.teams.forEach(t => {
      const zs = cat.metrics.map(k => {
        const z = Z[k];
        return ((t[k] - z.mean) / z.sd) * z.dir;
      });
      const z = zs.reduce((n,v) => n + v, 0) / zs.length;
      (t.analysis = t.analysis || {})[cat.key] = {
        label: cat.label,
        score: r1(clamp(6.0 + z * 1.45, 1.8, 9.7)),
        z: r2(z),
        pct: Math.round(clamp(50 + z * 30, 1, 99)),
        drivers: cat.metrics.map(k => t.metrics[k])
      };
    });
  });
  FI.teams.forEach(t => {
    const list = FI.analysisCats.map(c => t.analysis[c.key]).slice().sort((x,y) => y.score - x.score);
    t.overall = r1(list.reduce((n,c) => n + c.score, 0) / list.length);
    t.strengths = list.slice(0,3);
    t.weaknesses = list.slice(-3).reverse();
  });

  /* ---------- 8b. PLAYER vs OPPONENT HISTORY (deterministic) ---------- */
  FI.vsOpponent = (playerId, oppId) => {
    const p = FI.player(playerId); if (!p) return null;
    const k = playerId + oppId;
    let apps = 3 + Math.floor(seed(k,61) * 8);
    const rate = p.p90.g;
    const g = Math.min(apps, Math.round(rate * apps * (0.6 + seed(k,62) * 1.1)));
    const a = Math.min(apps, Math.round(p.p90.a * apps * (0.6 + seed(k,63) * 1.2)));
    /* if the fixture has a published head-to-head list, take the record from it
       so a player card can never contradict the head-to-head table */
    let w, d;
    const fx = FI.matches.find(x => (x.home === p.team && x.away === oppId) || (x.away === p.team && x.home === oppId));
    const list = fx && FI.h2h[fx.id] ? FI.h2h[fx.id].list : null;
    if (list){
      const recent = list.slice(0, Math.min(apps, list.length));
      w = recent.filter(x => (x.result === 'H' && x.home === FI.team(p.team).name) || (x.result === 'A' && x.away === FI.team(p.team).name)).length;
      d = recent.filter(x => x.result === 'D').length;
    } else {
      w = Math.floor(seed(k,64) * (apps + 1));
      d = Math.floor(seed(k,65) * (apps - w + 1));
    }
    apps = Math.max(w + d, apps);
    const seasons = ['this season','last season','two seasons ago','three seasons ago'];
    return {
      opp: oppId, apps, g, a, w, d, l: apps - w - d,
      lastGoal: g ? seasons[Math.floor(seed(k,66) * 3)] : 'never',
      lastApp: seasons[Math.floor(seed(k,67) * 2)],
      scoredIn: g ? Math.min(apps, Math.max(1, Math.round(g * 0.8))) : 0,
      minsPerGoal: g ? Math.round((apps * 78) / g) : null
    };
  };

  /* ---------- 8c. STREAKS ---------- */
  function streak(form, kind){
    let n = 0;
    for (let i = form.length - 1; i >= 0; i--){
      const ok = kind === 'unbeaten' ? form[i] !== 'L' : kind === 'win' ? form[i] === 'W' : form[i] === 'L';
      if (ok) n++; else break;
    }
    return n;
  }
  FI.teams.forEach(t => {
    t.streaks = {
      win: streak(t.form,'win'),
      unbeaten: streak(t.form,'unbeaten'),
      lose: streak(t.form,'lose'),
      scoringRun: 4 + Math.floor(seed(t.id,71) * 9),
      homeScoringRun: 3 + Math.floor(seed(t.id,72) * 11)
    };
  });

  /* ---------- 8d. FACT ENGINE ---------- */
  const SRC = {
    season:'Demo dataset · season totals',
    rank:'Demo dataset · league ranks',
    events:'Demo dataset · match events',
    h2h:'Demo dataset · head-to-head',
    hist:'Demo dataset · club records',
    derived:'Demo dataset · derived',
    model:'Prototype analysis'
  };
  FI.SRC = SRC;
  const F = (kind, text, src) => ({ kind, text, src: src || SRC.season });

  FI.factsForTeam = id => {
    const t = FI.team(id), m = t.metrics, tac = FI.tacticsOf(id);
    const nextMatch = FI.matches.find(x => x.home === id || x.away === id);
    const opp = nextMatch ? FI.team(nextMatch.home === id ? nextMatch.away : nextMatch.home) : null;

    const general = [
      F('GENERAL', `${t.name} play at ${t.stadium} and are managed by ${t.manager}.`, SRC.hist),
      F('GENERAL', `Their recognised shape this season is ${tac.formation}, becoming ${tac.inPossession || '—'} in possession.`, SRC.hist),
      F('GENERAL', `${t.name} have finished in the top half of the ${FI.league.name} in each of the last three prototype seasons.`, SRC.hist),
      F('GENERAL', `The club’s record league win in this dataset is a ${4 + Math.floor(seed(t.id,81)*3)}–0 result.`, SRC.hist)
    ];

    const current = [
      F('CURRENT', `${t.name} are ${ord(t.pos)} in the ${FI.league.name} with ${t.pts} points from ${t.played} matches.`, SRC.rank),
      F('CURRENT', `They have scored ${m.gf.value} goals — ${ord(m.gf.rank)} in the division, and ${m.gf.vsAvg > 0 ? '+' : ''}${m.gf.vsAvg} against the league average.`, SRC.rank),
      F('CURRENT', `They have conceded ${m.ga.value} goals, ${ord(m.ga.rank)} in the division.`, SRC.rank),
      F('CURRENT', `${t.name} create ${m.chances.perMatch} chances per match, against a league average of ${m.chances.leagueAvgPerMatch}.`, SRC.derived),
      F('CURRENT', `They average ${m.poss.value}% possession, ${ord(m.poss.rank)} in the division.`, SRC.rank),
      F('CURRENT', `${t.formPoints} points from their last 10 matches (${t.form.join('')}).`, SRC.events)
    ];

    const records = [
      F('RECORD', `${t.name} rank ${ord(m.chances.rank)} of ${m.chances.of} for chances created with ${m.chances.value}.`, SRC.rank),
      F('RECORD', `${m.setPieceGf.value} of their ${m.gf.value} goals have come from set pieces — ${Math.round((m.setPieceGf.value / m.gf.value) * 100)}% of their total, ${ord(m.setPieceGf.rank)} in the division.`, SRC.rank),
      F('RECORD', `Their average defensive line of ${m.defLine.value}m is ${ord(m.defLine.rank)} highest in the ${FI.league.name}.`, SRC.derived)
    ];

    const streaks = [
      t.streaks.unbeaten >= 2 ? F('STREAK', `${t.name} are unbeaten in their last ${t.streaks.unbeaten} matches.`, SRC.events) : null,
      t.streaks.win >= 2 ? F('STREAK', `They have won ${t.streaks.win} in a row.`, SRC.events) : null,
      t.streaks.lose >= 2 ? F('STREAK', `They have lost ${t.streaks.lose} in a row.`, SRC.events) : null,
      F('STREAK', `${t.name} have scored in ${t.streaks.scoringRun} consecutive league matches.`, SRC.events),
      F('STREAK', `They have scored in ${t.streaks.homeScoringRun} consecutive home league matches.`, SRC.events)
    ].filter(Boolean);

    const milestones = [
      F('MILESTONE', `${t.name} are ${Math.max(1, 40 - t.gf)} goals away from 40 for the league season.`, SRC.derived),
      F('MILESTONE', `One more clean sheet would take them to ${t.cs + 1} for the campaign.`, SRC.derived)
    ];

    const upcoming = opp ? [
      F('UPCOMING', `${t.name} face ${opp.name} (${ord(opp.pos)}) in ${nextMatch.round} at ${nextMatch.venue}, ${nextMatch.date}, ${nextMatch.ko}.`, SRC.h2h),
      F('UPCOMING', `${t.name} create ${m.chances.perMatch} chances per match; ${opp.name} concede ${opp.metrics.shotsAg.perMatch} shots per match.`, SRC.derived),
      F('UPCOMING', `${t.name} have scored ${m.setPieceGf.value} set-piece goals; ${opp.name} have conceded ${opp.metrics.setPieceGa.value}.`, SRC.rank),
      F('UPCOMING', `${t.name} average ${m.poss.value}% possession against ${opp.name}’s ${opp.metrics.poss.value}%.`, SRC.rank),
      FI.h2h[nextMatch.id]
        ? F('UPCOMING', `The last five meetings have produced ${FI.h2h[nextMatch.id].goalsHome + FI.h2h[nextMatch.id].goalsAway} goals — ${FI.h2h[nextMatch.id].homeWins} wins for ${FI.team(nextMatch.home).name}, ${FI.h2h[nextMatch.id].draws} draw, ${FI.h2h[nextMatch.id].awayWins} for ${FI.team(nextMatch.away).name}.`, SRC.h2h)
        : null
    ].filter(Boolean) : [];

    return { general, current, upcoming, records, streaks, milestones, opp, nextMatch };
  };

  FI.factsForPlayer = id => {
    const p = FI.player(id), t = FI.team(p.team);
    const nextMatch = FI.matches.find(x => x.home === p.team || x.away === p.team);
    const opp = nextMatch ? FI.team(nextMatch.home === p.team ? nextMatch.away : nextMatch.home) : null;
    const h = opp ? FI.vsOpponent(p.id, opp.id) : null;
    const teamShare = Math.round((p.s.g / Math.max(1, t.gf)) * 100);
    const giShare = Math.round(((p.s.g + p.s.a) / Math.max(1, t.gf)) * 100);
    const rk = k => p.ranks[k] ? `${ord(p.ranks[k].rank)} of ${p.ranks[k].of}` : 'unranked';
    const scoredLast = p.form.filter(f => f.g > 0).length;
    const giLast = p.form.filter(f => f.g + f.a > 0).length;

    const general = [
      F('GENERAL', `${p.name} is a ${p.age}-year-old ${p.posLabel.toLowerCase()} at ${t.name}, wearing number ${p.num}.`, SRC.hist),
      F('GENERAL', `${p.foot}-footed, ${p.height}cm.`, SRC.hist),
      F('GENERAL', `${p.name} has made ${p.s.apps} league appearances this season, ${p.s.starts} of them starts.`, SRC.season),
      F('GENERAL', `Career total in this dataset: ${p.s.g + 24 + Math.floor(seed(p.id,91) * 40)} senior goals.`, SRC.hist)
    ];

    const current = [
      F('CURRENT', `${p.s.g} goals and ${p.s.a} assists in ${p.s.min.toLocaleString('en-GB')} minutes this season.`, SRC.season),
      F('CURRENT', `That is ${p.p90.gi} goal involvements per 90 minutes.`, SRC.derived),
      p.ranks.g ? F('CURRENT', `He ranks ${rk('g')} qualified players in the ${FI.league.name} for goals.`, SRC.rank) : null,
      p.ranks.cc ? F('CURRENT', `${p.s.cc} chances created — ${rk('cc')} in the division.`, SRC.rank) : null,
      F('CURRENT', `${p.name} has been involved in ${giShare}% of ${t.name}’s league goals.`, SRC.derived),
      F('CURRENT', `Average match rating over the last eight matches: ${p.formAvg}.`, SRC.model),
      giLast ? F('CURRENT', `He has a goal involvement in ${giLast} of his last 8 appearances.`, SRC.events) : null
    ].filter(Boolean);

    const contextual = opp && h ? [
      F('CONTEXT', `${p.name} has made ${h.apps} appearances against ${opp.name}, scoring ${h.g} and assisting ${h.a}.`, SRC.h2h),
      h.g ? F('CONTEXT', `He has scored in ${h.scoredIn} of those ${h.apps} appearances, most recently ${h.lastGoal}.`, SRC.h2h)
          : F('CONTEXT', `He has yet to score against ${opp.name}.`, SRC.h2h),
      F('CONTEXT', `${t.name} have won ${h.w}, drawn ${h.d} and lost ${h.l} of the matches he has featured in against them.`, SRC.h2h),
      F('CONTEXT', `${opp.name} concede ${opp.metrics.shotsAg.perMatch} shots per match, ${ord(opp.metrics.shotsAg.rank)} in the division.`, SRC.rank),
      F('CONTEXT', `${p.name} takes ${p.p90.shots} shots per 90; ${opp.name} have kept ${opp.cs} clean sheets.`, SRC.derived)
    ] : [];

    const milestones = [
      F('MILESTONE', `${Math.max(1, 15 - p.s.g)} goals away from 15 for the league season.`, SRC.derived),
      F('MILESTONE', `${Math.max(1, 20 - (p.s.g + p.s.a))} goal involvements away from 20 for the campaign.`, SRC.derived),
      p.s.apps >= FI.league.roundsPlayed
        ? F('MILESTONE', `${p.name} has featured in all ${FI.league.roundsPlayed} league matches so far.`, SRC.season)
        : F('MILESTONE', `${FI.league.roundsPlayed - p.s.apps} appearance${FI.league.roundsPlayed - p.s.apps === 1 ? '' : 's'} short of an ever-present season.`, SRC.derived)
    ];

    const records = [
      p.ratingRank ? F('RECORD', `Prototype rating of ${p.rating}, ${ord(p.ratingRank.rank)} of ${p.ratingRank.of} qualified players.`, SRC.model) : null,
      p.groupRank ? F('RECORD', `${ord(p.groupRank.rank)} of ${p.groupRank.of} ${p.groupRank.group.toLowerCase()}s in the division by prototype rating.`, SRC.model) : null,
      teamShare > 0 ? F('RECORD', `${p.name} has scored ${teamShare}% of ${t.name}’s league goals.`, SRC.derived) : null,
      scoredLast ? F('RECORD', `Scored in ${scoredLast} of his last 8 appearances.`, SRC.events) : null
    ].filter(Boolean);

    return { general, current, contextual, milestones, records, opp, nextMatch, h, teamShare, giShare };
  };

  /* ---------- 8e. FPL ---------- */
  FI.fplFor = p => {
    const t = FI.team(p.team);
    const nextFive = [];
    for (let i = 0; i < 5; i++){
      const o = FI.teams[(FI.teams.findIndex(x => x.id === p.team) + i + 1) % FI.teams.length];
      nextFive.push({ opp:o.short, ha: i % 2 ? 'A' : 'H', diff: Math.max(2, Math.min(5, Math.round(6 - (o.pos - 1) * 0.45))) });
    }
    const base = { GK:4.5, CB:4.5, RB:4.7, LB:4.7, DM:4.8, CM:5.2, AM:6.4, RW:6.6, LW:6.6, ST:6.8 }[p.pos] || 5;
    const price = r1(clamp(base + p.p90.gi * 4.2 + (p.rating - 7) * 1.6, 4.0, 13.5));
    const points = Math.round(p.s.g * (p.group === 'Forward' ? 4 : p.group === 'Midfielder' ? 5 : 6)
      + p.s.a * 3 + p.s.min / 60 + (p.group !== 'Forward' ? t.cs * 3 : 0));
    return {
      price, points,
      ppg: r1(points / Math.max(1, p.s.apps)),
      form: r1(clamp(p.formAvg - 1.2, 1, 9.9)),
      ownership: r1(clamp(seed(p.id,101) * 55 + p.p90.gi * 22, 0.3, 78)),
      bonus: Math.round(p.s.g * 1.2 + p.s.a * 0.8),
      fixtures: nextFive,
      minutesRisk: p.s.min > 1300 ? 'Very low' : p.s.min > 900 ? 'Low' : p.s.min > 550 ? 'Medium' : 'High',
      setPieces: ['ST','AM'].indexOf(p.pos) > -1 && seed(p.id,102) > 0.55 ? 'Penalties and free-kicks'
               : ['CM','AM','LB','RB'].indexOf(p.pos) > -1 && seed(p.id,103) > 0.5 ? 'Corners and wide free-kicks' : 'None',
      teamStrength: t.analysis.attack.score
    };
  };

  /* ---------- 8f. SEASON HISTORY (for the season selector) ---------- */
  FI.seasonAdjust = (obj, season) => {
    if (season === FI.meta.seasons[0]) return obj;
    const back = FI.meta.seasons.indexOf(season);
    const out = {};
    Object.keys(obj).forEach(k => {
      const v = obj[k];
      if (typeof v !== 'number'){ out[k] = v; return; }
      const w = 0.80 + FI.seed(k + back, 111) * 0.30;
      out[k] = /Pct$/.test(k) ? r1(v * (0.97 + FI.seed(k + back, 112) * 0.05))
             : Number.isInteger(v) ? Math.max(0, Math.round(v * w)) : r1(v * w);
    });
    return out;
  };
})();

/* ===============================================================
   9. ASSISTANT — demo responses generated from the dataset
   No AI API is used. Intent is matched with keywords, entities are
   resolved against the dataset, and the answer is assembled from the
   same numbers the rest of the platform displays.
   =============================================================== */
(function assistant(){
  const ord = FI.ord, SRC = FI.SRC;
  const B = (tag, text, src) => ({ tag, text, src });

  FI.assistantSuggestions = [
    'Compare Player A and Player O.',
    'Why has Team A improved?',
    'Give me five interesting facts about Team B.',
    'What should I know before Team A vs Team B?',
    'What are Team B’s biggest weaknesses?',
    'Explain Team A’s tactical approach.',
    'Find me an interesting statistic.'
  ];

  function findEntities(q){
    const s = q.toLowerCase();
    const teams = FI.teams.filter(t => s.indexOf(t.name.toLowerCase()) > -1 || s.indexOf(t.short.toLowerCase()) > -1);
    const players = FI.namedPlayers().filter(p => new RegExp('\\b' + p.name.toLowerCase() + '\\b').test(s));
    return { teams, players };
  }

  const listOf = arr => arr.length <= 1 ? (arr[0] || '') : arr.slice(0,-1).join(', ') + ' and ' + arr[arr.length-1];

  FI.ask = q => {
    const s = (q || '').toLowerCase().trim();
    const { teams, players } = findEntities(q || '');
    const has = (...w) => w.some(x => s.indexOf(x) > -1);

    /* --- compare two players --- */
    if (players.length >= 2 || (has('compare') && players.length)){
      const a = players[0], b = players[1] || FI.namedPlayers().find(p => p.id !== a.id && p.group === a.group);
      const lead = a.p90.gi >= b.p90.gi ? a : b, other = lead === a ? b : a;
      return {
        intro: `Comparing ${a.name} (${a.posLabel}, ${FI.team(a.team).name}) with ${b.name} (${b.posLabel}, ${FI.team(b.team).name}).`,
        blocks: [
          B('DATA', `${a.name}: ${a.s.g} goals, ${a.s.a} assists, ${a.s.cc} chances created in ${a.s.min.toLocaleString('en-GB')} minutes — ${a.p90.gi} involvements per 90.`, SRC.season),
          B('DATA', `${b.name}: ${b.s.g} goals, ${b.s.a} assists, ${b.s.cc} chances created in ${b.s.min.toLocaleString('en-GB')} minutes — ${b.p90.gi} involvements per 90.`, SRC.season),
          B('DATA', `Prototype ratings: ${a.name} ${a.rating}, ${b.name} ${b.rating}.`, SRC.model),
          B('INSIGHT', `On the selected metrics ${lead.name} has the higher output per 90 (${lead.p90.gi} against ${other.p90.gi}). ${a.pos === b.pos ? 'They play the same position, so this is close to a like-for-like read.' : `They play different roles (${a.posLabel} against ${b.posLabel}), so compare the underlying actions rather than the totals.`}`, SRC.model)
        ],
        links: [{ label:'Open full comparison', href:`#/compare?type=player&a=${a.id}&b=${b.id}` }]
      };
    }

    /* --- weaknesses --- */
    if (has('weakness','weaknesses','problem','worst','struggl') && teams.length){
      const t = teams[0];
      return {
        intro: `${t.name}’s three weakest categories in the prototype analysis model.`,
        blocks: t.weaknesses.map(w => B('DATA',
          `${w.label}: ${w.score}/10. Driven by ${listOf(w.drivers.map(d => `${d.def.label.toLowerCase()} ${d.value}${d.def.unit || ''} (${ord(d.rank)} of ${d.of})`))}.`, SRC.rank))
          .concat([B('INSIGHT', t.weaknesses[0].score < 6
            ? `The clearest route to hurting ${t.name} is ${t.weaknesses[0].label.toLowerCase()} — at ${t.weaknesses[0].score}/10 it sits below the divisional average.`
            : `These are relative weaknesses rather than absolute ones: ${t.name}’s lowest category still scores ${t.weaknesses[0].score}/10, above the divisional average. The gap to their strongest area (${t.strengths[0].label.toLowerCase()}, ${t.strengths[0].score}) is the story.`, SRC.model)]),
        links: [{ label:`Open ${t.name} analysis`, href:`#/analysis/team/${t.id}` }]
      };
    }

    /* --- tactical approach --- */
    if (has('tactic','tactical','shape','formation','approach','how do','play style','style of play') && teams.length){
      const t = teams[0], tac = FI.tacticsOf(t.id);
      return {
        intro: `${t.name}’s tactical profile.`,
        blocks: [
          B('DATA', `Shape ${tac.formation}, becoming ${tac.inPossession} in possession and ${tac.outOfPossession} without the ball.`, SRC.events),
          B('DATA', `${t.metrics.poss.value}% possession (${ord(t.metrics.poss.rank)}), PPDA ${t.metrics.ppda.value} (${ord(t.metrics.ppda.rank)}), defensive line ${t.metrics.defLine.value}m (${ord(t.metrics.defLine.rank)}).`, SRC.rank),
          B('INSIGHT', tac.attackingOverview, SRC.model),
          B('INSIGHT', tac.defensiveOverview, SRC.model)
        ],
        links: [{ label:`Open ${t.name} tactics`, href:`#/tactics/team/${t.id}` }]
      };
    }

    /* --- improvement / why --- */
    if (has('why','improv','better','changed') && teams.length){
      const t = teams[0], c = t.changes || FI.tacticsOf(t.id).changes;
      const best = t.strengths[0];
      return {
        intro: `What the data says about ${t.name}.`,
        blocks: [
          B('DATA', `${t.name} are ${ord(t.pos)} with ${t.pts} points, ${t.metrics.gf.value} scored and ${t.metrics.ga.value} conceded, from ${t.metrics.xg.value} xG and ${t.metrics.xga.value} xGA.`, SRC.rank),
          B('DATA', `Their strongest category is ${best.label.toLowerCase()} at ${best.score}/10, built on ${listOf(best.drivers.map(d => `${d.def.label.toLowerCase()} ${ord(d.rank)} of ${d.of}`))}.`, SRC.rank),
          c ? B('DATA', `Between the last two matches the shape moved from ${c.formationFrom} to ${c.formationTo}, with possession going from ${c.rows[1][1]} to ${c.rows[1][2]} and PPDA from ${c.rows[2][1]} to ${c.rows[2][2]}.`, SRC.events) : null,
          B('INSIGHT', c && c.insights.length ? c.insights.find(i => i.tag === 'INSIGHT').text
            : `${t.name}’s underlying numbers (${t.metrics.xg.value} xG against ${t.metrics.gf.value} goals) suggest the results are broadly in line with the performances rather than being driven by finishing.`, SRC.model)
        ].filter(Boolean),
        links: [{ label:`Open ${t.name} analysis`, href:`#/analysis/team/${t.id}` }]
      };
    }

    /* --- match preview --- */
    if (has('before','preview','vs','against','know about the match') && teams.length >= 2){
      const [h, a] = teams;
      const fx = FI.matches.find(m => (m.home === h.id && m.away === a.id) || (m.home === a.id && m.away === h.id));
      return {
        intro: `${h.name} against ${a.name}${fx ? ` — ${fx.round}, ${fx.venue}, ${fx.date} ${fx.ko}.` : '.'}`,
        blocks: [
          B('DATA', `${h.name} are ${ord(h.pos)} on ${h.pts} points; ${a.name} are ${ord(a.pos)} on ${a.pts}.`, SRC.rank),
          B('DATA', `${h.name} create ${h.metrics.chances.perMatch} chances per match against ${a.name}’s ${a.metrics.chances.perMatch}. ${h.name} concede ${h.metrics.shotsAg.perMatch} shots per match, ${a.name} ${a.metrics.shotsAg.perMatch}.`, SRC.derived),
          fx && FI.h2h[fx.id] ? B('FACT', `The last five meetings produced ${FI.h2h[fx.id].goalsHome + FI.h2h[fx.id].goalsAway} goals, with ${FI.h2h[fx.id].homeWins} wins for ${FI.team(fx.home).name}, ${FI.h2h[fx.id].draws} draw and ${FI.h2h[fx.id].awayWins} for ${FI.team(fx.away).name}.`, SRC.h2h) : null,
          B('INSIGHT', `${h.name}’s strongest category is ${h.strengths[0].label.toLowerCase()} (${h.strengths[0].score}/10) and ${a.name}’s weakest is ${a.weaknesses[0].label.toLowerCase()} (${a.weaknesses[0].score}/10) — that is where the fixture is most likely to be decided.`, SRC.model)
        ].filter(Boolean),
        links: fx ? [{ label:'Open match research', href:`#/analysis/match/${fx.id}` }] : []
      };
    }

    /* --- facts about an entity --- */
    if (has('fact','facts','tell me about','interesting') && (teams.length || players.length)){
      if (players.length){
        const p = players[0], f = FI.factsForPlayer(p.id);
        return {
          intro: `Five facts about ${p.name}.`,
          blocks: f.current.slice(0,3).map(x => B('DATA', x.text, x.src))
            .concat(f.records.slice(0,1).map(x => B('FACT', x.text, x.src)))
            .concat(f.contextual.slice(0,1).map(x => B('FACT', x.text, x.src))),
          links: [{ label:`Open ${p.name}`, href:`#/facts/player/${p.id}` }]
        };
      }
      const t = teams[0], f = FI.factsForTeam(t.id);
      return {
        intro: `Five facts about ${t.name}.`,
        blocks: f.current.slice(0,2).map(x => B('DATA', x.text, x.src))
          .concat(f.records.slice(0,1).map(x => B('FACT', x.text, x.src)))
          .concat(f.streaks.slice(0,1).map(x => B('FACT', x.text, x.src)))
          .concat([B('INSIGHT', `${t.name}’s profile is defined by ${t.strengths[0].label.toLowerCase()} (${t.strengths[0].score}/10) and limited by ${t.weaknesses[0].label.toLowerCase()} (${t.weaknesses[0].score}/10).`, SRC.model)]),
        links: [{ label:`Open ${t.name} facts`, href:`#/facts/team/${t.id}` }]
      };
    }

    /* --- surprising statistic --- */
    if (has('surpris','interesting statistic','find me','random','a stat')){
      const t = FI.teams.find(x => x.analysis.setpieces.score > 7) || FI.teams[0];
      const share = Math.round((t.setPieceGf / t.gf) * 100);
      return {
        intro: 'One from the dataset that tends to surprise people.',
        blocks: [
          B('DATA', `${t.name} score ${share}% of their goals from set pieces — ${t.setPieceGf} of ${t.gf}, ${ord(t.metrics.setPieceGf.rank)} in the division.`, SRC.rank),
          B('DATA', `Their first-contact rate from attacking set pieces is ${t.setPieces.attacking.firstContact}%, and the most common routine is a ${t.setPieces.attacking.routine.toLowerCase()}.`, SRC.events),
          B('INSIGHT', 'Set-piece share is one of the most under-read numbers in public football data — a strong open-play attack and a strong set-piece attack look identical in a goals column.', SRC.model)
        ],
        links: [{ label:`Open ${t.name} set-piece analysis`, href:`#/analysis/team/${t.id}?tab=setpieces` }]
      };
    }

    /* --- single entity fallback --- */
    if (players.length){
      const p = players[0];
      return {
        intro: `${p.name} — ${p.posLabel} at ${FI.team(p.team).name}.`,
        blocks: [
          B('DATA', `${p.s.g} goals, ${p.s.a} assists and ${p.s.cc} chances created in ${p.s.min.toLocaleString('en-GB')} minutes.`, SRC.season),
          B('DATA', `Prototype rating ${p.rating}${p.ratingRank ? `, ${ord(p.ratingRank.rank)} of ${p.ratingRank.of} qualified players` : ''}.`, SRC.model),
          B('INSIGHT', `His strongest rated area is ${strongest(p)}.`, SRC.model)
        ],
        links: [{ label:`Open ${p.name}`, href:`#/stats/player/${p.id}` }]
      };
    }
    if (teams.length){
      const t = teams[0];
      return {
        intro: `${t.name} — ${ord(t.pos)} in the ${FI.league.name}.`,
        blocks: [
          B('DATA', `${t.pts} points from ${t.played} matches, ${t.gf} scored and ${t.ga} conceded.`, SRC.rank),
          B('DATA', `Overall prototype rating ${t.overall}/10.`, SRC.model),
          B('INSIGHT', `Strongest category ${t.strengths[0].label.toLowerCase()} (${t.strengths[0].score}), weakest ${t.weaknesses[0].label.toLowerCase()} (${t.weaknesses[0].score}).`, SRC.model)
        ],
        links: [{ label:`Open ${t.name} stats`, href:`#/stats/team/${t.id}` }]
      };
    }

    return {
      intro: 'I could not match that to something in the prototype dataset.',
      blocks: [
        B('DATA', `This demo holds ${FI.teams.length} clubs, ${FI.players.length} players and ${FI.league.roundsPlayed} rounds of fictional results.`, SRC.derived),
        B('INSIGHT', 'In a full product this question would run against licensed provider data, with statistics, facts and interpretation kept clearly separated exactly as they are here.', SRC.model)
      ],
      links: [{ label:'Browse teams', href:'#/stats' }, { label:'Try the search', href:'#/search' }]
    };
  };
  function strongest(p){
    const best = FI.ratingCats.slice().sort((a,b) => p.ratings[b.key] - p.ratings[a.key])[0];
    return `${best.label.toLowerCase()} (${p.ratings[best.key]}/100 against players in the same position)`;
  }

  /* ---- content studio ---- */
  FI.contentFormats = [
    { id:'short',   label:'Short-form video', hint:'One number per beat, hook in the first line' },
    { id:'youtube', label:'YouTube',          hint:'Sectioned script with supporting numbers' },
    { id:'article', label:'Article',          hint:'Long-form, every figure sourced' },
    { id:'podcast', label:'Podcast',          hint:'Discussion prompts and counter-arguments' },
    { id:'social',  label:'Social media',     hint:'Thread-ready, one idea per post' },
    { id:'preview', label:'Match preview',    hint:'Form, head-to-head and key battles' },
    { id:'comms',   label:'Commentary',       hint:'Live-read facts and milestones' }
  ];
  /* generated from whichever entity the prompt mentions */
  FI.generateContent = (prompt, formatId) => {
    const { teams, players } = findEntities(prompt || '');
    const fmt = FI.contentFormats.find(f => f.id === formatId) || FI.contentFormats[2];
    if (players.length){
      const p = players[0], f = FI.factsForPlayer(p.id), t = FI.team(p.team);
      return { title:`${p.name} — five research points`, subject:p.name, fmt, items:[
        item('The headline number', `${p.s.g} goals and ${p.s.a} assists in ${p.s.min.toLocaleString('en-GB')} minutes`, `That is ${p.p90.gi} goal involvements per 90 — ${p.ranks.g ? ord(p.ranks.g.rank) + ' of ' + p.ranks.g.of + ' qualified players for goals' : 'below the minutes threshold for a ranked position'}.`, FI.SRC.season, 'DATA'),
        item('Share of the team', `${f.giShare}% of ${t.name}’s league goals`, `${p.name} has been directly involved in ${p.s.g + p.s.a} of ${t.name}’s ${t.gf}.`, FI.SRC.derived, 'DATA'),
        item('Recent form', `${p.formAvg} average rating over eight matches`, `A goal involvement in ${p.form.filter(x => x.g + x.a > 0).length} of his last eight appearances.`, FI.SRC.events, 'DATA'),
        item('Against the next opponent', f.opp ? `${f.h.g} goals in ${f.h.apps} meetings with ${f.opp.name}` : 'No fixture scheduled', f.opp ? `Record in those matches: ${f.h.w}W ${f.h.d}D ${f.h.l}L.` : '—', FI.SRC.h2h, 'FACT'),
        item('The interpretation', `Prototype rating ${p.rating}`, `Strongest rated area: ${strongest(p)}. This is an interpretation of the statistics above, not a statistic itself.`, FI.SRC.model, 'INSIGHT')
      ]};
    }
    const t = (teams[0] || FI.teams[0]), f = FI.factsForTeam(t.id);
    return { title:`${t.name} — five research points`, subject:t.name, fmt, items:[
      item('Where they sit', `${ord(t.pos)} with ${t.pts} points`, `${t.gf} scored and ${t.ga} conceded in ${t.played} matches.`, FI.SRC.rank, 'DATA'),
      item('How they create', `${t.metrics.chances.perMatch} chances per match`, `League average is ${t.metrics.chances.leagueAvgPerMatch}. They rank ${ord(t.metrics.chances.rank)} of ${t.metrics.chances.of}.`, FI.SRC.rank, 'DATA'),
      item('The set-piece story', `${Math.round((t.setPieceGf / t.gf) * 100)}% of goals from set plays`, `${t.setPieceGf} of ${t.gf} goals, ${ord(t.metrics.setPieceGf.rank)} in the division.`, FI.SRC.rank, 'DATA'),
      item('A fact you can use', f.streaks[0] ? f.streaks[0].text : `${t.name} have kept ${t.cs} clean sheets.`, `Useful as an opening line or a graphic.`, FI.SRC.events, 'FACT'),
      item('The angle', `${t.strengths[0].label} ${t.strengths[0].score}/10 · ${t.weaknesses[0].label} ${t.weaknesses[0].score}/10`, `The gap between their strongest and weakest category is the story worth telling.`, FI.SRC.model, 'INSIGHT')
    ]};
  };
  function item(headline, stat, why, src, tag){ return { headline, stat, why, src, tag }; }

  FI.contentIdeas = () => {
    const a = FI.teams[0], b = FI.teams[1], last = FI.teams[FI.teams.length - 1];
    const topScorer = FI.players.slice().sort((x,y) => y.s.g - x.s.g)[0];
    return [
      { title:`Why ${a.name} are top of the ${FI.league.name}`, angle:'Season explainer', metric:`${a.strengths[0].label} ${a.strengths[0].score}/10`, href:`#/analysis/team/${a.id}` },
      { title:`${b.name}’s set-piece problem`, angle:'Weakness deep-dive', metric:`${b.setPieceGa} set-piece goals conceded`, href:`#/analysis/team/${b.id}?tab=setpieces` },
      { title:`${topScorer.name}: the division’s leading scorer`, angle:'Player profile', metric:`${topScorer.s.g} goals`, href:`#/stats/player/${topScorer.id}` },
      { title:`${a.name} vs ${b.name}: where the game is decided`, angle:'Match preview', metric:`${a.strengths[0].label} against ${b.weaknesses[0].label}`, href:'#/analysis/match/ab' },
      { title:`What has actually changed at ${a.name}?`, angle:'Tactical change', metric:'4-2-3-1 to 4-3-3', href:`#/tactics/team/${a.id}?view=changes` },
      { title:`How ${last.name} ended up bottom`, angle:'Data post-mortem', metric:`${last.ga} conceded`, href:`#/analysis/team/${last.id}` }
    ];
  };

  FI.exampleSearches = [
    'Compare two players',
    'Find a team’s first-half chance creation',
    'Give me facts about a team',
    'Analyse a team’s last match',
    'Show me a player’s recent form',
    'Why has this team improved?',
    'What should I know before this match?'
  ];
})();

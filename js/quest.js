'use strict';
// ===== Misión: ayudar al cuestor a organizar un munus (combate de gladiadores) =====
const GT = { mur: 'murmillo', thr: 'tracio', ret: 'retiario', sec: 'secutor', hop: 'hoplómaco', eq: 'eques' };
const GEAR = {
  mur: 'Casco de ala ancha con cresta de pez, gran escudo rectangular (scutum) y espada corta (gladius).',
  thr: 'Casco con un grifo en la cresta, escudo pequeño (parmula) y espada curva (sica).',
  ret: 'Red, tridente y puñal. Sin casco ni escudo, solo una hombrera de metal (galerus).',
  sec: 'Casco liso y redondo con dos agujeros pequeños para los ojos, escudo grande y gladius.',
  hop: 'Escudo redondo de bronce, lanza y puñal, armado como un hoplita griego.',
  eq: 'Escudo redondo (parma), lanza y espada; túnica sin coraza. Empieza a caballo.',
};
const PAIRS_OK = [
  [['mur', 'thr'], 'El clásico. El murmillo, pesado y con escudo grande, contra el tracio, rápido y con escudo pequeño. El público se dividía en «scutarii» (los del escudo grande) y «parmularii» (los del pequeño).'],
  [['ret', 'sec'], 'El secutor («perseguidor») se inventó para el retiario: su casco liso y redondo hace que la red y el tridente resbalen.'],
  [['hop', 'mur'], 'El hoplómaco, armado como un soldado griego, era rival habitual del murmillo.'],
  [['eq', 'eq'], 'Los equites solo luchaban entre sí: empezaban a caballo con lanza y acababan a pie con espada. Solían abrir los combates.'],
  [['hop', 'thr'], 'Hoplómaco contra tracio: dos luchadores ágiles de escudo pequeño. Un combate rápido.'],
];
const PAIRS_BAD = [
  [['ret', 'ret'], 'No. Dos retiarios no se enfrentan: con dos redes y dos tridentes nadie atacaría de cerca. El retiario lucha contra el secutor.'],
  [['thr', 'thr'], 'No suele hacerse. El tracio necesita un rival de escudo grande, como el murmillo, o un hoplómaco: así el combate es equilibrado.'],
  [['eq', 'mur'], 'Imposible: el eques combate a caballo y solo contra otro eques.'],
];
const NAMES = ['Priscus', 'Verus', 'Celadus', 'Crescens', 'Hermes', 'Triumphus', 'Columbus', 'Tetraites', 'Prudes', 'Astyanax', 'Flamma', 'Aquilo', 'Pugnax', 'Fortunatus'];
const pname = k => k.map(g => GT[g]).join(' contra ').replace(/^./, c => c.toUpperCase());
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const Q = { step: 0, pairs: [], glad: [], favor: 0, deaths: 0, spared: 0, fight: null, target: null, obj: 'Entra al Coliseo por la entrada de honor (centro de la fachada sur)' };
let NPC_ED, NPC_LAN, NPC_REF, NPC_REF2, NPC_MUS;

// ---------- Diálogos ----------
const D = { open: false, queue: [], done: null, choices: false };
function hideDlg() { D.open = false; D.choices = false; $('dch').innerHTML = ''; $('dlg').style.display = 'none'; }
function showLine(name, text, choices) {
  $('dn').textContent = name; $('dt').textContent = text; const ch = $('dch'); ch.innerHTML = '';
  D.choices = !!choices; $('dh').style.display = choices ? 'none' : 'block';
  if (choices) for (const c of choices) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = c.t; b.onclick = e => { e.stopPropagation(); hideDlg(); D.queue = []; D.done = null; c.f(); }; ch.appendChild(b); }
  $('dlg').style.display = 'block'; D.open = true;
}
function talkSeq(lines, done) { D.queue = lines.slice(); D.done = done || null; nextLine(); }
function nextLine() {
  if (D.choices) return;
  if (!D.queue.length) { hideDlg(); const d = D.done; D.done = null; d && d(); return; }
  const [n, t, c] = D.queue.shift(); showLine(n, t, c);
}
$('dlg').addEventListener('click', () => nextLine());
let toastT = 0; function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function setObj(t, target) { Q.obj = t; Q.target = target || null; const o = $('obj'); o.textContent = '🎯 ' + t; o.style.display = t ? 'block' : 'none'; }

// ---------- Personajes de la misión ----------
function buildMunus() {
  const cx = AC.x, cy = AC.y, pv = cy + ring(45)[1];
  NPC_ED = spawn({ ...L.senator(), hat: 'wreath' }, cx - 5, pv, { face: 3, name: 'Marco Pomponio, cuestor', talk: talkEditor });
  spawn(L.lictor(), cx - 7.2, pv, { face: 3 });
  NPC_LAN = spawn({ ...L.base(), k: 'tunic', c: '#5a4a6a', beard: 1, item: 'staff' }, cx - AOX + 13, cy - 3, { face: 2, name: 'Lanista', talk: talkLanista });
  NPC_REF = spawn({ ...L.base(), k: 'tunic', c: '#f1ead6', trim: '#7b2a8a', item: 'staff' }, cx + 3, cy + 9, { face: 0, name: 'Summa rudis (árbitro)', talk: talkReferee });
  NPC_REF2 = spawn({ ...L.base(), k: 'tunic', c: '#f1ead6', trim: '#7b2a8a', item: 'staff' }, cx - 3, cy + 9, { face: 0, name: 'Secunda rudis (árbitro ayudante)', talk: () => talkSeq([['Secunda rudis', 'Soy el árbitro ayudante. Separamos a los luchadores con la vara si rompen las reglas y paramos el combate cuando uno pide clemencia.']]) });
  addP(cx - 2, cx + 2, cy + 7.6, 3, () => { fr(cx - 2, cy + 6.2, 4, 1.4, '#8a5f33'); fr(cx - 2, cy + 6.2, 4, .35, '#a47845'); ln(cx - 1.6, cy + 6.5, cx - .2, cy + 6.3, '#cfd4da', .12); ln(cx + .2, cy + 6.6, cx + 1.6, cy + 6.4, '#cfd4da', .12); fc(cx + .9, cy + 6.9, .3, '#b98a3b'); });
  for (let i = 0; i < 3; i++) { const m = spawn({ ...L.base(), k: 'tunic', c: '#d9c9a0', item: i === 2 ? null : 'flute' }, cx - 14 + i * 2.2, cy + ARY - 4, { face: 3, name: 'Cornicen (músico)', talk: talkMusic }); if (!i) NPC_MUS = m; }
  spawn({ ...L.base(), k: 'tunic', c: '#e8dcc0', beard: 1, item: 'box' }, cx + AOX - 11, cy - 3, { face: 1, name: 'Medicus', talk: () => talkSeq([['Medicus', 'Soy el médico de la escuela. Los gladiadores eran una inversión cara: comían bien (mucha cebada y legumbres, por eso los llamaban «hordearii») y recibían buenos cuidados.'], ['Medicus', 'Décadas después, el gran médico Galeno empezaría su carrera atendiendo gladiadores en Pérgamo. Aquí, en el spoliarium, se atiende a los heridos y se despoja de sus armas a los caídos.']]) });
}

// ---------- Paso 0 y final: el editor ----------
function talkEditor() {
  if (Q.step === 0) talkSeq([
    ['Marco Pomponio, cuestor', '¡Io Saturnalia! Soy el cuestor que paga este munus. Desde Claudio, los cuestores deben ofrecer juegos de gladiadores, y se celebran en diciembre, como hoy.'],
    ['Marco Pomponio, cuestor', 'Mi organizador ha caído enfermo y necesito ayuda. Por la mañana fueron las cacerías (venationes); los gladiadores luchan por la tarde. Hay que elegir las parejas, revisar las armas y dirigir el espectáculo.'],
    ['Marco Pomponio, cuestor', 'Ve a la sala de armas (armamentarium), junto a la Porta Triumphalis, al oeste. Baja por el podio hasta el pasillo de la puerta. Allí te espera el lanista.'],
  ], () => { Q.step = 1; setObj('Habla con el lanista en la sala de armas (oeste)', NPC_LAN); });
  else if (Q.step === 5) finish();
  else talkSeq([['Marco Pomponio, cuestor', 'El pueblo espera. ' + Q.obj + '.']]);
}

// ---------- Paso 1: el lanista y las parejas ----------
function talkLanista() {
  if (Q.step !== 1) return talkSeq([['Lanista', Q.step < 1 ? 'Hoy hay munus. Si el cuestor te envía, vuelve.' : 'Mis hombres están listos. ' + Q.obj + '.']]);
  Q.pairs = [];
  talkSeq([['Lanista', 'Salve. En Roma las grandes escuelas pertenecen al emperador; yo dirijo esta familia gladiatoria del Ludus Magnus. Elige tres parejas (paria). La regla: armaduras distintas y equilibradas, uno pesado contra uno ágil.']], () => choosePair());
}
function choosePair() {
  const k = Q.pairs.length + 1, opts = shuffle([...PAIRS_OK.filter(p => !Q.pairs.some(q => q[0] === p[0])), ...PAIRS_BAD]).slice(0, 5);
  if (!opts.some(o => PAIRS_OK.includes(o))) opts[0] = PAIRS_OK.find(p => !Q.pairs.includes(p));
  showLine('Lanista', `Pareja ${k} de 3. ¿Quién lucha contra quién?`, opts.map(o => ({ t: pname(o[0]), f: () => {
    if (PAIRS_BAD.includes(o)) talkSeq([['Lanista', o[1]]], choosePair);
    else { Q.pairs.push(o); talkSeq([['Lanista', o[1]]], () => Q.pairs.length < 3 ? choosePair() : pairsDone()); }
  } })));
}
function pairsDone() {
  const cx = AC.x, cy = AC.y, names = shuffle(NAMES);
  Q.glad.forEach(g => g.hidden = true); Q.glad = [];
  Q.pairs.forEach((p, i) => p[0].forEach((g, j) => { const n = spawn(L.gladiator(g), cx - AOX + 6 + i * 3.2, cy + (j ? 3 : -1), { face: 2, name: names[i * 2 + j] + ' (' + GT[g] + ')' }); n.gname = names[i * 2 + j]; n.gt = g; Q.glad.push(n); }));
  talkSeq([['Lanista', 'Buena elección. Ahora ve a la arena: el árbitro hará la probatio armorum, la revisión de armas ante el editor.']], () => { Q.step = 2; setObj('Ve a la arena y habla con el árbitro (summa rudis)', NPC_REF); });
}

// ---------- Paso 2: probatio armorum ----------
function talkReferee() {
  if (Q.step !== 2) return talkSeq([['Summa rudis', Q.step < 2 ? 'Soy el árbitro principal. Llevo túnica blanca con franjas y una vara (rudis) para separar a los luchadores.' : 'Que siga el espectáculo. ' + Q.obj + '.']]);
  Q.quiz = 0;
  talkSeq([['Summa rudis', 'Antes de luchar se revisan las armas: tienen que estar afiladas y ser las de cada tipo de gladiador. A veces el propio emperador comprobaba el filo. Ayúdame.']], quiz);
}
function quiz() {
  if (Q.quiz >= Q.pairs.length) return talkSeq([['Summa rudis', 'Todo en orden. Que suene la música: habla con los músicos junto al muro sur de la arena.']], () => { Q.step = 3; setObj('Habla con los músicos (suroeste de la arena)', NPC_MUS); });
  const g = Q.pairs[Q.quiz][0][Q.quiz % 2 ? 1 : 0], wrong = shuffle(Object.keys(GEAR).filter(k => k !== g)).slice(0, 2), opts = shuffle([g, ...wrong]);
  showLine('Summa rudis', `¿Qué equipo debe llevar el ${GT[g]}?`, opts.map(k => ({ t: GEAR[k], f: () => {
    if (k === g) { Q.quiz++; toast('¡Correcto!'); quiz(); }
    else talkSeq([['Summa rudis', `No: eso es del ${GT[k]}. Míralo otra vez.`]], quiz);
  } })));
}

// ---------- Paso 3: música y pompa ----------
function talkMusic() {
  if (Q.step !== 3) return talkSeq([['Cornicen', 'Tocamos la tuba, el cuerno (cornu) y el órgano hidráulico. La música acompaña cada combate.']]);
  showLine('Cornicen', 'Cuando des la orden tocaremos para la pompa: el desfile de los gladiadores ante el editor.', [{ t: '¡Que empiece la pompa!', f: startPompa }]);
}
function startPompa() {
  const cx = AC.x, cy = AC.y; Q.step = 4; setObj('Observa la pompa desde la arena');
  toast('🎺 ¡Suena la tuba! Entra la pompa');
  Q.glad.forEach((n, i) => {
    const lx = cx - 12 + i * 4.8, ly = cy + ARY - 6;
    setTimeout(() => moveTo(n, [[cx - ARX + 3, cy], [cx - 24, cy + 14], [lx, ly]], m => { m.face = 0; m.act = 'both'; if (i === Q.glad.length - 1) setTimeout(afterPompa, 2500); }, 0), i * 700);
  });
  talkSeq([['Dato', 'Un mito: la frase «Ave, César, los que van a morir te saludan» aparece una sola vez en las fuentes, en una batalla naval de Claudio. No era un saludo habitual de los gladiadores.']]);
}
function afterPompa() {
  const cx = AC.x, cy = AC.y;
  Q.glad.forEach((n, i) => { n.act = null; moveTo(n, [[cx - 24, cy + 4], [cx - ARX + 2, cy], [cx - AOX + 6 + (i >> 1) * 3.2, cy + (i % 2 ? 3 : -1)]], m => m.face = 2); });
  Q.fi = 0; setTimeout(nextFight, 5000);
}

// ---------- Paso 4: combates ----------
function nextFight() {
  if (Q.fi >= Q.pairs.length) { Q.step = 5; setObj('Vuelve con el cuestor en el pulvinar (palco sur)', NPC_ED); toast('Terminaron los combates'); return; }
  const cx = AC.x, cy = AC.y, a = Q.glad[Q.fi * 2], b = Q.glad[Q.fi * 2 + 1];
  setObj(`Combate ${Q.fi + 1}: ${a.gname} contra ${b.gname}`);
  toast(`Combate ${Q.fi + 1}: ${pname(Q.pairs[Q.fi][0])}`);
  let ready = 0; const go = () => { if (++ready === 2) { Q.fight = { a, b, t: 0, cx, cy }; a.act = b.act = 'swing'; } };
  moveTo(a, [[cx - ARX + 2, cy], [cx - 2.2, cy]], go, 2); moveTo(b, [[cx - ARX + 2, cy + 1], [cx + 2.2, cy]], go, 1);
  moveTo(NPC_REF, [[cx, cy - 3]], null, 0);
}
function fightUpdate(dt) {
  const F = Q.fight; if (!F) return; F.t += dt;
  const s = Math.sin(F.t * 1.7), c2 = Math.cos(F.t * 1.3);
  F.a.x = F.cx - 2.2 + s * .8; F.a.y = F.cy + c2 * .6; F.b.x = F.cx + 2.2 + s * .8; F.b.y = F.cy - c2 * .6;
  if (F.t > 8 && !F.done) { F.done = true; F.a.act = F.b.act = null; resolveFight(F); }
}
function resolveFight(F) {
  const draw = Math.random() < .2, aw = Math.random() < .5, W2 = aw ? F.a : F.b, Lz = aw ? F.b : F.a, mitte = Math.random() < .65;
  const exitW = n => moveTo(n, [[AC.x - ARX + 2, AC.y], [AC.x - AOX + 8, AC.y + 5]], m => m.face = 2);
  const end = () => { Q.fight = null; Q.fi++; moveTo(NPC_REF, [[AC.x + 3, AC.y + 9]], null, 0); setTimeout(nextFight, 3000); };
  if (draw) {
    Q.favor += 2; Q.spared++;
    return talkSeq([['Combate ' + (Q.fi + 1), `Tras un largo combate ninguno cede. El cuestor declara «stantes missi»: ${F.a.gname} y ${F.b.gname} salen de pie y con honor, sin vencedor. El público aplaude.`]], () => { exitW(F.a); exitW(F.b); end(); });
  }
  Lz.act = 'sit';
  showLine('Combate ' + (Q.fi + 1), `${Lz.gname} cae, suelta el escudo y levanta un dedo: pide la missio (clemencia). La multitud grita «${mitte ? '¡Mitte! (¡déjalo ir!)' : '¡Iugula! (¡mátalo!)'}». El cuestor te mira. ¿Qué le aconsejas?`, [
    { t: 'Conceder la missio: que viva', f: () => { Q.favor += mitte ? 2 : -1; Q.spared++; talkSeq([['Combate ' + (Q.fi + 1), `El cuestor concede la missio. ${Lz.gname} luchó con valor y saldrá vivo. ${mitte ? 'El público lo celebra.' : 'Parte del público silba, pero el lanista te lo agradece: un gladiador vivo vuelve a luchar.'}`], ['Dato', 'En los siglos I y II la mayoría de los combates terminaban sin muerte: los gladiadores entrenados costaban mucho dinero.']], () => { Lz.act = null; W2.o = { ...W2.o, item: 'palm' }; exitW(Lz); exitW(W2); toast(`🌿 ${W2.gname} recibe la palma`); end(); }); } },
    { t: 'Negar la missio', f: () => { Q.favor += mitte ? -2 : 1; Q.deaths++; talkSeq([['Combate ' + (Q.fi + 1), `El cuestor niega la missio. Los asistentes retiran a ${Lz.gname} por la Porta Libitinensis, hacia el spoliarium. ${mitte ? 'El público, que pedía clemencia, abuchea.' : ''}`], ['Dato', 'Si un gladiador alquilado moría, el editor debía pagar al lanista muchas veces más que el alquiler. Por eso negar la missio era caro.']], () => { Lz.act = null; moveTo(Lz, [[AC.x + ARX - 2, AC.y], [AC.x + AOX - 8, AC.y]], m => m.hidden = true); W2.o = { ...W2.o, item: 'palm' }; exitW(W2); toast(`🌿 ${W2.gname} recibe la palma`); end(); }); } },
  ]);
}

// ---------- Paso 5: balance ----------
function finish() {
  const f = Q.favor, verdict = f >= 4 ? '¡La plebe te aclama! Tu nombre se escribirá en las paredes junto a los anuncios de juegos.' : f >= 1 ? 'El público se va contento. Un buen munus.' : 'El público se va descontento: tus decisiones no fueron las que pedía la multitud.';
  talkSeq([
    ['Marco Pomponio, cuestor', `Resultado: ${Q.spared} gladiador(es) salvado(s) y ${Q.deaths} muerto(s). ${verdict}`],
    ['Marco Pomponio, cuestor', Q.deaths ? `Tendré que compensar al lanista por ${Q.deaths} gladiador(es) perdido(s). Un munus generoso con la missio sale más barato.` : 'No perdimos a ningún gladiador: el lanista está feliz y mi bolsa también.'],
  ], () => showLine('Marco Pomponio, cuestor', '¿Organizamos otro munus?', [
    { t: 'Sí, otro munus', f: () => { Q.step = 1; Q.favor = Q.deaths = Q.spared = 0; setObj('Habla con el lanista en la sala de armas (oeste)', NPC_LAN); } },
    { t: 'Ahora no', f: () => { Q.step = 6; setObj(''); } },
  ]));
}

// ---------- Integración con el bucle ----------
function nearestTalker() { let best = null, bd = 4.2; for (const n of NPCS) if (n.talk && !n.hidden) { const d = Math.hypot(n.x - player.x, n.y - player.y); if (d < bd) { bd = d; best = n; } } return best; }
function interact() { if (D.open) return nextLine(); const n = nearestTalker(); if (n) { n.face = Math.abs(player.x - n.x) > Math.abs(player.y - n.y) ? (player.x < n.x ? 1 : 2) : (player.y < n.y ? 3 : 0); n.talk(); } }
$('act').addEventListener('click', e => { e.stopPropagation(); interact(); });
function questDraw() {
  const n = Q.target; if (!n || n.hidden || !NPCS.includes(n)) return;
  const y = n.y - 2.6 + Math.sin(TM * 4) * .15; fc(n.x, y, .55, '#ffd400'); ctx.strokeStyle = '#7a2a14'; ctx.lineWidth = .1; ctx.stroke(); dkText('!', n.x, y + .35, 1, '#7a2a14');
}

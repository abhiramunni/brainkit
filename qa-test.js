/* BrainKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 5 Dec 2026, node):
   - Scoring: scoreMemory(6 moves, 10s)=100; (10,20)=84; (20,60)=40 (floor).
     scoreStroop(10 correct, 10s)=100; (8,20)=75; (0,100)=0.
     scoreReaction(180ms)=100; (200)=95; (580)=0; (100)=100 (clamped).
     scoreSequence(0)=0; (4)=60; (7)=100.
   - Seeded day 2026-12-04 total: 88+80+86+60 = 314.
   - Streak from seeds (29 Nov–4 Dec, today not played): 6 days.
   - Total bands: 0 "Not started yet", <160 "Warming up", <240 "Getting sharper",
     <320 "Sharp today", >=320 "Razor sharp".
   - index.html (local) holds exactly 2 data:image/webp;base64 URIs;
     index-publish.html holds 0 and references brainkit-hero.webp +
     brainkit-flatlay.webp by filename.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const pubHtml = fs.readFileSync(__dirname + '/index-publish.html', 'utf8');
const localHtml = fs.readFileSync(__dirname + '/index.html', 'utf8');
let pass = 0, fail = 0;
function ok(cond, label) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + label); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => {
    const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
    if (/getContext|canvas/i.test(msg)) return;
    errors.push('jsdomError: ' + msg);
  });
  vc.on('error', e => errors.push('console.error: ' + e));

  const dom = new JSDOM(pubHtml, {
    url: 'https://example.com/',
    runScripts: 'dangerously',
    virtualConsole: vc,
    beforeParse(window) {
      window.confirm = () => true;
      window.prompt = () => null;
      if (window.Element && window.Element.prototype) {
        window.Element.prototype.scrollIntoView = function () {};
      }
      window.navigator.clipboard = { writeText: (t) => { window.__copied = t; return Promise.resolve(); } };
    }
  });
  const { window } = dom;
  const { document } = window;
  const q = s => document.querySelector(s);
  const qa = s => Array.from(document.querySelectorAll(s));
  const BK = window.BrainKit;
  await sleep(50);

  /* ---- static checks ---- */
  ok(/data:image\/webp;base64/.test(localHtml), 'local index.html has data URIs');
  ok((localHtml.match(/data:image\/webp;base64/g) || []).length === 2, 'local index.html has exactly 2 data URIs');
  ok(!/data:image\/webp;base64/.test(pubHtml), 'publish html has 0 data URIs');
  ok(pubHtml.indexOf('brainkit-hero.webp') >= 0, 'publish html references hero webp');
  ok(pubHtml.indexOf('brainkit-flatlay.webp') >= 0, 'publish html references flatlay webp');
  ok(!/__HERO__|__FLATLAY__/.test(pubHtml), 'no placeholder tokens left');
  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(pubHtml), 'no pictographic emoji in publish html');
  ok(!/lorem ipsum/i.test(pubHtml), 'no lorem ipsum');

  /* ---- pure scoring ---- */
  ok(BK.scoreMemory(6, 10) === 100, 'scoreMemory(6,10)=100, got ' + BK.scoreMemory(6, 10));
  ok(BK.scoreMemory(10, 20) === 84, 'scoreMemory(10,20)=84, got ' + BK.scoreMemory(10, 20));
  ok(BK.scoreMemory(20, 60) === 40, 'scoreMemory(20,60)=40 floor, got ' + BK.scoreMemory(20, 60));
  ok(BK.scoreStroop(10, 10) === 100, 'scoreStroop(10,10)=100');
  ok(BK.scoreStroop(8, 20) === 75, 'scoreStroop(8,20)=75, got ' + BK.scoreStroop(8, 20));
  ok(BK.scoreStroop(0, 100) === 0, 'scoreStroop(0,100)=0');
  ok(BK.scoreReaction(180) === 100, 'scoreReaction(180)=100');
  ok(BK.scoreReaction(200) === 95, 'scoreReaction(200)=95, got ' + BK.scoreReaction(200));
  ok(BK.scoreReaction(580) === 0, 'scoreReaction(580)=0');
  ok(BK.scoreReaction(100) === 100, 'scoreReaction(100)=100 clamped');
  ok(BK.scoreSequence(0) === 0, 'scoreSequence(0)=0');
  ok(BK.scoreSequence(4) === 60, 'scoreSequence(4)=60');
  ok(BK.scoreSequence(7) === 100, 'scoreSequence(7)=100');
  ok(BK.totalOf({ memory: 88, stroop: 80, reaction: 86, sequence: 60 }) === 314, 'seed day 2026-12-04 totals 314');
  ok(BK.totalLabel(0)[0] === 'Not started yet', 'totalLabel(0)');
  ok(BK.totalLabel(100)[0] === 'Warming up', 'totalLabel(100)');
  ok(BK.totalLabel(200)[0] === 'Getting sharper', 'totalLabel(200)');
  ok(BK.totalLabel(300)[0] === 'Sharp today', 'totalLabel(300)');
  ok(BK.totalLabel(350)[0] === 'Razor sharp', 'totalLabel(350)');
  ok(BK.streak() === 6, 'streak is 6 from seeds, got ' + BK.streak());

  /* ---- intro & hero ---- */
  ok(q('#intro') !== null, 'intro overlay exists');
  ok(q('#todayTotal').textContent === '0', 'today total starts 0');
  ok(q('#todayCount').textContent.indexOf('0 of 4') === 0, 'today count 0 of 4');
  ok(q('#streakNum').textContent === '6', 'streak badge shows 6');
  q('#introSkip').click();
  ok(q('#intro').classList.contains('done'), 'intro skip hides intro');
  ok(qa('#gameCards .gcard').length === 4, '4 game cards render');
  ok(qa('#weekStrip .day').length === 7, '7-day strip renders');
  ok(qa('#bestGrid .besttile').length === 4, '4 best tiles render');
  ok(qa('#guideGrid .guide').length === 6, '6 guides render');
  ok(q('#dayDetail').textContent.indexOf('no workout') >= 0, 'today has no workout yet in day detail');

  /* ---- Memory Match: play a full game ---- */
  BK.openGame('memory', false);
  ok(q('#stage').classList.contains('open'), 'stage opens for memory');
  ok(qa('.memcard').length === 12, '12 memory cards');
  const todayISO = new Date().toISOString().slice(0, 10); // only for logging, not asserted
  // click one matching pair
  const cards = qa('.memcard');
  const firstSym = cards[0].getAttribute('data-sym');
  const pair = cards.filter(c => c.getAttribute('data-sym') === firstSym);
  ok(pair.length === 2, 'each symbol has exactly 2 cards');
  pair[0].click(); pair[1].click();
  await sleep(60);
  ok(BK._debug.mem().matched === 2, 'matching pair stays matched, got ' + BK._debug.mem().matched);
  ok(BK._debug.mem().moves === 1, 'one move after first pair');
  // click two non-matching cards -> flip back after 800ms
  let a = qa('.memcard').find(c => !c.classList.contains('matched'));
  let b = qa('.memcard').find(c => !c.classList.contains('matched') && c.getAttribute('data-sym') !== a.getAttribute('data-sym'));
  a.click(); b.click();
  await sleep(60);
  ok(BK._debug.mem().flipped.length === 2, 'two non-matching cards stay up briefly');
  await sleep(900);
  ok(BK._debug.mem().flipped.length === 0, 'non-matching cards flip back');
  // finish the game by clearing remaining pairs
  let guard = 0;
  while (BK._debug.mem().matched < 12 && guard++ < 40) {
    const open = qa('.memcard').filter(c => !c.classList.contains('matched'));
    if (!open.length) break;
    const sym = open[0].getAttribute('data-sym');
    const pr = open.filter(c => c.getAttribute('data-sym') === sym);
    pr[0].click(); pr[1].click();
    await sleep(60);
  }
  await sleep(100);
  ok(BK._debug.mem().matched === 12, 'board cleared, matched=12');
  ok(q('.scorenum') !== null, 'memory result shows score number');
  const memScore = BK.state.workouts[new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0') + '-' + String(new Date().getDate()).padStart(2, '0')];
  ok(memScore && typeof memScore.memory === 'number' && memScore.memory >= 40 && memScore.memory <= 100, 'memory score recorded today: ' + (memScore && memScore.memory));
  ok(q('#todayCount').textContent.indexOf('1 of 4') === 0, 'today count now 1 of 4');
  BK.closeStage();
  ok(!q('#stage').classList.contains('open'), 'stage closes');

  /* ---- Stroop: answer all 10 rounds correctly ---- */
  BK.openGame('stroop', false);
  ok(q('.bigword') !== null, 'stroop word shows');
  for (let r = 0; r < 10; r++) {
    const ink = BK._debug.stroop().current.ink;
    const btn = document.querySelector('[data-col="' + ink + '"]');
    ok(!!btn, 'stroop answer button for ' + ink + ' exists (round ' + (r + 1) + ')');
    btn.click();
    await sleep(10);
  }
  await sleep(60);
  ok(q('.scorenum') !== null, 'stroop result shows');
  ok(/10 of 10 right/.test(q('#stageBody').textContent), 'stroop result says 10 of 10 right');
  ok(BK.state.workouts[Object.keys(BK.state.workouts).pop()].stroop >= 90, 'stroop score recorded >=90');

  /* ---- Reaction: foul then 5 good taps ---- */
  BK.openGame('reaction', false);
  ok(q('#reactArm') !== null, 'reaction arm button shows');
  q('#reactArm').click();
  await sleep(30);
  ok(BK._debug.react().phase === 'wait', 'reaction phase is wait after arming');
  q('#reactPad').click(); // too early
  await sleep(30);
  ok(BK._debug.react().phase === 'foul', 'early tap is a foul');
  ok(BK._debug.react().fouls === 1, 'fouls counted');
  q('#reactArm').click();
  await sleep(30);
  BK._debug.reactGo();
  ok(BK._debug.react().phase === 'go', 'debug forces green phase');
  q('#reactPad').click();
  await sleep(30);
  ok(BK._debug.react().times.length === 1, 'one reaction time recorded');
  for (let r = 0; r < 4; r++) {
    q('#reactArm').click();
    await sleep(20);
    BK._debug.reactGo();
    q('#reactPad').click();
    await sleep(20);
  }
  await sleep(60);
  ok(q('.scorenum') !== null, 'reaction result shows');
  ok(/Average reaction/.test(q('#stageBody').textContent), 'reaction result shows average ms');

  /* ---- Sequence: 2 levels then a wrong tap ---- */
  BK.openGame('sequence', false);
  ok(qa('.pad').length === 9, '9 sequence pads');
  BK._debug.seqSet([0, 1, 2]);
  document.querySelector('.pad[data-pad="0"]').click();
  document.querySelector('.pad[data-pad="1"]').click();
  document.querySelector('.pad[data-pad="2"]').click();
  await sleep(60);
  ok(BK._debug.seq().successes === 1, 'sequence level 1 cleared, got ' + BK._debug.seq().successes);
  BK._debug.seqSet([3, 4, 5, 6]);
  [3, 4, 5, 6].forEach(n => document.querySelector('.pad[data-pad="' + n + '"]').click());
  await sleep(60);
  ok(BK._debug.seq().successes === 2, 'sequence level 2 cleared');
  BK._debug.seqSet([7, 8]);
  document.querySelector('.pad[data-pad="7"]').click();
  document.querySelector('.pad[data-pad="0"]').click(); // wrong
  await sleep(80);
  ok(q('.scorenum') !== null, 'sequence result shows after wrong tap');
  ok(/2 levels/.test(q('#stageBody').textContent), 'sequence result says 2 levels');
  ok(q('#todayCount').textContent.indexOf('4 of 4') === 0, 'all 4 games done today, got: ' + q('#todayCount').textContent);
  ok(q('#streakNum').textContent === '7', 'streak is 7 after today, got ' + q('#streakNum').textContent);

  /* ---- strip detail ---- */
  const dec4 = document.querySelector('[data-day="2026-12-04"]');
  ok(!!dec4, 'seed day 2026-12-04 exists in strip');
  dec4.click();
  ok(q('#dayDetail').textContent.indexOf('314') >= 0, 'day detail shows 314 for 4 Dec');

  /* ---- copy summary ---- */
  q('#copySummary').click();
  await sleep(30);
  ok(window.__copied && window.__copied.indexOf('BrainKit') === 0, 'copy summary writes clipboard text');

  /* ---- remove samples, then erase-all ---- */
  q('#removeSamples').click();
  ok(BK.state.samples === false, 'samples flag cleared');
  ok(!BK.state.workouts['2026-12-04'], 'seed day removed');
  ok(BK.streak() === 1, 'streak is 1 after samples removed (only today), got ' + BK.streak());
  const eraseBtn = q('#eraseAll');
  eraseBtn.click();
  ok(eraseBtn.textContent.indexOf('Tap again') === 0, 'erase-all arms on first tap');
  eraseBtn.click();
  ok(Object.keys(BK.state.workouts).length === 0, 'erase-all wipes workouts');
  ok(BK.state.best.memory === 0, 'erase-all resets bests');
  ok(q('#todayTotal').textContent === '0', 'hero resets to 0 after erase');

  /* ---- coach (fresh state would show it; here seen=true after erase) ---- */
  ok(q('#coach') !== null, 'coach element exists');

  /* ---- no uncaught js errors ---- */
  ok(errors.length === 0, 'zero jsdom/console errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  ok(!/undefined/.test(document.body.textContent), 'no literal "undefined" in rendered text');

  console.log('QA: ' + pass + ' passed, ' + fail + ' failed');
  if (fail > 0) process.exitCode = 1;
}

main().catch(e => { console.error('QA harness error:', e); process.exitCode = 1; });

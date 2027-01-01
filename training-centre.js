// Five-round training sets. Stat ownership and saving stay in the collection.
(() => {
  'use strict';

  const drills = {
    hp: ['Pulse Control', 'Hold to move right and release to move left. Keep the needle inside the moving band.'],
    attack: ['Impact Combo', 'Tap Strike when the shrinking ring meets the band. Time every hit in the combo.'],
    defence: ['Feint Guard', 'Ignore the feints. Once the attack locks, tap the lane with the solid shield.'],
    specialAttack: ['Shield Chain', 'Break shields from left to right. Each move lists the types it beats. Save a counter for every shield.'],
    specialDefence: ['Echo Ward', 'Memorise the symbols. When they disappear, follow the prompt to repeat them forwards or backwards.'],
    speed: ['Gate Rush', 'Start at the bottom. Tap the open lane in each row to race to the top.']
  };
  const tiers = [
    {name:'Standard', pass:3, rounds:[0,0,0,0,0]},
    {name:'Advanced', pass:3, rounds:[0,0,0,1,1]},
    {name:'Expert', pass:4, rounds:[1,1,1,1,1]},
    {name:'Master', pass:4, rounds:[1,1,1,2,2]}
  ];
  const tierFor = points => Math.min(3, Math.floor(points / 3));
  const nameFor = key => drills[key][0];
  const tierName = tier => tiers[tier].name;
  const medal = (score, tier) => score < tiers[tier].pass ? '' :
    score === 5 ? '🥇 Gold' : score === 4 ? '🥈 Silver' : '🥉 Bronze';

  // One personal best per monster, stat and difficulty. Only perfect times
  // break ties, so deliberately missing a round early never improves a record.
  function record(monster, key, tier) {
    const best = monster.trainingBests?.[key]?.[tier];
    if (!Number.isInteger(best?.score) || best.score < 1 || best.score > 5) return null;
    return best;
  }

  function recordLabel(monster, key, tier) {
    const best = record(monster, key, tier);
    if (!best) return 'No personal best yet';
    const time = best.score === 5 && Number.isSafeInteger(best.ms) && best.ms > 0
      ? ' · ' + (best.ms / 1000).toFixed(2) + ' s' : '';
    const award = medal(best.score, tier);
    return (award ? award + ' · ' : '') + 'Best ' + best.score + '/5' + time;
  }

  function evaluate(monster, key, tier, rounds, ms) {
    const score = rounds.filter(Boolean).length;
    const passed = score >= tiers[tier].pass;
    const credits = passed ? (score === 5 ? 3 : 2) : 0;
    const old = record(monster, key, tier);
    const newBest = score > (old?.score || 0) || (score === 5 && old?.score === 5 &&
      (!Number.isSafeInteger(old.ms) || old.ms <= 0 || ms < old.ms));
    return {score, passed, credits, newBest, award:medal(score, tier)};
  }

  // Spending the final point opens every difficulty for records, even for a
  // stat left at zero. Earlier personal bests also survive recalibration.
  function recordUnlocked(monster, key, tier, allocation) {
    return Number.isInteger(tier) && tier >= 0 && tier < tiers.length &&
      (tier <= tierFor(allocation[key]) || !!record(monster, key, tier) ||
       Object.values(allocation).reduce((sum, points) => sum + points, 0) === 30);
  }

  function records(monster, allocation, disabled, onReplay, pointsExhausted = false) {
    const group = document.createElement('details');
    group.className = 'training-records';
    const summary = document.createElement('summary');
    group.append(summary);
    let count = 0;
    for (const key of Object.keys(drills)) {
      const heading = document.createElement('strong');
      heading.textContent = nameFor(key);
      group.append(heading);
      for (let tier = 0; tier < tiers.length; tier++) {
        const best = record(monster, key, tier);
        if (best && medal(best.score, tier)) count++;
        if (!recordUnlocked(monster, key, tier, allocation)) continue;
        const row = document.createElement('div');
        const label = document.createElement('span');
        label.textContent = tierName(tier) + ' · ' + recordLabel(monster, key, tier);
        row.append(label);
        // The last available point can unlock a new tier with no record yet.
        if (pointsExhausted || tier !== tierFor(allocation[key]) || allocation[key] === 10 || best) {
          const replay = document.createElement('button');
          replay.type = 'button';
          replay.disabled = disabled;
          replay.textContent = 'Replay';
          replay.dataset.replay = key + '-' + tier;
          replay.setAttribute('aria-label','Replay ' + nameFor(key) + ' · ' + tierName(tier) + ' for records only');
          replay.onclick = () => onReplay(key, tier);
          row.append(replay);
        }
        group.append(row);
      }
    }
    summary.textContent = 'Personal bests & medals · ' + count + '/24';
    const help = document.createElement('p');
    help.textContent = 'At 30/30 points, all 24 challenges open for records only. Replays never use points or earn credits. Score 3/5 for bronze on Standard or Advanced, 4/5 for silver on any tier and 5/5 for gold. Perfect sets track your fastest time.';
    summary.after(help);
    return group;
  }

  let closeActive;
  function close() { closeActive?.(); }

  function open({key, monster, tier, stat, progress, required, replay, portrait, beats, settle, leave, again}) {
    close();
    const rules = tiers[tier];
    const dialog = document.createElement('dialog');
    dialog.id = 'trainingChallenge';
    dialog.setAttribute('aria-labelledby','trainingDrillName');
    dialog.innerHTML = [
      '<header><div class="sbactor" aria-hidden="true"><canvas hidden></canvas></div>',
      '<div class="sbtitle"><div class="sbeyebrow"></div><h2 id="trainingDrillName"></h2><div class="sbwho"></div></div>',
      '<button class="sbclose" type="button" aria-label="Exit training">×</button></header>',
      '<div class="sbhud"><span class="sbrd"></span><div class="sbdots"></div></div>',
      '<div class="sbtrack"><div class="sbfill"></div></div>',
      '<div class="sbstage"></div><div class="sbnote" role="status"></div><div class="sbpad"></div>'
    ].join('');
    const find = name => dialog.querySelector('.sb' + name);
    const stage = find('stage'), pad = find('pad'), note = find('note'), fill = find('fill');
    find('actor').append(portrait);
    find('eyebrow').textContent = stat + ' · ' + rules.name;
    dialog.querySelector('h2').textContent = nameFor(key);
    find('who').textContent = (monster.nickname || monster.name) + ' · Lv. ' + monster.level;
    document.body.append(dialog);
    const rounds = [], used = new Set();
    let frameId, epoch = 0, playing = false, elapsed = 0, disposed = false;
    let actor;
    function pose(name) { actor?.play(name); }
    function stop() {
      playing = false;
      epoch++;
      cancelAnimationFrame(frameId);
    }
    function dispose() {
      if (disposed) return;
      disposed = true;
      closeActive = null;
      stop();
      document.removeEventListener('visibilitychange', visibility);
      actor?.destroy();
      if (dialog.open) dialog.close();
      dialog.remove();
    }
    function exit() {
      if (disposed) return;
      dispose();
      leave();
    }
    function visibility() {
      if (document.hidden && playing) {
        stop();
        stage.replaceChildren();
        message('Training paused. Restart this round when ready.');
        actions(action('Restart round', play));
      }
    }
    closeActive = dispose;
    find('close').onclick = exit;
    dialog.oncancel = event => { event.preventDefault(); exit(); };
    dialog.onclose = exit;
    document.addEventListener('visibilitychange', visibility);

    function action(label, fn, secondary = false) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      if (secondary) btn.className = 'sbsecondary';
      // A pointerdown on a reflex control may deliver its later click here.
      let fresh = false;
      btn.onpointerdown = () => { fresh = true; };
      btn.onkeydown = e => { if (e.repeat) e.preventDefault(); };
      btn.onclick = e => {
        if (disposed || !btn.isConnected || (e.detail > 0 && !fresh)) return;
        fn();
      };
      return btn;
    }

    function actions(...buttons) {
      pad.className = 'sbpad';
      pad.replaceChildren(...buttons);
      buttons[0]?.focus({preventScroll:true});
    }

    function message(text, state = '') {
      note.textContent = text;
      note.dataset.state = state;
    }
    function line(text, className = 'sbsub') {
      const div = document.createElement('div');
      div.className = className;
      div.textContent = text;
      return div;
    }
    function hud(text) {
      find('rd').textContent = text;
      const dots = rules.rounds.map((_,i) => {
        const pass = rounds[i];
        const dot = document.createElement('span');
        dot.dataset.state = pass === undefined ? (playing && i === rounds.length ? 'active' : '') : pass ? 'pass' : 'miss';
        dot.textContent = pass === undefined ? i+1 : pass ? '✓' : '×';
        dot.setAttribute('aria-label','Round ' + (i+1) + (pass === undefined ? '' : pass ? ' passed' : ' missed'));
        return dot;
      });
      find('dots').replaceChildren(...dots);
    }
    function bar(fraction) {
      fill.style.transform = 'scaleX(' + Math.min(1,Math.max(0,fraction)) + ')';
    }

    function finish(feedback) {
      const ms = Math.max(1,Math.round(elapsed));
      const result = evaluate(monster,key,tier,rounds,ms);
      const saved = settle(result,ms);
      pose(result.passed ? 'victory' : 'defeat');
      hud(result.score === 5 ? 'Perfect set' : result.passed ? 'Set passed' : 'Set missed');
      bar(result.score / 5);
      const box = document.createElement('div');
      box.append(line(result.score + ' / 5','sbtotal'));
      if (result.award) box.append(line(result.award,'sbaward'));
      if (!saved) {
        box.append(line('Result not saved. Check your collection and storage.','sbwarning'));
      } else {
        box.append(line(saved.detail,'sbdetail'));
        if (result.newBest) box.append(line('New personal best' + (result.score === 5 ? ' · ' + (ms/1000).toFixed(2) + ' s' : ''),'sbrecord'));
        else box.append(line(recordLabel(monster,key,tier)));
      }
      stage.replaceChildren(box);
      message(feedback);
      const buttons = [action('Training Centre',exit,true)];
      if (saved?.canRetry) buttons.unshift(action(replay ? 'Replay' : 'Train again', () => {
        dispose();
        again();
      }));
      actions(...buttons);
    }

    function play() {
      if (playing || disposed || document.hidden) return;
      playing = true;
      const token = ++epoch, i = rounds.length, d = rules.rounds[i];
      const valid = () => token === epoch && dialog.open && !disposed && !document.hidden;
      stage.replaceChildren();
      actions();
      hud('Round ' + (i+1) + '/5' + (d === 2 ? ' · Master' : '') + ' · Pass ' + rules.pass);
      message('');
      pose('idle');
      bar(1);
      const started = performance.now();
      function frame(draw) {
        function tick(now) {
          if (!valid()) return;
          draw(Math.max(0, now - started));
          if (valid()) frameId = requestAnimationFrame(tick);
        }
        frameId = requestAnimationFrame(tick);
      }
      function done(ok, feedback) {
        if (!valid()) return;
        elapsed += performance.now() - started;
        stop();
        rounds.push(ok);
        if (rounds.length === 5) return finish(feedback);
        pose(ok && !['hp','defence','specialDefence'].includes(key) ? 'attack' : 'defend');
        hud(ok ? 'Round cleared' : 'Round missed');
        message(feedback, ok ? 'pass' : 'miss');
        actions(action('Next round',play));
      }
      window.ScanbornTrainingDrills.play(key,{i,d,stage,pad,valid,bar,frame,done,beats,used,note:message});
    }

    hud('Pass ' + rules.pass + ' of 5' + (tier === 3 ? ' · 2 Master rounds' : ''));
    const intro = document.createElement('div');
    intro.append(line(drills[key][1], 'sbinstructions'),line(recordLabel(monster,key,tier)));
    stage.replaceChildren(intro);
    message(replay ? 'Record attempt only. No practice credits or stat changes.' :
      progress + '/' + required + ' credits toward +1% · Pass +2 · Perfect +3');
    actions(action(replay ? 'Start replay' : 'Start set',play));
    dialog.showModal();
    actor = window.ScanbornStills?.training?.(dialog.querySelector('canvas'),monster);
    pad.firstChild.focus({preventScroll:true});
  }

  window.ScanbornTraining = Object.freeze({tierFor, tierName, nameFor, evaluate, records, recordLabel, recordUnlocked, open, close});
})();

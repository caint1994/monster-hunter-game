// One local round at a time. The Training Centre owns the clock, monster and saves.
(() => {
  'use strict';

  const random = count => Math.floor(Math.random() * count);
  const lanes = ['Left', 'Centre', 'Right'];
  const symbols = ['▲', '●', '◆', '✚'];
  const symbolNames = ['Triangle', 'Circle', 'Diamond', 'Cross'];

  function shuffled(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = random(i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function button(text, action, fast = false) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = text;
    node.onkeydown = e => {
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
    };
    if (fast && window.PointerEvent) {
      // Score reflexes on contact, ignoring the duplicate click after release.
      // Keyboard and assistive clicks have no preceding pointer event.
      node.onpointerdown = e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.preventDefault();
        action();
      };
      node.onclick = e => { if (e.detail === 0) action(); };
    } else {
      node.onclick = action;
    }
    return node;
  }

  function pulseControl(g) {
    const {d, stage, pad} = g;
    const warmup = 650, length = 4200, goal = [60, 66, 72][d];
    const half = [17, 14, 12][d], speed = [51, 60, 68][d], swing = [19, 19, 17][d];
    const period = [3.1, 2.4, 2][d] + [0, .16, .06, .21, .11][g.i];
    stage.innerHTML = `<div style="width:100%;padding:0 10px;box-sizing:border-box">
      <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--dim)">
        <span>Get ready</span><span>Goal ${goal}%</span>
      </div>
      <div style="position:relative;height:40px;border-radius:9px;margin:18px 0;background:var(--track)">
        <div style="position:absolute;inset-block:0;left:${50-half}%;width:${half*2}%;border-radius:7px;background:var(--hot)"></div>
        <div style="position:absolute;inset-block:-7px;left:50%;width:5px;border-radius:5px;transform:translateX(-50%);background:var(--ink);box-shadow:0 0 0 2px var(--surf)"></div>
      </div>
      <div style="font-size:15px;text-align:center">Time on target · —</div>
    </div>`;
    const [top, track, score] = stage.firstElementChild.children;
    const state = top.firstElementChild, [band, needle] = track.children;
    const hold = document.createElement('button');
    hold.type = 'button';
    hold.style.cssText = 'touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
    let held = false, pointer = null, previous = 0, x = 50, inside = 0;

    function press(on) {
      held = on;
      hold.textContent = on ? 'Holding · Release to go left' : 'Hold to move right';
      hold.setAttribute('aria-pressed', String(on));
    }
    press(false);
    hold.onpointerdown = e => {
      if (!g.valid() || !e.isPrimary || e.button !== 0 || pointer !== null) return;
      pointer = e.pointerId;
      hold.setPointerCapture(pointer);
      press(true);
    };
    hold.onpointerup = hold.onpointercancel = hold.onlostpointercapture = e => {
      if (pointer === e.pointerId) {
        pointer = null;
        press(false);
      }
    };
    hold.onkeydown = hold.onkeyup = e => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (!e.repeat && g.valid()) press(e.type === 'keydown');
    };
    hold.onblur = () => { pointer = null; press(false); };
    hold.oncontextmenu = e => e.preventDefault();
    pad.replaceChildren(hold);
    g.note('Keep the needle in the band. Release to move left.');
    g.frame(ms => {
      g.bar(1 - ms / (warmup + length));
      if (ms <= warmup) return;
      const t = Math.min(length, ms - warmup), dt = t - previous, s = t / 1000;
      previous = t;
      const phase = 2 * Math.PI * s / period + (d === 2 ? .20 * Math.sin(4.2 * s) : 0);
      const centre = 50 + swing * Math.sin(phase);
      x = Math.max(0, Math.min(100, x + (held ? 1 : -1) * speed * dt / 1000));
      const hit = Math.abs(x - centre) <= half;
      if (hit) inside += dt;
      const pct = Math.round(100 * inside / t);
      band.style.left = (centre - half) + '%';
      needle.style.left = x + '%';
      state.textContent = hit ? 'On target' : x < centre ? 'Hold to catch up' : 'Release to go left';
      state.style.color = hit ? 'var(--good)' : 'var(--bad)';
      score.textContent = 'Time on target · ' + pct + '%';
      if (t >= length) g.done(pct >= goal, pct + '% on target · Goal ' + goal + '%');
    });
  }

  function impactCombo(g) {
    const {stage, d} = g;
    const count = [2, 3, 3][d], windowMs = [350, 275, 225][d];
    const gaps = shuffled([0, 190, 380]);
    let hits = 0, begin = 0, target = 0, last = 0;
    stage.innerHTML = `<div style="position:relative;display:grid;place-items:center;height:160px">
      <svg role="img" aria-label="Shrinking ring and target band" style="width:160px;height:160px" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r="45" stroke="var(--track)" fill="none"/>
        <circle cx="80" cy="80" r="76" stroke-width="4" stroke="var(--hot)" fill="none"/>
      </svg>
      <strong style="position:absolute;font-size:13px">Ready</strong>
    </div>`;
    const [zone, marker] = stage.querySelectorAll('circle'), label = stage.querySelector('strong');
    function beginHit(time) {
      begin = time + 320;
      target = begin + (d === 0 ? 1100 : [0, 810, 700][d] + gaps[hits]);
      marker.setAttribute('r', 76);
      zone.setAttribute('stroke-width', 31 * windowMs / (target - begin));
      zone.setAttribute('stroke', 'var(--track)');
      g.note('Strike ' + (hits + 1) + ' of ' + count + ' · Tap when the rings overlap.');
    }
    beginHit(100);
    g.pad.replaceChildren(button('Strike', () => {
      if (!g.valid()) return;
      const delta = last - target;
      const offset = Math.round(Math.abs(delta)) + ' ms';
      if (Math.abs(delta) > windowMs / 2) {
        g.done(false, offset + (delta < 0 ? ' early. Wait for the band.' : ' late. Strike a little sooner.'));
        return;
      }
      label.textContent = 'Hit!';
      if (++hits === count) g.done(true, count + ' hits landed. Final strike ' + offset + ' from centre.');
      else beginHit(last);
    }, true));
    g.frame(t => {
      last = t;
      const progress = Math.max(0, (t - begin) / (target - begin));
      marker.setAttribute('r', Math.max(1, 76 - 31 * progress));
      if (t >= begin) {
        const inside = Math.abs(t - target) <= windowMs / 2;
        label.textContent = inside ? 'Strike!' : (hits + 1) + ' / ' + count;
        zone.setAttribute('stroke', inside ? 'var(--good)' : 'var(--track)');
      }
      g.bar(1 - progress / (1 + windowMs / 2 / (target - begin)));
      if (t > target + windowMs / 2) {
        label.textContent = 'Miss';
        g.done(false, 'Too late on strike ' + (hits + 1) + '. Tap as the rings meet.');
      }
    });
  }

  function feintGuard(g) {
    const feints = g.d + random(2), limit = [900, 620, 490][g.d];
    let pos = random(3), count = 0, lock = null, now = 0, next = 480 + random(370);
    function draw() {
      const locked = lock !== null;
      const style = locked ? 'color:var(--inverse);background:var(--hot)' :
        'border:2px dashed var(--gold);color:var(--gold)';
      const cells = lanes.map((lane, index) => `<div class="sbshield" style="${index === pos ? style : ''}">
        <div style="font-size:22px">${index === pos ? (locked ? '▼' : '?') : '·'}</div>${lane}</div>`);
      g.stage.innerHTML = `<div><div class="sbeyebrow" style="color:var(${locked ? '--good' : '--gold'})">
        ${locked ? 'Locked · Block now' : 'Wind-up · Wait'}</div><div class="sbchain">${cells.join('')}</div></div>`;
    }
    draw();
    g.note('Wait for the solid block. The attacker can switch lanes.');
    g.pad.replaceChildren(...lanes.map((label, lane) => button(label, () => {
      if (!g.valid()) return;
      if (lock === null) return g.done(false, 'Caught by a feint. Wait for the solid block.');
      const reaction = Math.round(now - lock);
      g.done(lane === pos, lane === pos ? 'Blocked in ' + reaction + ' ms.' : 'The attack locked on ' + lanes[pos] + '.');
    }, true)));
    g.frame(t => {
      now = t;
      if (lock === null && t >= next) {
        if (count++ < feints) {
          pos = (pos + 1 + random(2)) % 3;
          next = t + 200 + random(280);
        } else {
          if (random(2)) pos = (pos + 1 + random(2)) % 3;
          lock = t;
          g.note('Block the highlighted lane!');
        }
        draw();
      }
      if (lock !== null) {
        g.bar(1 - (t - lock) / limit);
        if (t - lock > limit) g.done(false, 'Too late. Block ' + lanes[pos] + ' within ' + limit + ' ms.');
      }
    });
  }

  // Build a chain from the active battle chart. Earlier moves cannot hit a
  // later shield, so working backwards gives exactly one solution. Harder
  // chains tempt the player to spend the next move one shield too early.
  function buildChain({d, beats, used}) {
    const types = Object.keys(beats);
    const length = d === 2 ? 3 : 2;
    const choiceCount = d === 0 ? 3 : 4;
    function extend(shields, solution) {
      if (shields.length === length) {
        const id = shields.join('|');
        if (used.has(id)) return;
        const decoys = types.filter(move => !shields.some(shield => beats[move].includes(shield)));
        if (decoys.length < choiceCount - length) return;
        used.add(id);
        const choices = solution.concat(shuffled(decoys).slice(0, choiceCount - length));
        return {shields, solution, choices: shuffled(choices)};
      }
      for (const move of shuffled(types)) {
        if (solution.includes(move)) continue;
        if (shields.length && beats[move].includes(shields.at(-1)) !== (d > 0)) continue;
        for (const shield of shuffled(beats[move])) {
          if (shields.includes(shield) || solution.some(m => beats[m].includes(shield))) continue;
          const result = extend([...shields, shield], [...solution, move]);
          if (result) return result;
        }
      }
    }
    return extend([], []);
  }

  function shieldChain(g) {
    const puzzle = buildChain(g);
    if (!puzzle) return g.done(false, 'No available shield chain. Please reload the game.');
    const {shields, choices, solution} = puzzle;
    const limit = [9500, 7500, 8500][g.d], answer = solution.join(' → ');
    let index = 0;
    function draw() {
      g.stage.innerHTML = `<div><div class="sbeyebrow">Shield order</div>
        <div class="sbchain"></div><div class="sbsub">One use per move</div></div>`;
      const chain = g.stage.querySelector('.sbchain');
      shields.forEach((shield, i) => {
        const tile = document.createElement('div');
        tile.className = 'sbshield' + (i === index ? ' active' : i < index ? ' cleared' : '');
        const state = document.createElement('small');
        state.textContent = i < index ? '✓ ' + solution[i] : i === index ? 'Target' : 'Next';
        tile.append(state, shield);
        if (i > 0) {
          const arrow = document.createElement('span');
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = '→';
          chain.append(arrow);
        }
        chain.append(tile);
      });
    }
    draw();
    g.pad.classList.add('sbtypes');
    g.note('Choose a counter. Save a move for each later shield.');
    const moves = choices.map(move => {
      const choice = button(move, () => {
        if (!g.valid() || choice.disabled) return;
        if (solution[index] !== move) {
          const reason = g.beats[move].includes(shields[index]) ?
            'Save ' + move + ' for ' + shields[solution.indexOf(move)] + '.' :
            move + ' misses ' + shields[index] + '.';
          g.done(false, reason + ' Try ' + answer + '.');
          return;
        }
        choice.disabled = true;
        index++;
        draw();
        if (index === shields.length) g.done(true, 'Shields broken with ' + answer + '.');
        else {
          g.note('Next target · ' + shields[index]);
          moves.find(node => !node.disabled)?.focus({preventScroll: true});
        }
      });
      const targets = document.createElement('small');
      targets.textContent = g.beats[move].join(' · ');
      choice.append(targets);
      return choice;
    });
    g.pad.replaceChildren(...moves);
    g.frame(t => {
      g.bar(1 - t / limit);
      if (t >= limit) g.done(false, 'Time up. Winning order · ' + answer + '.');
    });
  }

  function echoWard(g) {
    const length = [4, 5, 6][g.d];
    const displayMs = [3050, 2700, 2500][g.d], inputMs = [5700, 5100, 4900][g.d];
    const reverse = g.d === 2 || (g.d === 1 && g.i % 2 === 0);
    const name = reverse ? 'Reverse order' : 'Forward order';
    let sequence;
    // Keep at least three distinct symbols and avoid mirrored patterns.
    for (let attempt = 0; attempt < 16; attempt++) {
      const sample = Array.from({length}, () => random(4));
      if (new Set(sample).size >= 3 && sample.some((k, i) => k !== sample[length - 1 - i])) {
        sequence = sample;
        break;
      }
    }
    if (!sequence) sequence = [0, 1, 3, 2, 1, 0].slice(0, length);
    const order = reverse ? sequence.slice().reverse() : sequence;
    const recalled = [];
    let open = false;
    function draw(pattern, caption) {
      const cells = pattern.map(k => k < 0 ? '<span aria-label="Blank">·</span>' :
        '<span aria-label="' + symbolNames[k] + '">' + symbols[k] + '</span>');
      g.stage.innerHTML = `<div><div class="sbeyebrow">${caption}</div>
        <div class="sbsymbols">${cells.join('')}</div></div>`;
    }
    draw(sequence, 'Memorise · ' + name);
    g.note(reverse ? 'Read right to left once the symbols vanish.' : 'Repeat from left to right once the symbols vanish.');
    g.pad.classList.add('sbsympad');
    const options = symbols.map((symbol, i) => {
      const choice = button(symbol, () => {
        if (!g.valid() || !open) return;
        if (i !== order[recalled.length]) {
          draw(order, 'Correct sequence');
          g.done(false, 'Position ' + (recalled.length + 1) + ' needed ' + symbolNames[order[recalled.length]] + '.');
          return;
        }
        recalled.push(i);
        draw(recalled.concat(Array(length - recalled.length).fill(-1)), name);
        if (recalled.length === length) g.done(true, 'All ' + length + ' symbols in the correct order.');
      });
      choice.disabled = true;
      choice.setAttribute('aria-label', symbolNames[i]);
      return choice;
    });
    g.pad.replaceChildren(...options);
    g.frame(t => {
      if (t < displayMs) {
        g.bar(1 - t / displayMs);
        return;
      }
      if (!open) {
        open = true;
        draw(Array(length).fill(-1), name);
        g.note(reverse ? 'Enter the pattern backwards.' : 'Enter the pattern in order.');
        options.forEach(choice => { choice.disabled = false; });
        options[0].focus({preventScroll: true});
      }
      g.bar(1 - (t - displayMs) / inputMs);
      if (t >= displayMs + inputMs) {
        draw(order, 'Correct sequence');
        g.done(false, 'Time up. ' + recalled.length + ' of ' + length + ' correct.');
      }
    });
  }

  function gateRush(g) {
    const length = [4, 6, 7][g.d], limit = [3500, 3450, 3180][g.d];
    const path = [random(3)];
    for (let j = 1; j < length; j++) path.push((path[j - 1] + 1 + random(2)) % 3);
    let next = 0, now = 0;
    function draw() {
      const rows = path.map((lane, i) => lanes.map((label, j) => {
        const active = i === next;
        const style = (i < next ? 'crossed ' : '') + (lane === j ? (active ? 'next' : 'gate') : '');
        const mark = i < next ? '✓' : active ? '↑ ' + label : '↑';
        return `<div class="${style}">${lane === j ? mark : ''}</div>`;
      }).join(''));
      const remaining = path.slice(next).map(k => lanes[k]).join(', ');
      g.stage.innerHTML = `<div class="sbgates" aria-label="Gaps from bottom up · ${remaining}">${rows.reverse().join('')}</div>`;
    }
    draw();
    g.note('Read from the bottom up. Tap one lane per row.');
    g.pad.replaceChildren(...lanes.map((label, lane) => button(label, () => {
      if (!g.valid()) return;
      if (path[next] !== lane) {
        g.done(false, 'Gate ' + (next + 1) + ' was ' + lanes[path[next]] + '. Read from the bottom up.');
        return;
      }
      next++;
      draw();
      if (next === length) g.done(true, 'All ' + length + ' gates in ' + (now / 1000).toFixed(2) + ' seconds.');
    }, true)));
    g.frame(t => {
      now = t;
      g.bar(1 - t / limit);
      if (t > limit) g.done(false, 'Time up. Cleared ' + next + ' of ' + length + ' gates.');
    });
  }

  const drills = {hp: pulseControl, attack: impactCombo, defence: feintGuard,
    specialAttack: shieldChain, specialDefence: echoWard, speed: gateRush};

  function play(key, round) {
    if (!Object.hasOwn(drills, key) || !round.valid()) return;
    let settled = false;
    const valid = () => !settled && round.valid();
    function done(pass, message) {
      if (!valid()) return;
      settled = true;
      round.done(pass, message);
    }
    const frame = draw => round.frame(t => { if (valid()) draw(t); });
    drills[key]({...round, done, valid, frame});
    if (valid()) round.pad.querySelector('button:not(:disabled)')?.focus({preventScroll: true});
  }

  window.ScanbornTrainingDrills = Object.freeze({play});
})();

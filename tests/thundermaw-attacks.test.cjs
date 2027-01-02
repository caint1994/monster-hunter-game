'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Run the production factory without loading any player data or decoding image files.
const file = path.resolve(__dirname, '../assets/animations/thundermaw.js');
const sheets = {std2: {}, std3: {}, rad2: {}, rad3: {}};
let rig;
vm.runInNewContext(fs.readFileSync(file, 'utf8'), {
  window: {ScanbornRemakes: {register(name, factory) {
    assert.equal(name, 'Thundermaw');
    rig = factory(sheets);
  }}},
  Path2D: class {},
  document: {createElement: () => ({getContext: drawingContext})}
}, {filename: file});

function drawingContext() {
  const stack = [];
  function draw(...args) {
    for (const value of args) {
      if (typeof value === 'number') assert.ok(Number.isFinite(value), 'invalid drawing coordinate');
    }
  }
  function gradient(...args) { draw(...args); return {addColorStop: draw}; }
  return {
    globalAlpha: 1, stack,
    save() { stack.push(this.globalAlpha); },
    restore() { assert.ok(stack.length); this.globalAlpha = stack.pop(); },
    createLinearGradient: gradient, createRadialGradient: gradient,
    beginPath: draw, closePath: draw, arc: draw, ellipse: draw, lineTo: draw, moveTo: draw,
    translate: draw, rotate: draw, scale: draw, fill: draw, stroke: draw, fillRect: draw, drawImage: draw
  };
}

// [clip, duration in the Move Studio library, drawing at the damage cue].
// Slots 7 and 14 are Cub Thunder and Pridefall. Slots 3 and 21 are the jab and role action.
const attacks = [
  [1,1880,'clamp'], [2,1760,'roar'], [3,1520,'jab'], [4,1840,'land'],
  [5,1840,'jab'], [6,1640,'alert'], [7,1840,'bellow'], [8,1920,'jab'],
  [9,1680,'touchdown'], [10,1800,'jab'], [11,1720,'brace'], [12,2120,'land'],
  [13,1920,'proud'], [14,2040,'land'], [15,4280,'land'], [21,1720,'jab']
];

for (const radiant of [false, true]) {
  const form = radiant ? 'Radiant' : 'Standard';
  const sample = (i, ms) => rig.sample(i, ms, radiant);
  // Match the lead-in conversion in battle-remakes.js, including the cinematic Surge.
  const windup = (i, ms) => sample(i, ms * rig.actions[i].impact / (i === 15 ? 2050 : 340));

  test(form + ' Thundermaw keeps all 16 attack clocks and renders both effect passes', () => {
    const g = drawingContext();
    for (const [i, duration, pose] of attacks) {
      const a = rig.actions[i];
      assert.deepEqual([a.i, a.ms, a.pre, a.impact], [i, duration, 320, i === 15 ? 2370 : 660], a.name);
      assert.equal(sample(i, a.impact).pose, pose, a.name);
      const times = new Set([a.pre, a.impact - 1, a.impact, duration - 1]);
      for (let t = 0; t < duration; t += 32) times.add(t);
      for (const t of times) {
        const s = sample(i, t);
        assert.equal(s.rad, radiant);
        assert.match(s.p.src, radiant ? /^rad[23]$/ : /^std[23]$/);
        assert.ok([s.x,s.y,s.mx,s.my,s.fx,s.fy,s.cx,s.cy,s.tx,s.ty,s.bx,s.by].every(Number.isFinite), a.name);
        rig.effects(g, s, true);
        rig.drawBody(g, s, false);
        rig.effects(g, s, false);
        assert.equal(g.stack.length, 0, a.name);
      }
      const rest = sample(i, duration - 1);
      assert.deepEqual([rest.x, rest.y, rest.pose], [rig.X, 106, 'ready'], a.name);
    }
  });

  test(form + ' Thundermaw commits to the strike before the live hit cue', () => {
    const poses = (i, ...times) => times.map(ms => windup(i, ms).pose);
    assert.deepEqual(poses(1, 112, 270, 330, 340), ['crouch', 'snap', 'snap', 'clamp']);
    assert.deepEqual(poses(8, 180, 272, 340), ['jab', 'backswing', 'jab']);
    assert.ok(windup(8, 340).x < windup(8, 180).x, 'second rake travels further');
    assert.deepEqual(poses(9, 90, 225, 290, 340), ['crouch', 'leap', 'dive', 'touchdown']);
    assert.equal(sample(9, 760).pose, 'land', 'pounce holds its landing');
    assert.ok(windup(14, 210).y < windup(4, 210).y - 24, 'Pridefall rises above Surge Slam');
    assert.deepEqual(poses(15, 1330, 1510, 1890, 1990, 2050), ['rear', 'triumph', 'leap', 'dive', 'land']);
    assert.ok(windup(15, 2050).x < rig.X - 85, 'the crown travels to the opponent');
  });

  test(form + ' Thundermaw retains idle, guard, reactions, healing and result poses', () => {
    assert.equal(rig.actions.length, 23);
    for (const [i, ms, pre, impact, time, pose] of [
      [0,4600,0,0,510,'inhale'], [16,2160,320,660,660,'brace'],
      [17,1640,400,400,400,'recoil'], [18,2080,320,660,805,'proud'],
      [19,3080,320,320,1400,'triumph'], [20,3160,320,320,3159,'fallen'],
      [22,1760,320,320,465,'crouch']
    ]) {
      const a = rig.actions[i];
      assert.deepEqual([a.ms, a.pre, a.impact], [ms, pre, impact], a.name);
      assert.equal(sample(i, time).pose, pose, a.name);
    }
  });
}

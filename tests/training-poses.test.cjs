const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Load production frame samplers without a battle, network, or native canvas.
function room() {
  const frames = new Map(), images = [], media = new EventTarget();
  let time = 0, id = 0;
  const document = Object.assign(new EventTarget(), {
    documentElement: {classList:{contains: () => false}},
    getElementById: () => ({querySelector: () => null}),
    createElement: () => ({}),
    head: {append(script) {
      if (!script.src) return;
      run(script.src.split('?')[0]);
      script.onload();
    }}
  });
  const window = {matchMedia: () => media, addEventListener() {}};
  const env = vm.createContext({
    window, document, performance: {now: () => time},
    MutationObserver: class {observe() {} disconnect() {}},
    Image: class {
      decode() {
        images.push(this.src);
        return window.fail ? Promise.reject(Error('offline')) : Promise.resolve();
      }
    },
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(key) { frames.delete(key); }
  });
  function run(file) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file});
  }
  for (const file of ['battle-stills.js','roster-still-frames.js','radiant-stills.js','artwork-loading.js']) run(file);
  const noop = () => {};
  const g = new Proxy({
    globalAlpha:1, createLinearGradient: () => ({addColorStop:noop}), createRadialGradient: () => ({addColorStop:noop}),
    drawImage(img,...args) { assert.ok(args.every(Number.isFinite)); }
  }, {get: (o,k) => o[k] ?? noop});
  const canvas = {dataset:{}, isConnected:true, getContext: () => g};
  async function tick(ms) {
    await new Promise(resolve => setImmediate(resolve));
    time += ms;
    for (const [key,fn] of [...frames]) { frames.delete(key); fn(time); }
    return canvas.dataset.pose;
  }
  return {window,document,canvas,tick,media,images,frames,training:window.ScanbornStills.training};
}

// Dedicated atlas, original roster, shared roster, custom Radiant and detail rigs.
for (const name of ['Emberfang','Blazetail','Cindercub','Oaklord','Hypnook','Sicklecap','Phantarc','Spartant','Ginkata','Wickid',
                    'Tundrum','Maplance','Galemur','Solotl','Brontide','Spirlock','Skirmusk','Aureign','Orcaldera','Pangavolt']) {
  for (const radiant of [false,true]) test(name+' training reactions, radiant='+radiant, async () => {
    const {training,canvas,images,tick,frames} = room();
    const actor = training(canvas,{name,radiant});
    assert.equal(canvas.hidden,true);
    const idle = await tick(0);
    assert.equal(canvas.hidden,false);
    assert.equal(images.length,1);
    assert.ok(images[0].startsWith(radiant ? 'assets/radiant/' :
      name==='Emberfang' ? 'assets/emberfang/poses.' : 'assets/stills/'));
    for (const action of ['attack','defend']) {
      actor.play(action);
      assert.notEqual(await tick(600),idle);
      assert.equal(await tick(900),idle);
    }
    actor.play('victory');
    const win = await tick(3100);
    assert.equal(frames.size,0);
    actor.play('defeat');
    assert.notEqual(await tick(3100),win);
    assert.equal(frames.size,0);
    actor.play('idle');
    assert.equal(await tick(0),idle);
    assert.equal(canvas.hidden,false);
    actor.destroy();
    assert.equal(frames.size,0);
    assert.equal(canvas.hidden,true);
  });
}

test('hidden tab, reduced motion, delayed decode and missing sheets retain the fallback', async () => {
  const {training,canvas,images,tick,frames,media,document,window} = room();
  const monster = {name:'Emberfang'};
  media.matches = true;
  const actor = training(canvas,monster);
  await tick(0);
  assert.equal(images.length,0);
  media.matches = false;
  media.dispatchEvent(new Event('change'));
  await tick(0);
  assert.equal(canvas.hidden,false);
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(canvas.hidden,true);
  assert.equal(frames.size,0);
  actor.destroy();
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  training(canvas,monster).destroy();
  await tick(10);
  assert.equal(frames.size,0);
  window.fail = true;
  training(canvas,monster);
  await tick(10);
  assert.equal(canvas.hidden,true);
  assert.equal(frames.size,0);
  assert.equal(training(canvas,{name:'../unknown'}),null);
});

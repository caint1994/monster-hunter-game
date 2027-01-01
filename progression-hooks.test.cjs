const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');

const read = file => readFileSync(join(__dirname, file), 'utf8');
const script = read('script.js');
function slice(start, end) {
  const from = script.indexOf(start);
  assert.ok(from >= 0, 'Missing script.js marker: ' + start);
  const to = script.indexOf(end, from + start.length);
  assert.ok(to > from, 'Missing script.js marker after ' + start + ': ' + end);
  return script.slice(from, to);
}

test('XP, training, mastery and prestige notifications follow successful saves', () => {
  const calls = [];
  const m = {
    barcode: 'barcode', name: 'Thundoraptor', familyId: 'electric', level: 49,
    rarity: 'Legendary', masteryWins: 149,
    statTraining: {hp: 9, attack: 10, defence: 10, specialAttack: 0, specialDefence: 0, speed: 0}
  };
  const stats = {hp: ['HP', '#68e3a5', 'heart']};
  const stars = [['Max level'], ['Max training'], ['Legendary rarity'], ['Battle mastery'], ['Maximum bond'], ['Perfection']];
  let saved = false;
  let researchFlushes = 0;
  const c = vm.createContext({
    flushResearchCredit() { researchFlushes++; },
    window: {ScanbornProgressionFX: {stats, stars, notify: e => calls.push(e)}},
    console, collection: [m], collectionWritable: true, monsterBusy: () => false,
    statCrystalKeys: Object.keys(m.statTraining),
    trainingAllocation: x => ({...m.statTraining, ...(x.statTraining || {})}),
    isMasterTrained: x => Object.values(x.statTraining || {}).reduce((a,b) => a+b, 0) === 30,
    masteryRank: x => ({name: x.masteryWins >= 150 ? 'Master' : 'Elite'}),
    bondRank: x => x.masteryWins >= 100 ? 'Inseparable' : 'Trusted Partner',
    getBattleType: x => x.familyId, createArtwork() {}, saveCollection: () => saved,
    rememberBestiaryProgress() {}, renderCollection() {}, gearFor: () => 0, geneBonus: () => 0,
    applyMonsterXP(x) { x.level++; return 20; },
    currentBattle: {masteryParticipants: new Set([m.barcode])}, masteryWins: x => x.masteryWins || 0
  });
  vm.runInContext(
    slice('  function prestigeAchievements(', '  function prestigeDisplay(') +
    slice('  function progressionMonster(', '  function monsterBusy(') +
    slice('  function applyStatUpgrade(', '  function startStatChallenge(') +
    slice('  function awardMastery(', '  function upgradeOldMonster('), c);

  assert.equal(c.addXP(m, 20), false);
  assert.equal(researchFlushes, 0);
  assert.equal(m.level, 49);
  assert.equal(calls.length, 0);
  saved = true;
  assert.equal(c.addXP(m, 20), true);
  assert.equal(researchFlushes, 1);
  assert.equal(m.level, 50);
  assert.equal(calls[0].ability, true);
  assert.match(calls[0].detail, /49 → 50/);
  c.finishMonsterXP({...m}, m);
  assert.equal(calls.length, 1);
  c.finishMonsterXP({...m}, m, {crystal: 20});
  assert.equal(calls[1].crystal, true);

  saved = false;
  assert.equal(c.applyStatUpgrade(m, 'hp'), false);
  assert.equal(calls.length, 2);
  m.level = 99;
  saved = true;
  assert.equal(c.applyStatUpgrade(m, 'hp'), true);
  assert.equal(calls[2].stat, 'hp');
  assert.ok(calls[2].stars.includes(1));

  saved = false;
  c.awardMastery();
  assert.equal(calls.length, 3);
  assert.equal(m.masteryWins, 149);
  saved = true;
  c.awardMastery();
  assert.ok(calls[3].stars.includes(3));
  assert.equal(m.masteryWins, 150);
  c.addXP(m, 20);
  assert.equal(calls[4].max, true);
  assert.ok(calls[4].stars.includes(5));
  c.progressionMonster(null, {name: 'New', familyId: 'electric', level: 1, rarity: 'Legendary', statTraining: {}});
  assert.deepEqual(Array.from(calls[5].stars), [2]);
});

test('a recovered Founders result shows the server rating and rank only once per match', () => {
  const elements = new Map();
  const element = () => ({
    style: {}, dataset: {}, children: [],
    append(...nodes) { this.children.push(...nodes); },
    replaceChildren(...nodes) { this.children = nodes; }
  });
  const get = id => {
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  };
  const arena = vm.createContext({
    document: {createElement: element, getElementById: get, body: {classList: {remove() {}}}},
    window: {showSection() {}, ScanbornProgressionFX: {notify() { assert.fail('Unexpected local promotion'); }}},
    onlineNativeActive: false, onlineVisualMembers: new Map(), onlineVisualBattle: null, onlineResultShown: false,
    onlineNativeFrame() {}, onlineNativeAnimate() {}, resetBattleEndPresentation() {}, stopEasyBattle() {},
    currentSection: 'homeSection', currentBattle: null, secureWildPending: () => false,
    pendingWildEncounter: false, scannerRevealActive: false, reducedMotionRequested: () => true,
    renderBattleMetrics() { assert.fail('Ranked matches have no local rewards'); },
    battleSetup: get('battleSetup'), battleArena: get('battleArena'), battleControls: get('battleControls'),
    battleAgainButton: get('battleAgainButton'), battleResult: get('battleResult'),
    battleResultArtwork: get('battleResultArtwork'), battleItemsPanel: get('battleItemsPanel'),
    squadSwitchPanel: get('squadSwitchPanel'), squadRoster: get('squadRoster')
  });
  vm.runInContext(read('online-battle-view.js'), arena);
  vm.runInContext(slice('window.ScanbornNativePvP={', 'function openGameStart('), arena);
  const view = arena.window.ScanbornNativePvP;
  const match = {
    id: 'a', mode: 'competitive', channel: 'online', ranked: true, season: 'Founders',
    phase: 'done', result: 'Victory', rating: 1201, ratingDelta: 12, rank: 9, tier: 'Platinum'
  };
  const overview = get('battleResultOverview');
  assert.ok(view.mount(match));
  view.result(match, {recovered: true});
  const [card, note] = overview.children;
  assert.equal(card.className, 'pvp-founders-result');
  const metric = name => overview.children[0].children.find(cell => cell.children[0]?.textContent === name).children[1].textContent;
  assert.equal(metric('Your rating'), '1,201');
  assert.equal(metric('Change'), '+12');
  assert.equal(metric('World rank'), '#9');
  assert.equal(card.children.find(cell => cell.className === 'pvp-tier').textContent, 'Platinum');
  assert.match(note.textContent, /no EXP, coins or items/);

  view.result({...match, rank: 8}, {recovered: true});
  assert.equal(overview.children.length, 2);
  assert.equal(overview.children[0], card, 'Repeated polling must keep the settled result');
  assert.equal(metric('World rank'), '#9');

  view.unmount();
  const next = {...match, id: 'b', rank: 8, rating: 1211, ratingDelta: 10};
  assert.ok(view.mount(next));
  view.result(next, {recovered: true});
  assert.equal(metric('World rank'), '#8');
});

test('medal, first championship and completed expedition hooks are present', () => {
  assert.match(script, /if\(earnedMedal\)globalThis.window\?\.ScanbornProgressionFX/);
  assert.match(script, /championshipWins\+\+;\s*if\(championshipWins===1\)/);
  assert.match(script, /if\(!expeditionActive\(\)\)rewardCelebration\("EXPEDITION COMPLETE!"/);
});

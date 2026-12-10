import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";

const root = new URL("../", import.meta.url);
const gameSource = readFileSync(new URL("script.js", root), "utf8");
const profileSource = readFileSync(new URL("creature-motion-profiles.js", root), "utf8");
const profileContext = vm.createContext({window: {}});
vm.runInContext(profileSource, profileContext, {filename: "creature-motion-profiles.js"});
const profiles = profileContext.window.ScanbornMotionProfiles;

function gameForms() {
  const begin = gameSource.indexOf("const families = [");
  const end = gameSource.indexOf("const rarityXP", begin);
  assert.ok(begin >= 0 && end > begin, "read the actual game's family definitions");
  const context = vm.createContext({});
  vm.runInContext(gameSource.slice(begin, end) + ";globalThis.result=families;", context);
  return Array.from(context.result, family => Array.from(family.forms, form => ({name: form.name, family: family.id}))).flat();
}

function pngSize(src) {
  const png = readFileSync(new URL(src, root));
  assert.deepEqual([...png.subarray(0, 8)], [137,80,78,71,13,10,26,10], src + " must be a local PNG");
  return {width: png.readUInt32BE(16), height: png.readUInt32BE(20)};
}

function normalizedRegion(region, label) {
  assert.equal(typeof region, "object", label);
  for (const key of ["x", "y", "w", "h"]) assert.ok(Number.isFinite(region[key]), label + " " + key);
  assert.ok(region.w > 0 && region.h > 0, label + " has a positive area");
  const epsilon = 1e-6;
  assert.ok(region.x - region.w / 2 >= -epsilon && region.x + region.w / 2 <= 1 + epsilon,
    label + " fits the crop horizontally");
  assert.ok(region.y - region.h / 2 >= -epsilon && region.y + region.h / 2 <= 1 + epsilon,
    label + " fits the crop vertically");
  if (region.angle !== undefined) assert.ok(Number.isFinite(region.angle), label + " angle");
}

test("motion profiles cover exactly all 60 current forms without changing saved family identities", () => {
  const forms = gameForms();
  assert.equal(forms.length, 60);
  assert.equal(new Set(forms.map(form => form.name)).size, 60);
  assert.ok(profiles && typeof profiles === "object");
  assert.deepEqual(Object.keys(profiles).sort(), forms.map(form => form.name).sort());
  assert.ok(Object.isFrozen(profiles), "runtime cannot accidentally replace a form mapping");
});

test("every mapped crop stays inside its actual checked-in artwork sheet", () => {
  const sheets = new Map();
  for (const [name, profile] of Object.entries(profiles)) {
    assert.match(profile.src, /^artwork\/(?:fire|water|earth|electric|mythical)-monsters\.png$/);
    if (!sheets.has(profile.src)) sheets.set(profile.src, pngSize(profile.src));
    const {width, height} = sheets.get(profile.src);
    assert.equal(profile.crop.length, 4, name + " crop");
    const [x, y, w, h] = profile.crop;
    assert.ok([x,y,w,h].every(Number.isFinite), name + " finite crop");
    assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height,
      name + " crop stays within " + width + "×" + height);
  }
  assert.equal(sheets.size, 5, "all five existing sheets are reused");
});

test("eye, mouth and label-mask annotations use valid bounded source regions", () => {
  let mouths = 0;
  for (const [name, profile] of Object.entries(profiles)) {
    assert.ok(Array.isArray(profile.eyes) && profile.eyes.length > 0, name + " has measured eyes");
    profile.eyes.forEach((eye, index) => normalizedRegion(eye, name + " eye " + index));
    if (profile.mouth) {
      normalizedRegion(profile.mouth, name + " mouth");
      mouths++;
    }
    for (const [index, rectangle] of (profile.exclude || []).entries()) {
      assert.equal(rectangle.length, 4, name + " label mask " + index);
      const [x,y,w,h] = rectangle;
      assert.ok([x,y,w,h].every(Number.isFinite) && x >= 0 && y >= 0 && w > 0 && h > 0 && x+w <= 1.000001 && y+h <= 1.000001,
        name + " label mask is within its crop");
    }
    for (const [index, polygon] of (profile.excludePolygons || []).entries()) {
      assert.ok(Array.isArray(polygon) && polygon.length >= 3 && polygon.length <= 32, name + " polygon mask " + index);
      for (const point of polygon) assert.ok(Array.isArray(point) && point.length === 2 &&
        point.every(value => Number.isFinite(value) && value >= 0 && value <= 1), name + " polygon stays within its crop");
    }
    for (const flag of ["framed", "preserveBackdrop"]) {
      if (profile[flag] !== undefined) assert.equal(typeof profile[flag], "boolean", name + " " + flag);
    }
    if (profile.fixedBottom !== undefined) assert.ok(Number.isFinite(profile.fixedBottom) &&
      profile.fixedBottom >= .35 && profile.fixedBottom <= 1, name + " fixed lower region");
    assert.ok(["ground", "float", "winged"].includes(profile.kind), name + " motion kind");
    assert.equal(profile.anchor.length, 2, name + " anchor");
    assert.ok(profile.anchor.every(value => Number.isFinite(value) && value >= 0 && value <= 1), name + " anchor bounds");
    assert.ok(Number.isFinite(profile.breath) && profile.breath > 0 && profile.breath <= .04, name + " subtle breathing");
    assert.ok(Number.isFinite(profile.sway) && profile.sway >= 0 && profile.sway <= 2, name + " bounded sway");
  }
  assert.ok(mouths > 0, "some creatures have measured mouth animation");
});

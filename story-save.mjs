// Version 45 uses ten fixed keys on the server. Only a snapshot carries this
// field. The live map and squad keep their own device slots and write guards.
export const chartKey = "scanbornLostChartV1";
export const partyKey = "scanbornStoryPartyV1";
export const importedWinKey = "scanbornImportedFinaleV1";
const expansionKey = "monsterDiscoveryExpansion";
const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
const identifier = value => typeof value === "string" && value.length > 0 && value.length <= 128;

function checkStory(story) {
  if (!record(story) || !Object.hasOwn(story, "chart") || !Object.hasOwn(story, "party") ||
      Object.keys(story).some(key => !["chart", "party", "importedWin"].includes(key)) ||
      (story.importedWin !== undefined && story.importedWin !== true)) {
    throw Error("Invalid Story Mode save");
  }
  const {chart, party} = story;
  // The chart's own readProgress also checks the unlock chain and safe tiles.
  if (chart !== null && (!record(chart) || !Number.isInteger(chart.stage) ||
      chart.stage < 0 || chart.stage > 4 || JSON.stringify(chart).length > 65536 ||
      ["preview","previewMode","finalePreview","guest_ticket"].some(key=>Object.hasOwn(chart,key)))) {
    throw Error("Invalid Story Mode checkpoint");
  }
  if (party !== null && (!record(party) || !Array.isArray(party.order) || party.order.length > 3 ||
      !party.order.every(identifier) || new Set(party.order).size !== party.order.length ||
      !Array.isArray(party.hp) || !party.hp.every(row => Array.isArray(row) && row.length === 2 &&
        identifier(row[0]) && Number.isSafeInteger(row[1]) && row[1] >= 0) ||
      new Set(party.hp.map(row=>row[0])).size !== party.hp.length)) {
    throw Error("Invalid Story Mode party");
  }
  if (chart === null && party === null) throw Error("Empty Story Mode save");
  return story;
}

export function packStory(data, storage, importingGuest = false) {
  const rawChart = storage.getItem(chartKey);
  const rawParty = storage.getItem(partyKey);
  if (rawChart === null && rawParty === null) return data;
  const chart = JSON.parse(rawChart);
  const party = JSON.parse(rawParty);
  const story = checkStory({chart, party});
  // An imported win carries progress only. The original guest can still
  // request its reward using the existing explicit, ticketed claim flow.
  if (chart?.finale?.won === true && (importingGuest || storage.getItem(importedWinKey) === "1")) {
    story.importedWin = true;
  }
  const expansion = data[expansionKey] === null
    ? {claims:{}, equipped:{}, eggs:{}, skins:{}}
    : JSON.parse(data[expansionKey]);
  if (!record(expansion)) throw Error("Invalid expansion save");
  return {...data, [expansionKey]:JSON.stringify({...expansion, storySaveV1:story})};
}

export function validateStory(expansion) {
  if (record(expansion) && Object.hasOwn(expansion, "storySaveV1")) checkStory(expansion.storySaveV1);
}

// Missing envelope = pre-upgrade save. It has no authority over either local
// slot. An explicit null inside a modern envelope clears that slot.
export function unpackStory(data, manual = false) {
  const expansion = JSON.parse(data[expansionKey]);
  if (!record(expansion) || !Object.hasOwn(expansion, "storySaveV1")) return data;
  const {storySaveV1, ...rest} = expansion;
  const {chart, party, importedWin} = checkStory(storySaveV1);
  return {
    ...data,
    [expansionKey]: JSON.stringify(rest),
    [chartKey]: chart === null ? null : JSON.stringify(chart),
    [partyKey]: party === null ? null : JSON.stringify(party),
    [importedWinKey]: chart?.finale?.won === true && (manual || importedWin) ? "1" : null
  };
}

export function equalValue(a,b) {
  if(Object.is(a,b))return true;
  if(a===null||b===null||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equalValue(a[k],b[k]));
}

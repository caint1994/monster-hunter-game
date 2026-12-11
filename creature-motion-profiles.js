/*
 * Anatomy measured from the five existing 1448 × 1086 artwork sheets.
 *
 * The annotations below use source pixels so that a face can be checked against
 * its original artwork. The public profiles convert facial regions to crop-
 * relative coordinates: x/y are centers and w/h are full widths/heights.
 * Exclusion rectangles are top-left based. Exclusion polygons remove adjacent
 * row fragments at render time; the source artwork is never modified.
 * Mythical art has painted-over feet/canopy, so its authentic illustrated base
 * and backdrop are retained in a framed portrait instead of inventing a cutout.
 * Elderbloom is an upper-body portrait because the next row covers its legs.
 * A null mouth is intentional: no mouth is invented on a sealed/hidden face.
 */
(function (global) {
  "use strict";

  const freeze = Object.freeze;
  const fraction = value => Math.round(value * 1000000) / 1000000;

  function facialRegion(crop, source) {
    if (!source) return null;
    const [x, y, w, h, angle = 0] = source;
    return freeze({
      x: fraction((x - crop[0]) / crop[2]),
      y: fraction((y - crop[1]) / crop[3]),
      w: fraction(w / crop[2]),
      h: fraction(h / crop[3]),
      angle
    });
  }

  function exclusion(crop, source) {
    const left = Math.max(crop[0], source[0]);
    const top = Math.max(crop[1], source[1]);
    const right = Math.min(crop[0] + crop[2], source[0] + source[2]);
    const bottom = Math.min(crop[1] + crop[3], source[1] + source[3]);
    if (right <= left || bottom <= top) return null;
    return freeze([
      fraction((left - crop[0]) / crop[2]),
      fraction((top - crop[1]) / crop[3]),
      fraction((right - left) / crop[2]),
      fraction((bottom - top) / crop[3])
    ]);
  }

  function profile(sheet, crop, eyes, mouth, kind = "ground", options = {}) {
    const result = {
      src: "artwork/" + sheet + "-monsters.png",
      crop: freeze(crop),
      eyes: freeze(eyes.map(eye => facialRegion(crop, eye))),
      mouth: facialRegion(crop, mouth),
      anchor: freeze(options.anchor || [0.5, kind === "ground" ? 0.94 : 0.55]),
      kind,
      breath: options.breath ?? (kind === "ground" ? 0.014 : 0.018),
      sway: options.sway ?? (kind === "ground" ? 0.4 : 0.8),
      breathPeriod: options.breathPeriod ?? null,
      blinkPeriod: options.blinkPeriod ?? null
    };
    if (options.exclude) {
      result.exclude = freeze(options.exclude.map(rect => exclusion(crop, rect)).filter(Boolean));
    }
    if (options.excludePolygons) {
      result.excludePolygons = freeze(options.excludePolygons.map(points => freeze(points.map(([x, y]) => freeze([
        fraction(Math.max(0, Math.min(1, (x - crop[0]) / crop[2]))),
        fraction(Math.max(0, Math.min(1, (y - crop[1]) / crop[3])))
      ])))));
    }
    if (options.framed) {
      result.framed = true;
      result.preserveBackdrop = true;
      result.fixedBottom = fraction((options.baseY - crop[1]) / crop[3]);
    }
    return freeze(result);
  }

  global.ScanbornMotionProfiles = freeze({
    // Fire: quadrupeds, moths, volcanic bears and mouthless smoke spirits.
    Emberfang: profile("fire", [76, 24, 324, 230],
      [[118, 136, 27, 46], [197, 135, 45, 47]], [149, 167, 52, 16], "ground", { breath: 0.028, sway: 0.65, breathPeriod: 2550, blinkPeriod: 3900 }),
    Blazetail: profile("fire", [449, 15, 448, 241],
      [[486, 140, 10, 24, 0.1], [539, 140, 34, 29, -0.25]], [510, 176, 53, 15]),
    Infernodrake: profile("fire", [923, 1, 521, 255],
      [[998, 98, 25, 14, -0.22]], [988, 135, 58, 48, -0.2], "ground", { breath: 0.012, sway: 0.3 }),
    Glimoth: profile("fire", [47, 280, 347, 220],
      [[161, 401, 31, 45], [223, 403, 43, 45]], [187, 427, 25, 10], "winged", { breath: 0.018, sway: 1 }),
    Prismwing: profile("fire", [444, 282, 442, 227],
      [[629, 382, 24, 31], [669, 380, 26, 31]], [644, 397, 18, 10], "winged"),
    Sunweaver: profile("fire", [924, 268, 513, 246],
      [[1151, 364, 16, 23], [1179, 361, 19, 22]], [1167, 378, 13, 7], "winged", { sway: 0.6 }),
    Cindercub: profile("fire", [77, 526, 312, 240],
      [[116, 639, 26, 37], [190, 654, 40, 41]], [135, 683, 34, 16], "ground", { breath: 0.02 }),
    Lavabastion: profile("fire", [460, 525, 422, 245],
      [[550, 641, 34, 25, -0.45]], [509, 687, 56, 16], "ground", { breath: 0.011, sway: 0.3 }),
    Volcanox: profile("fire", [928, 516, 508, 254],
      [[1038, 573, 27, 13, -0.18]], [1007, 622, 63, 68], "ground",
      { breath: 0.011, sway: 0.25, exclude: [[928, 516, 121, 7], [1320, 516, 116, 7]] }),
    Sootling: profile("fire", [72, 790, 302, 269],
      [[125, 937, 28, 48, -0.25], [197, 936, 48, 57, 0.2]], null, "float", { breath: 0.022, sway: 1.1 }),
    Ashveil: profile("fire", [451, 789, 425, 290],
      [[515, 918, 25, 36, -0.35], [563, 919, 43, 40, -0.55]], null, "float", { breath: 0.02, sway: 1 }),
    Smokewraith: profile("fire", [894, 783, 554, 303],
      [[1118, 863, 22, 18, 0.7], [1152, 860, 32, 22, -0.4]], null, "float", { breath: 0.02, sway: 0.8 }),

    // Water: visible smiles/jaws only; jelly masks and armored crab faces stay intact.
    Frosthorn: profile("water", [65, 4, 330, 258],
      [[100, 120, 26, 49], [185, 117, 52, 59]], [133, 150, 41, 10], "ground", { breath: 0.02 }),
    Glacierfang: profile("water", [478, 0, 390, 271],
      [[550, 127, 34, 25, -0.25]], [516, 155, 45, 13], "ground"),
    Frosttitan: profile("water", [884, 0, 564, 264],
      [[974, 91, 34, 23, -0.25]], [953, 131, 65, 57, -0.3], "float", { breath: 0.012, sway: 0.45 }),
    Bubblefin: profile("water", [43, 282, 324, 247],
      [[149, 382, 26, 48], [235, 386, 37, 51]], [186, 411, 37, 24], "float", { breath: 0.022, sway: 1.1 }),
    Pearlfin: profile("water", [444, 278, 436, 259],
      [[628, 369, 30, 33], [699, 370, 34, 30]], null, "float",
      { breath: 0.02, sway: 0.9, exclude: [[579, 528, 52, 9]] }),
    Tidalume: profile("water", [902, 266, 540, 278],
      [[1118, 335, 25, 12, -0.3], [1197, 335, 21, 12, 0.3]], null, "float",
      { breath: 0.018, sway: 0.6, exclude: [[902, 529, 58, 17], [990, 536, 43, 10], [1052, 532, 42, 14], [1094, 513, 45, 33], [1139, 528, 14, 18], [1184, 518, 65, 28]] }),
    Finbit: profile("water", [44, 539, 342, 253],
      [[150, 661, 30, 43], [209, 662, 31, 42]], [178, 684, 29, 10], "ground", { breath: 0.018 }),
    Coralblade: profile("water", [446, 531, 420, 255],
      [[592, 658, 17, 26, -0.25], [655, 655, 36, 34, -0.15]], null, "ground", { breath: 0.011 }),
    Reefrazor: profile("water", [877, 514, 566, 280],
      [[1097, 666, 28, 28, 0.5], [1177, 651, 33, 39, -0.35]], null, "ground",
      { breath: 0.01, sway: 0.25, exclude: [[1000, 514, 36, 21], [1060, 514, 35, 6], [1228, 514, 30, 6], [1290, 514, 47, 21], [1141, 514, 39, 14], [1153, 528, 25, 16], [976, 783, 153, 13]] }),
    Tideclaw: profile("water", [43, 793, 335, 266],
      [[110, 918, 19, 44], [186, 921, 43, 58]], [140, 950, 35, 10], "float", { breath: 0.02, sway: 0.9 }),
    Riptalon: profile("water", [422, 786, 451, 278],
      [[516, 893, 28, 26, -0.2]], [478, 924, 51, 14], "float", { breath: 0.016, sway: 0.6 }),
    Abyssalord: profile("water", [885, 783, 555, 303],
      [[1054, 901, 28, 11, 0.55]], null, "float",
      { breath: 0.012, sway: 0.4, exclude: [[1228, 783, 47, 15], [1303, 783, 38, 12]] }),

    // Earth: grounded weight; the mantis alone has a winged resting pose.
    Mossback: profile("earth", [28, 1, 363, 291],
      [[117, 150, 25, 42], [189, 158, 44, 47]], [141, 184, 38, 12], "ground", { breath: 0.02 }),
    Thornhorn: profile("earth", [454, 0, 410, 293],
      [[572, 123, 35, 30, -0.2]], [539, 146, 37, 11], "ground",
      { breath: 0.014, sway: 0.35, excludePolygons: [[[641, 293], [694, 276], [705, 293]]] }),
    Elderbloom: profile("earth", [875, 0, 561, 267],
      [[1101, 64, 14, 9, 0.15], [1121, 61, 16, 10, -0.2]], [1104, 91, 30, 29], "ground",
      { breath: 0.011, sway: 0.25, framed: true, baseY: 267 }),
    Pebblit: profile("earth", [40, 305, 348, 235],
      [[77, 439, 22, 44], [157, 439, 41, 49]], [111, 471, 41, 12], "ground", { breath: 0.018 }),
    Cragroller: profile("earth", [436, 279, 424, 261],
      [[529, 423, 27, 22, -0.25]], [512, 449, 52, 25], "ground",
      { breath: 0.01, sway: 0.3, exclude: [[508, 277, 52, 19], [582, 277, 47, 19], [641, 277, 36, 14], [732, 277, 45, 17]] }),
    Monolithorn: profile("earth", [876, 267, 571, 278],
      [[1000, 376, 32, 23, -0.3]], [987, 428, 63, 55], "ground",
      { breath: 0.009, sway: 0.25, excludePolygons: [[[876, 267], [1447, 267], [1447, 306], [1330, 306], [1324, 298], [1300, 302], [1287, 273], [1195, 299], [1180, 268], [1107, 303], [1077, 302], [1058, 276], [1004, 296], [998, 286], [967, 294], [876, 294]]] }),
    Burrowbit: profile("earth", [27, 549, 374, 253],
      [[117, 690, 25, 46], [199, 693, 43, 46]], [149, 727, 43, 14], "ground", { breath: 0.02 }),
    Cragclaw: profile("earth", [414, 548, 449, 252],
      [[562, 682, 35, 29, -0.25]], [517, 722, 54, 14], "ground", { breath: 0.012 }),
    Tremormaw: profile("earth", [868, 537, 580, 260],
      [[996, 644, 27, 19, -0.15]], [964, 695, 57, 59], "ground", { breath: 0.011, sway: 0.25 }),
    Nibblisk: profile("earth", [41, 806, 349, 272],
      [[92, 921, 32, 55], [177, 922, 53, 57]], [132, 958, 45, 14], "ground", { breath: 0.02, sway: 0.5 }),
    Venomcoil: profile("earth", [423, 795, 467, 283],
      [[556, 959, 48, 40, -0.5]], null, "winged", { breath: 0.014, sway: 0.65 }),
    Scorpionyx: profile("earth", [883, 798, 493, 282],
      [[1095, 959, 39, 23, -0.3]], null, "ground", { breath: 0.011, sway: 0.3 }),

    // Electric: birds blink their real eyes; robot/cosmic face panels are not mouths.
    Voltbit: profile("electric", [14, 0, 356, 278],
      [[115, 165, 31, 48], [191, 165, 45, 48]], [145, 193, 32, 11], "ground", { breath: 0.021 }),
    Sparkstrike: profile("electric", [415, 0, 410, 279],
      [[480, 127, 32, 22, -0.2]], [453, 159, 40, 13], "ground"),
    Thundermaw: profile("electric", [833, 0, 615, 278],
      [[952, 73, 28, 16, -0.2]], [940, 120, 51, 63], "ground",
      { breath: 0.012, sway: 0.3, exclude: [[833, 271, 50, 7], [1326, 258, 122, 20]] }),
    Zephylet: profile("electric", [47, 285, 310, 255],
      [[100, 411, 23, 44], [175, 412, 48, 50]], [128, 433, 30, 31], "winged", { breath: 0.02, sway: 0.9 }),
    Gustrel: profile("electric", [383, 279, 430, 265],
      [[505, 366, 32, 22, -0.2]], [477, 387, 37, 26], "winged"),
    Tempestalon: profile("electric", [823, 254, 625, 294],
      [[1058, 345, 26, 14, -0.2]], [1041, 375, 41, 47], "winged",
      { breath: 0.014, sway: 0.65, exclude: [[873, 254, 103, 25], [1008, 254, 121, 27], [1231, 254, 85, 24], [1015, 539, 90, 9], [1127, 545, 66, 3]] }),
    Rivetick: profile("electric", [54, 549, 270, 239],
      [[122, 686, 30, 42], [193, 686, 36, 43]], null, "ground", { breath: 0.009, sway: 0.35 }),
    Gearmantis: profile("electric", [389, 541, 426, 244],
      [[526, 651, 29, 22, -0.3]], null, "ground", { breath: 0.007, sway: 0.3 }),
    Steelarchon: profile("electric", [847, 539, 594, 254],
      [[986, 607, 36, 24, -0.3]], [965, 655, 36, 54], "ground",
      { breath: 0.008, sway: 0.25, exclude: [[847, 539, 162, 12], [1298, 539, 143, 12], [1196, 539, 102, 13], [1120, 539, 74, 5], [959, 781, 112, 12], [1131, 781, 198, 12]] }),
    Orblet: profile("electric", [59, 796, 296, 276],
      [[110, 924, 36, 61], [199, 925, 55, 64]], [149, 959, 30, 14], "float", { breath: 0.022, sway: 1 }),
    Nebuloom: profile("electric", [385, 785, 424, 301],
      [[524, 900, 26, 37, -0.3], [596, 900, 51, 38, -0.4]], null, "float", { breath: 0.018, sway: 0.85 }),
    Astralume: profile("electric", [825, 783, 623, 303],
      [[1094, 871, 20, 14, 0.5], [1144, 872, 22, 13, -0.4]], null, "float",
      { breath: 0.014, sway: 0.6, exclude: [[825, 777, 60, 17], [1081, 777, 35, 18]] }),

    // Mythical: authentic portraits retain the base that occludes feet in the source.
    Lavabud: profile("mythical", [25, 34, 320, 242],
      [[141, 154, 32, 44], [211, 156, 44, 46]], [173, 177, 29, 10], "ground",
      { breath: 0.019, framed: true, baseY: 231 }),
    Lavarok: profile("mythical", [408, 61, 441, 215],
      [[523, 152, 15, 21, 0.65], [554, 147, 30, 20, -0.6]], null, "ground",
      { breath: 0.011, sway: 0.3, framed: true, baseY: 231 }),
    Lavathan: profile("mythical", [860, 61, 583, 215],
      [[1115, 94, 20, 13, 0.35], [1142, 86, 26, 19, -0.6]], [1133, 117, 66, 46], "ground",
      { breath: 0.01, sway: 0.25, framed: true, baseY: 231 }),
    Kraklet: profile("mythical", [43, 277, 317, 219],
      [[153, 373, 28, 43], [219, 374, 40, 44]], [180, 392, 30, 10], "float",
      { breath: 0.022, sway: 1, framed: true, baseY: 452 }),
    Krakthul: profile("mythical", [374, 276, 454, 220],
      [[546, 357, 23, 25, 0.55], [590, 351, 33, 25, -0.4]], null, "float",
      { breath: 0.019, sway: 0.85, framed: true, baseY: 452 }),
    Krakenor: profile("mythical", [831, 276, 617, 220],
      [[1115, 358, 32, 19, 0.4], [1177, 357, 34, 24, -0.4]], null, "float",
      { breath: 0.016, sway: 0.6, framed: true, baseY: 452 }),
    Oakling: profile("mythical", [33, 496, 335, 251],
      [[138, 621, 28, 42], [208, 620, 41, 43]], [171, 638, 32, 10], "ground",
      { breath: 0.017, sway: 0.5, framed: true, baseY: 703 }),
    Oakent: profile("mythical", [375, 496, 447, 251],
      [[552, 587, 30, 15, 0.7], [585, 584, 30, 18, -0.6]], null, "ground",
      { breath: 0.008, sway: 0.35, framed: true, baseY: 703 }),
    Oaklord: profile("mythical", [827, 496, 620, 251],
      [[1110, 547, 25, 13, 0.4], [1150, 543, 27, 15, -0.25]], null, "ground",
      { breath: 0.007, sway: 0.3, framed: true, baseY: 703 }),
    Voltclaw: profile("mythical", [35, 745, 335, 257],
      [[169, 800, 37, 34]], [140, 836, 51, 32], "ground",
      { breath: 0.019, sway: 0.55, framed: true, baseY: 953 }),
    Sparkraptor: profile("mythical", [383, 745, 430, 257],
      [[460, 774, 29, 17, -0.2]], [432, 810, 69, 40, -0.25], "ground",
      { breath: 0.014, sway: 0.45, framed: true, baseY: 953 }),
    Thundoraptor: profile("mythical", [834, 745, 607, 257],
      [[943, 756, 34, 19, -0.15]], [924, 807, 79, 73, -0.15], "ground",
      { breath: 0.012, sway: 0.35, framed: true, baseY: 953 })
  });
})(typeof window === "undefined" ? globalThis : window);

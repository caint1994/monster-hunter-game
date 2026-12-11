/* Scanborn cutout motion. Existing artwork and game state remain the source of truth. */
(function (global) {
  "use strict";

  const doc = global.document;
  if (!doc || global.ScanbornMotion) return;

  const records = new Map();
  const images = new Map();
  const cutouts = new Map();
  const media = typeof global.matchMedia === "function"
    ? global.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  const MAX_TEXTURE = 512;
  const MAX_QUEUE_MS = 1800;
  const DURATIONS = Object.freeze({ attack: 440, special: 440, hit: 340, guard: 460, heal: 520, victory: 640, defeat: 500 });
  let manualReduced = false;
  let reduced = media.matches;
  let paused = false;
  let pagePaused = false;
  let raf = 0;
  let clock = 0;
  let previousStamp = null;
  let nextPaint = 0;
  let frames = 0;
  let cleanupQueued = false;
  let canvasSupported;

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const finite = n => typeof n === "number" && Number.isFinite(n);
  const smooth = n => { const t = clamp(n, 0, 1); return t * t * (3 - 2 * t); };
  const pulse = (t, begin, end) => t <= begin || t >= end ? 0 : Math.sin(Math.PI * (t - begin) / (end - begin));
  const microtask = typeof global.queueMicrotask === "function"
    ? callback => global.queueMicrotask(callback) : callback => Promise.resolve().then(callback);

  // A local hash gives every form its own rhythm without consuming combat's RNG.
  function hash(text) {
    let value = 2166136261;
    for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 16777619);
    return value >>> 0;
  }

  function canvas(width, height) {
    const node = doc.createElement("canvas");
    node.width = Math.max(1, Math.round(width));
    node.height = Math.max(1, Math.round(height));
    return node;
  }

  function supportsCanvas() {
    if (canvasSupported === undefined) {
      try { canvasSupported = Boolean(canvas(1, 1).getContext("2d")); }
      catch { canvasSupported = false; }
    }
    return canvasSupported && typeof global.Image === "function" && typeof global.requestAnimationFrame === "function";
  }

  function region(value) {
    if (!value || ![value.x, value.y, value.w, value.h].every(finite) || value.w <= 0 || value.h <= 0) return null;
    return {
      x: clamp(value.x, 0, 1), y: clamp(value.y, 0, 1),
      w: clamp(value.w, .002, .5), h: clamp(value.h, .002, .5),
      angle: finite(value.angle) ? clamp(value.angle, -Math.PI, Math.PI) : 0,
      color: typeof value.color === "string" && /^#[\da-f]{3,8}$/i.test(value.color) ? value.color : null
    };
  }

  function profileFor(name) {
    const value = global.ScanbornMotionProfiles && global.ScanbornMotionProfiles[name];
    if (!value || typeof value.src !== "string" || !Array.isArray(value.crop) || value.crop.length !== 4 ||
      !value.crop.every(finite) || value.crop[0] < 0 || value.crop[1] < 0 || value.crop[2] <= 0 || value.crop[3] <= 0) return null;
    return {
      src: value.src, crop: value.crop.slice(),
      eyes: Array.isArray(value.eyes) ? value.eyes.map(region).filter(Boolean) : [],
      mouth: region(value.mouth),
      exclude: Array.isArray(value.exclude) ? value.exclude.filter(r => Array.isArray(r) && r.length === 4 && r.every(finite)).map(r => r.slice()) : [],
      excludePolygons: Array.isArray(value.excludePolygons) ? value.excludePolygons.slice(0, 16)
        .filter(points => Array.isArray(points) && points.length >= 3 && points.length <= 32 &&
          points.every(point => Array.isArray(point) && point.length === 2 && point.every(finite)))
        .map(points => points.map(point => point.map(n => clamp(n, 0, 1)))) : [],
      framed: value.framed === true,
      preserveBackdrop: value.preserveBackdrop === true,
      fixedBottom: finite(value.fixedBottom) ? clamp(value.fixedBottom, .35, 1) : 1,
      anchor: Array.isArray(value.anchor) && value.anchor.length === 2 && value.anchor.every(finite)
        ? value.anchor.map(n => clamp(n, 0, 1)) : [.5, .9],
      kind: ["float", "winged"].includes(value.kind) ? value.kind : "ground",
      breath: finite(value.breath) ? clamp(value.breath, .008, .035) : .02,
      sway: finite(value.sway) ? clamp(value.sway, 0, 1.5) : .6,
      breathPeriod: finite(value.breathPeriod) ? clamp(value.breathPeriod, 1800, 6000) : null,
      blinkPeriod: finite(value.blinkPeriod) ? clamp(value.blinkPeriod, 1800, 8000) : null
    };
  }

  function loadImage(src) {
    if (images.has(src)) return images.get(src);
    const promise = new Promise((resolve, reject) => {
      const image = new global.Image();
      image.decoding = "async";
      image.onload = async () => {
        try {
          if (typeof image.decode === "function") await image.decode();
          if (!image.naturalWidth || !image.naturalHeight) throw new Error("Empty artwork");
          resolve(image);
        } catch (error) { reject(error); }
      };
      image.onerror = () => reject(new Error("Artwork unavailable"));
      image.src = src;
    });
    images.set(src, promise);
    promise.catch(() => { if (images.get(src) === promise) images.delete(src); });
    return promise;
  }

  // Four sheets already contain alpha. Only opaque sheets need their edge-connected
  // dark backdrop removed; a protected rim keeps dark outlines and inner mouths.
  function removeBackdrop(data, width, height, nativeAlpha) {
    const pixels = data.data;
    const count = width * height;
    for (let i = 0; i < count; i++) {
      if (pixels[i * 4 + 3] < 9) pixels[i * 4 + 3] = 0;
    }
    if (nativeAlpha) return;
    const dark = new Uint8Array(count);
    const protect = new Uint8Array(count);
    const visited = new Uint8Array(count);
    const queue = new Uint32Array(count);
    for (let i = 0; i < count; i++) {
      const p = i * 4;
      dark[i] = pixels[p + 3] < 9 || (Math.max(pixels[p], pixels[p + 1], pixels[p + 2]) < 74 &&
        pixels[p] * .3 + pixels[p + 1] * .59 + pixels[p + 2] * .11 < 43) ? 1 : 0;
    }
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (dark[i] || pixels[i * 4 + 3] < 32) continue;
        for (let yy = Math.max(0, y - 2); yy <= Math.min(height - 1, y + 2); yy++) {
          for (let xx = Math.max(0, x - 2); xx <= Math.min(width - 1, x + 2); xx++) protect[yy * width + xx] = 1;
        }
      }
    }
    let head = 0, tail = 0;
    const add = i => {
      if (!visited[i] && dark[i] && (!protect[i] || pixels[i * 4 + 3] < 9)) {
        visited[i] = 1;
        queue[tail++] = i;
      }
    };
    for (let x = 0; x < width; x++) { add(x); add((height - 1) * width + x); }
    for (let y = 1; y < height - 1; y++) { add(y * width); add(y * width + width - 1); }
    while (head < tail) {
      const i = queue[head++];
      const x = i % width;
      pixels[i * 4 + 3] = 0;
      if (x) add(i - 1);
      if (x < width - 1) add(i + 1);
      if (i >= width) add(i - width);
      if (i < count - width) add(i + width);
    }
    // A soft one-pixel matte edge avoids a hard sticker outline.
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x;
        if (dark[i] && !visited[i] && (visited[i - 1] || visited[i + 1] || visited[i - width] || visited[i + width])) {
          pixels[i * 4 + 3] = Math.round(pixels[i * 4 + 3] * .45);
        }
      }
    }
  }

  function sampleColor(data, width, height, x, y, radius, fallback) {
    let red = 0, green = 0, blue = 0, count = 0;
    for (let yy = Math.max(0, Math.round(y - radius)); yy <= Math.min(height - 1, Math.round(y + radius)); yy++) {
      for (let xx = Math.max(0, Math.round(x - radius)); xx <= Math.min(width - 1, Math.round(x + radius)); xx++) {
        const i = (yy * width + xx) * 4;
        if (data[i + 3] < 150) continue;
        red += data[i]; green += data[i + 1]; blue += data[i + 2]; count++;
      }
    }
    return count ? `rgb(${Math.round(red / count)},${Math.round(green / count)},${Math.round(blue / count)})` : fallback;
  }

  function facePatch(source, shape, extraWidth, extraHeight) {
    const x = shape.x * source.width, y = shape.y * source.height;
    const width = Math.max(2, shape.w * source.width);
    const height = Math.max(2, shape.h * source.height);
    const patch = canvas(width * extraWidth, height * extraHeight);
    const context = patch.getContext("2d");
    context.translate(patch.width / 2, patch.height / 2);
    context.rotate(-shape.angle);
    context.drawImage(source, -x, -y);
    return { ...shape, x, y, width, height, patch };
  }

  function assetFor(profile) {
    const key = JSON.stringify(profile);
    if (cutouts.has(key)) return cutouts.get(key);
    const promise = loadImage(profile.src).then(image => {
      const [x, y, width, height] = profile.crop;
      if (x + width > image.naturalWidth + 1 || y + height > image.naturalHeight + 1) throw new Error("Artwork crop outside sheet");
      const scale = Math.min(1, MAX_TEXTURE / Math.max(width, height));
      const source = canvas(width * scale, height * scale);
      const context = source.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(image, x, y, width, height, 0, 0, source.width, source.height);
      let pixels = context.getImageData(0, 0, source.width, source.height);
      let transparent = 0;
      for (let i = 3; i < pixels.data.length; i += 4) if (pixels.data[i] < 9) transparent++;
      const nativeAlpha = transparent > source.width * source.height * .035;
      if (profile.excludePolygons.length) {
        context.save();
        context.globalCompositeOperation = "destination-out";
        for (const points of profile.excludePolygons) {
          context.beginPath();
          points.forEach(([xx, yy], i) => {
            if (i) context.lineTo(xx * source.width, yy * source.height);
            else context.moveTo(xx * source.width, yy * source.height);
          });
          context.closePath();
          context.fill();
        }
        context.restore();
        pixels = context.getImageData(0, 0, source.width, source.height);
      }
      for (const rect of profile.exclude) {
        const left = clamp(Math.floor(rect[0] * source.width), 0, source.width);
        const top = clamp(Math.floor(rect[1] * source.height), 0, source.height);
        const right = clamp(Math.ceil((rect[0] + rect[2]) * source.width), left, source.width);
        const bottom = clamp(Math.ceil((rect[1] + rect[3]) * source.height), top, source.height);
        for (let yy = top; yy < bottom; yy++) {
          for (let xx = left; xx < right; xx++) pixels.data[(yy * source.width + xx) * 4 + 3] = 0;
        }
      }
      removeBackdrop(pixels, source.width, source.height, nativeAlpha || profile.preserveBackdrop);
      // Reject empty or nearly empty cutouts before hiding the original artwork.
      let opaque = 0;
      for (let i = 3; i < pixels.data.length; i += 4) {
        if (pixels.data[i] > 32) opaque++;
      }
      if (opaque < source.width * source.height * .025) {
        throw new Error("Creature cutout is nearly empty");
      }
      context.putImageData(pixels, 0, 0);
      const eyes = profile.eyes.map(shape => {
        const eye = facePatch(source, shape, 1.1, 1.15);
        eye.upper = shape.color || sampleColor(pixels.data, source.width, source.height, eye.x, eye.y - eye.height * .72, Math.max(1, eye.width * .08), "#715c51");
        eye.lower = shape.color || sampleColor(pixels.data, source.width, source.height, eye.x, eye.y + eye.height * .69, Math.max(1, eye.width * .08), eye.upper);
        return eye;
      });
      return { source, width: source.width, height: source.height, eyes,
        mouth: profile.mouth ? facePatch(source, profile.mouth, 1.5, 2.4) : null };
    });
    cutouts.set(key, promise);
    promise.catch(() => { if (cutouts.get(key) === promise) cutouts.delete(key); });
    return promise;
  }

  function blinkAt(record) {
    const time = (clock + record.seed % 5700) % record.blinkPeriod;
    if (time > 240) return 0;
    if (time < 85) return smooth(time / 85);
    if (time < 130) return 1;
    return 1 - smooth((time - 130) / 110);
  }

  function faceSource(record, blink, opening) {
    const asset = record.asset;
    if (blink < .005 && opening < .005) return asset.source;
    if (!record.face) {
      record.face = canvas(asset.width, asset.height);
      record.faceContext = record.face.getContext("2d");
    }
    const ctx = record.faceContext;
    ctx.clearRect(0, 0, asset.width, asset.height);
    ctx.drawImage(asset.source, 0, 0);
    const mouth = asset.mouth;
    if (mouth && opening > .005) {
      const shift = mouth.height * .36 * opening;
      ctx.save();
      ctx.translate(mouth.x, mouth.y);
      ctx.rotate(mouth.angle);
      ctx.beginPath();
      ctx.ellipse(0, mouth.height * .15, mouth.width * .65, mouth.height * 1.1, 0, 0, Math.PI * 2);
      ctx.clip();
      // Reuse the painted lower jaw. Only its local hinge moves; the rest of the
      // head stays intact, and a curved cavity fills the newly opened space.
      ctx.fillStyle = mouth.color || "#25151f";
      ctx.beginPath();
      ctx.moveTo(-mouth.width * .45, -mouth.height * .1);
      ctx.quadraticCurveTo(0, mouth.height * (.15 + opening * 1.15), mouth.width * .45, -mouth.height * .1);
      ctx.quadraticCurveTo(0, -mouth.height * (.1 + opening * .1), -mouth.width * .45, -mouth.height * .1);
      ctx.fill();
      const half = mouth.patch.height / 2;
      const hinge = mouth.height * .2;
      ctx.drawImage(mouth.patch, 0, half + hinge, mouth.patch.width, half - hinge,
        -mouth.patch.width / 2, hinge + shift, mouth.patch.width, half - hinge);
      ctx.restore();
    }
    if (blink > .005) {
      for (const eye of asset.eyes) {
        ctx.save();
        ctx.translate(eye.x, eye.y);
        ctx.rotate(eye.angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, eye.width * .55, eye.height * .575, 0, 0, Math.PI * 2);
        ctx.clip();
        const lid = ctx.createLinearGradient(0, -eye.height / 2, 0, eye.height / 2);
        lid.addColorStop(0, eye.upper); lid.addColorStop(1, eye.lower);
        ctx.fillStyle = lid;
        ctx.fillRect(-eye.width, -eye.height, eye.width * 2, eye.height * 2);
        const open = Math.max(.035, 1 - blink);
        ctx.drawImage(eye.patch, -eye.patch.width / 2, -eye.patch.height * open / 2, eye.patch.width, eye.patch.height * open);
        if (blink > .7) {
          ctx.strokeStyle = "rgba(30,23,30,.75)";
          ctx.lineWidth = Math.max(.8, eye.height * .045);
          ctx.beginPath();
          ctx.moveTo(-eye.width * .43, 0);
          ctx.quadraticCurveTo(0, eye.height * .08, eye.width * .43, 0);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    return record.face;
  }

  function settle(record, now) {
    while (record.queue.length && record.queue[0].end <= now) {
      const completed = record.queue.shift();
      if (completed.state === "defeat") record.defeated = true;
      if (completed.state === "victory") record.terminalPending = false;
    }
    const first = record.queue[0];
    const action = first && first.start <= now ? first : null;
    const state = record.defeated ? "defeat" : action ? action.state : "idle";
    record.state = state;
    if (record.art.dataset.motionState !== state) record.art.dataset.motionState = state;
    return { state, progress: record.defeated ? 1 : action ? clamp((now - action.start) / action.duration, 0, 1) : 0 };
  }

  function poseFor(record, action) {
    const phase = clock / record.breathPeriod * Math.PI * 2 + record.phase;
    const pose = { x: 0, y: 0, rotation: 0, sx: 1, sy: 1, alpha: 1,
      breath: reduced ? 0 : Math.sin(phase) * record.profile.breath,
      sway: reduced ? 0 : Math.sin(phase * .71) * record.profile.sway,
      blink: reduced ? 0 : blinkAt(record), jaw: 0, tint: null, tintAlpha: 0 };
    if (!reduced && record.profile.kind === "float") pose.y -= (Math.sin(phase) + 1) * .008;
    if (!reduced && record.profile.kind === "winged") pose.sx += Math.sin(phase * 1.7) * .006;
    const p = action.progress;
    // Battle metadata is attached after createArtwork has mounted the cutout.
    // Read it here so late facing changes and remounted arena art remain correct.
    const side = record.art.dataset.battleSide || record.side;
    const flipped = side === "player" && record.art.dataset.pose === "left";
    const direction = (side === "enemy" ? -1 : 1) * (flipped ? -1 : 1);
    if (action.state === "attack" || action.state === "special") {
      const lunge = pulse(p, .15, .9), windup = pulse(p, 0, .25);
      pose.x = direction * (.073 * lunge - .018 * windup);
      pose.y -= .035 * lunge;
      pose.rotation = direction * (.045 * lunge - .025 * windup);
      pose.sx += .035 * lunge; pose.sy -= .035 * windup;
      pose.jaw = pulse(p, .08, .88) * (action.state === "special" ? 1 : .8);
      if (action.state === "special") { pose.tint = "#ffdc86"; pose.tintAlpha = lunge * .11; }
    } else if (action.state === "hit") {
      const impact = Math.sin(Math.PI * p);
      pose.x = -direction * .04 * impact + Math.sin(p * Math.PI * 5) * .012 * (1 - p);
      pose.rotation = -direction * .075 * impact; pose.sy -= .05 * impact;
      pose.blink = Math.max(pose.blink, impact * .94);
      pose.tint = "#ff695f"; pose.tintAlpha = .23 * impact;
    } else if (action.state === "guard") {
      const hold = Math.sin(Math.PI * p);
      pose.sy -= .09 * hold; pose.sx += .035 * hold;
      pose.tint = "#a7dfff"; pose.tintAlpha = hold * .13;
    } else if (action.state === "heal") {
      const lift = Math.sin(Math.PI * p);
      pose.y -= .018 * lift; pose.sy += .025 * lift;
      pose.tint = "#9ff0c6"; pose.tintAlpha = lift * .16;
    } else if (action.state === "victory") {
      const cheer = Math.abs(Math.sin(Math.PI * p * 2)) * (1 - p * .4);
      pose.y -= .055 * cheer; pose.rotation = Math.sin(Math.PI * p * 4) * .035 * (1 - p);
      pose.jaw = cheer * .55;
    } else if (action.state === "defeat") {
      const fall = smooth(p);
      pose.sy = 1 - fall * .62; pose.sx = 1 + fall * .055;
      pose.rotation = -direction * .13 * fall; pose.alpha = 1 - fall * .38;
      pose.breath *= 1 - fall; pose.sway *= 1 - fall; pose.blink = fall; pose.jaw = 0;
      pose.y = .015 * fall;
    }
    return pose;
  }

  function measure(record) {
    const bounds = record.art.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return false;
    record.width = bounds.width; record.height = bounds.height;
    record.dpr = Math.min(global.devicePixelRatio || 1, 1.5, 800 / Math.max(bounds.width, bounds.height));
    const width = Math.max(1, Math.round(bounds.width * record.dpr));
    const height = Math.max(1, Math.round(bounds.height * record.dpr));
    if (record.canvas.width !== width || record.canvas.height !== height) {
      record.canvas.width = width; record.canvas.height = height;
    }
    record.resize = false;
    return true;
  }

  function render(record) {
    try { paint(record); } catch (error) {
      // A failed frame must never hide the original creature or stop other creatures.
      record.art.classList.remove("motion-ready", "motion-framed");
      record.canvas?.remove();
      record.ready = false; record.failed = true; record.queue.length = 0;
    }
  }

  function paint(record) {
    if (!record.ready || !record.visible || !record.art.isConnected || doc.hidden || paused || pagePaused) return;
    if (record.defeated && record.renderedDefeat && !record.resize) return;
    if ((record.resize || !record.width) && !measure(record)) return;
    const action = settle(record, clock);
    const pose = poseFor(record, action);
    const framed = record.profile.framed;
    let frameBend = 0;
    if (framed) {
      // A painted portrait has no separable background behind its anatomy.
      // Keep that rectangle and its base continuous: deform inside its bounds,
      // instead of rotating/lunging an opaque tile away from the nameplate.
      pose.x = 0; pose.y = 0; pose.rotation = 0; pose.sx = 1; pose.sy = 1;
      const p = action.progress;
      if (action.state === "attack" || action.state === "special") frameBend = -.035 * pulse(p, .15, .9);
      else if (action.state === "hit") frameBend = .04 * Math.sin(Math.PI * p);
      else if (action.state === "guard") frameBend = .05 * Math.sin(Math.PI * p);
      else if (action.state === "heal") frameBend = -.025 * Math.sin(Math.PI * p);
      else if (action.state === "victory") frameBend = -.04 * Math.abs(Math.sin(Math.PI * p * 2)) * (1 - p * .4);
      else if (action.state === "defeat") frameBend = .16 * smooth(p);
    }
    const asset = record.asset;
    const source = faceSource(record, pose.blink, pose.jaw);
    const ctx = record.context;
    const width = record.width, height = record.height;
    ctx.setTransform(record.dpr, 0, 0, record.dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const scale = Math.min(width / asset.width, height / asset.height) * .82;
    const drawnWidth = asset.width * scale, drawnHeight = asset.height * scale;
    const anchorX = record.profile.anchor[0];
    const anchorY = Math.min(record.profile.anchor[1], record.profile.fixedBottom);
    const left = (width - drawnWidth) / 2, top = (height - drawnHeight) / 2;
    let pivotX = left + drawnWidth * anchorX + pose.x * width;
    let pivotY = top + drawnHeight * anchorY + pose.y * height;
    // Reserve lunge/rotation room without changing idle size. A conservative
    // transformed bound also keeps long tails and wing tips inside the canvas.
    const cos = Math.cos(pose.rotation), sin = Math.sin(pose.rotation);
    const corners = [
      [-asset.width * (anchorX + .025), -asset.height * (anchorY + .025)],
      [asset.width * (1 - anchorX + .025), -asset.height * (anchorY + .025)],
      [-asset.width * (anchorX + .025), asset.height * (1 - anchorY + .025)],
      [asset.width * (1 - anchorX + .025), asset.height * (1 - anchorY + .025)]
    ].map(([x, y]) => [scale * (x * pose.sx * cos - y * pose.sy * sin), scale * (x * pose.sx * sin + y * pose.sy * cos)]);
    const margin = Math.min(3, width * .015, height * .015);
    pivotX = clamp(pivotX, margin - Math.min(...corners.map(p => p[0])), width - margin - Math.max(...corners.map(p => p[0])));
    pivotY = clamp(pivotY, margin - Math.min(...corners.map(p => p[1])), height - margin - Math.max(...corners.map(p => p[1])));
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(pose.rotation);
    ctx.scale(scale * pose.sx, scale * pose.sy);
    ctx.globalAlpha = pose.alpha;
    // Horizontal mesh strips inflate the chest while the feet remain planted.
    // The same deformation carries eyes and jaw, so they cannot drift off-face.
    const bands = 16;
    const movingHeight = asset.height * record.profile.fixedBottom;
    const warpY = framed
      ? y => y + movingHeight * (frameBend - pose.breath * .5) * Math.sin(Math.PI * clamp(y / movingHeight, 0, 1))
      : y => y - pose.breath * asset.height * .45 * (1 - y / asset.height);
    for (let i = 0; i < bands; i++) {
      const sy = i * movingHeight / bands;
      const sh = Math.min(movingHeight - sy, movingHeight / bands + .5);
      const t = (sy + sh / 2) / asset.height;
      const chest = Math.sin(Math.PI * clamp((t - .1) / .85, 0, 1));
      const sw = asset.width * (1 + (framed ? 0 : pose.breath * chest));
      const dx = -asset.width * anchorX - (sw - asset.width) * anchorX + (framed ? 0 : pose.sway * Math.sin(t * Math.PI));
      const dy = warpY(sy) - asset.height * anchorY;
      const dh = warpY(sy + sh) - warpY(sy);
      ctx.drawImage(source, 0, sy, asset.width, sh, dx, dy, sw, dh);
    }
    ctx.restore();
    if (pose.tint && pose.tintAlpha > .001) {
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = pose.tint;
      ctx.globalAlpha = pose.tintAlpha;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
    if (record.profile.fixedBottom < 1) {
      const fixed = asset.height * record.profile.fixedBottom;
      const side = record.art.dataset.battleSide || record.side;
      const flipped = side === "player" && record.art.dataset.pose === "left";
      ctx.save();
      // The body still faces its opponent, but a painted name remains readable.
      if (flipped) { ctx.translate(width, 0); ctx.scale(-1, 1); }
      ctx.drawImage(asset.source, 0, fixed, asset.width, asset.height - fixed,
        left, top + fixed * scale, drawnWidth, (asset.height - fixed) * scale);
      ctx.restore();
    }
    if (ctx.isContextLost?.()) throw new Error("Creature canvas context lost");
    record.art.classList.add("motion-ready");
    if (record.profile.framed) record.art.classList.add("motion-framed");
    record.frames++;
    record.renderedDefeat = record.defeated;
  }

  function prepare(record) {
    if (record.ready || record.loading || record.failed || !record.visible || !record.art.isConnected) return;
    record.loading = true;
    assetFor(record.profile).then(asset => {
      if (records.get(record.art) !== record || !record.art.isConnected) return;
      const node = canvas(1, 1);
      const context = node.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      node.className = "scanborn-motion-canvas";
      node.setAttribute("aria-hidden", "true");
      record.canvas = node; record.context = context; record.asset = asset;
      record.ready = true; record.loading = false; record.resize = true;
      record.art.appendChild(node);
      // Opacity retains the original image's accessible alt and layout box.
      node.addEventListener("contextlost", () => {
        record.art.classList.remove("motion-ready", "motion-framed");
        record.ready = false; record.failed = true; record.queue.length = 0;
        node.remove();
      });
      render(record);
      wake();
    }).catch(() => {
      if (records.get(record.art) !== record) return;
      record.failed = true; record.loading = false;
      if (record.canvas) record.canvas.remove();
      record.art.classList.remove("motion-ready");
      record.art.classList.remove("motion-framed");
      record.ready = false;
      record.queue.length = 0;
    });
  }

  function stopFrame() {
    if (raf) global.cancelAnimationFrame(raf);
    raf = 0; previousStamp = null; nextPaint = clock;
  }

  function enabled() { return !paused && !pagePaused && !doc.hidden && !reduced; }

  function hasWork() {
    for (const record of records.values()) {
      if (!record.connected || (record.ready && record.visible && record.art.isConnected &&
        (!record.defeated || record.queue.length || record.resize))) return true;
    }
    return false;
  }

  function wake() {
    if (!enabled() || !hasWork()) { stopFrame(); return; }
    if (!raf) raf = global.requestAnimationFrame(tick);
  }

  function sweep() {
    for (const record of records.values()) {
      if (record.art.isConnected) {
        record.connected = true;
        if (!intersection) {
          const box = record.art.getBoundingClientRect();
          record.visible = box.width > 0 && box.height > 0 && box.bottom >= 0 && box.top <= (global.innerHeight || 10000);
          prepare(record);
        }
      } else if (record.connected || record.checkedConnection) unmount(record.art);
      else record.checkedConnection = true;
    }
  }

  function tick(stamp) {
    raf = 0;
    if (!enabled()) { previousStamp = null; return; }
    if (previousStamp !== null) clock += clamp(stamp - previousStamp, 0, 100);
    previousStamp = stamp;
    sweep();
    if (clock >= nextPaint) {
      const visible = [...records.values()].filter(record => record.ready && record.visible).length;
      nextPaint = clock + 1000 / (visible > 12 ? 20 : 24);
      for (const record of records.values()) render(record);
      frames++;
    }
    wake();
  }

  const intersection = typeof global.IntersectionObserver === "function" ? new global.IntersectionObserver(entries => {
    for (const entry of entries) {
      const record = records.get(entry.target);
      if (!record) continue;
      record.visible = Boolean(entry.isIntersecting);
      if (record.visible) { record.connected = record.art.isConnected; record.resize = true; prepare(record); if (reduced) render(record); }
    }
    wake();
  }, { rootMargin: "32px", threshold: .001 }) : null;

  const resizeObserver = typeof global.ResizeObserver === "function" ? new global.ResizeObserver(entries => {
    for (const entry of entries) {
      const record = records.get(entry.target);
      if (record) { record.resize = true; if (reduced) render(record); }
    }
    wake();
  }) : null;

  if (typeof global.MutationObserver === "function" && doc.documentElement) {
    new global.MutationObserver(() => {
      if (cleanupQueued) return;
      cleanupQueued = true;
      microtask(() => { cleanupQueued = false; sweep(); wake(); });
    }).observe(doc.documentElement, { childList: true, subtree: true });
  }

  function mount(art, meta = {}) {
    if (!art || typeof art.appendChild !== "function" || !art.classList) return null;
    // iOS WebKit can silently discard canvas backing stores while scrolling
    // a collection or battle. Keep native image rendering on iOS in every view.
    const ios = /iPad|iPhone|iPod/.test(global.navigator?.userAgent || "") ||
      (global.navigator?.platform === "MacIntel" && global.navigator?.maxTouchPoints > 1);
    if (ios) {
      // Keep WebKit on native images, but mark the creature for art-specific idle motion.
      // Do not replace the source or create a canvas: either can flicker on iPhone.
      if (typeof meta.name === "string") art.dataset.motionCreature = meta.name;
      art.classList.add("motion-native-idle");
      return null;
    }
    if (!supportsCanvas()) return null;
    const name = typeof meta.name === "string" ? meta.name : "";
    const existing = records.get(art);
    if (existing && existing.name === name) return existing.controller;
    if (existing) unmount(art);
    const profile = profileFor(name);
    if (!profile) return null;
    const seed = hash(name);
    const side = meta.side || art.dataset.battleSide;
    const record = {
      art, name, profile, seed, side,
      phase: (seed % 1000) / 1000 * Math.PI * 2,
      breathPeriod: profile.breathPeriod || 2700 + seed % 1300,
      blinkPeriod: profile.blinkPeriod || 3100 + (seed >>> 8) % 2900,
      connected: art.isConnected, checkedConnection: false, visible: !intersection,
      ready: false, loading: false, failed: false, resize: true, queue: [],
      state: "idle", defeated: false, terminalPending: false, frames: 0
    };
    record.controller = Object.freeze({
      play: state => play(art, state), destroy: () => unmount(art),
      get ready() { return record.ready; }, get state() { return record.state; }
    });
    records.set(art, record);
    art.dataset.motionState = "idle";
    intersection?.observe(art);
    resizeObserver?.observe(art);
    if (!intersection) { sweep(); prepare(record); }
    microtask(() => { sweep(); wake(); });
    wake();
    return record.controller;
  }

  function unmount(art) {
    const record = records.get(art);
    if (!record) return false;
    records.delete(art);
    intersection?.unobserve(art); resizeObserver?.unobserve(art);
    if (record.canvas) record.canvas.remove();
    art.classList.remove("motion-ready");
    art.classList.remove("motion-framed");
    delete art.dataset.motionState;
    record.queue.length = 0; record.ready = false;
    record.face = null; record.faceContext = null; record.asset = null;
    if (!hasWork()) stopFrame();
    return true;
  }

  function endOf(record) { return record.queue.length ? Math.max(clock, record.queue[record.queue.length - 1].end) : clock; }

  function trim(record) {
    settle(record, clock);
    // Keep the visible first action and discard obsolete intermediate clicks.
    if (record.queue.length > 1) record.queue = record.queue.slice(0, 1);
  }

  function append(record, state, start, duration) {
    record.queue.push({ state, start, duration, end: start + duration });
    if (record.queue.length > 4 || endOf(record) - clock > MAX_QUEUE_MS) {
      const last = record.queue.pop();
      trim(record);
      last.start = endOf(record); last.end = last.start + last.duration;
      record.queue.push(last);
    }
  }

  function terminal(record, state) {
    settle(record, clock);
    const first = record.queue[0];
    let start = clock;
    if (first && first.state !== "defeat" && first.state !== "victory") {
      const end = Math.min(first.end, Math.max(clock + 120, first.start + 220));
      record.queue = [{ ...first, end }];
      start = end;
    } else record.queue.length = 0;
    record.terminalPending = true;
    append(record, state, start, DURATIONS[state]);
  }

  function play(art, state) {
    const record = records.get(art);
    if (!record || record.failed || (state !== "idle" && !Object.hasOwn(DURATIONS, state))) return false;
    if (state === "idle") {
      record.queue.length = 0; record.defeated = false; record.renderedDefeat = false;
      record.terminalPending = false; record.state = "idle";
    } else if (record.defeated || record.terminalPending) return true;
    else if (reduced) {
      if (state === "defeat") { record.defeated = true; record.state = "defeat"; }
    } else if (state === "victory" || state === "defeat") terminal(record, state);
    else {
      settle(record, clock);
      if (endOf(record) - clock + DURATIONS[state] > MAX_QUEUE_MS) trim(record);
      append(record, state, endOf(record), DURATIONS[state]);
    }
    if (reduced) render(record);
    wake();
    return true;
  }

  function exchange(attackerArt, targetArt, options = {}) {
    const attacker = records.get(attackerArt), target = records.get(targetArt);
    if (!attacker || !target || attacker.failed || target.failed || attacker === target) return false;
    if (attacker.defeated || target.defeated || attacker.terminalPending || target.terminalPending) return true;
    if (reduced) return true;
    settle(attacker, clock); settle(target, clock);
    let start = Math.max(endOf(attacker), endOf(target));
    if (start - clock + 440 > MAX_QUEUE_MS) {
      trim(attacker); trim(target);
      start = Math.max(endOf(attacker), endOf(target));
    }
    const state = options.state === "special" ? "special" : "attack";
    append(attacker, state, start, 440);
    append(target, "hit", start + 100, 340);
    wake();
    return true;
  }

  function finish(winnerArt, loserArt) {
    const winner = records.get(winnerArt), loser = records.get(loserArt);
    if (!winner || !loser || winner.failed || loser.failed || winner === loser || reduced) {
      const won = play(winnerArt, "victory");
      const lost = play(loserArt, "defeat");
      return won && lost;
    }
    if (winner.terminalPending || loser.terminalPending || winner.defeated || loser.defeated) return true;
    settle(winner, clock); settle(loser, clock);
    // Preserve both exchanges of a normal turn, including a lethal counterattack.
    // Only a backlog from repeated clicks is shortened; terminal poses share a
    // start time after the final strike, never before it.
    let start = Math.max(endOf(winner), endOf(loser));
    if (start - clock > 1100) {
      winner.queue = winner.queue.slice(0, 2);
      loser.queue = loser.queue.slice(0, 2);
      start = Math.max(endOf(winner), endOf(loser));
      if (start - clock > 1100) {
        const factor = 1000 / (start - clock);
        for (const record of [winner, loser]) {
          for (const action of record.queue) {
            action.start = clock + (action.start - clock) * factor;
            action.duration *= factor;
            action.end = action.start + action.duration;
          }
        }
        start = Math.max(endOf(winner), endOf(loser));
      }
    }
    winner.terminalPending = true; loser.terminalPending = true;
    append(winner, "victory", start, DURATIONS.victory);
    append(loser, "defeat", start, DURATIONS.defeat);
    wake();
    return true;
  }

  function onPreference() {
    reduced = media.matches || manualReduced;
    stopFrame();
    if (reduced) {
      for (const record of records.values()) {
        if (record.queue.some(action => action.state === "defeat")) record.defeated = true;
        record.queue.length = 0;
        record.terminalPending = record.defeated;
        render(record);
      }
    } else wake();
  }

  if (typeof media.addEventListener === "function") media.addEventListener("change", onPreference);
  else if (typeof media.addListener === "function") media.addListener(onPreference);
  doc.addEventListener("visibilitychange", () => { if (doc.hidden) stopFrame(); else { for (const record of records.values()) if (reduced) render(record); wake(); } });
  global.addEventListener("pagehide", () => { pagePaused = true; stopFrame(); });
  global.addEventListener("pageshow", () => { pagePaused = false; sweep(); wake(); });
  global.addEventListener("resize", () => { for (const record of records.values()) record.resize = true; if (!intersection) sweep(); wake(); });
  if (!intersection) global.addEventListener("scroll", () => { sweep(); wake(); }, { passive: true });

  global.ScanbornMotion = Object.freeze({
    mount, play, exchange, finish, unmount,
    setReducedMotion(value) { manualReduced = value === true; onPreference(); },
    reset: art => play(art, "idle"),
    pause() { paused = true; stopFrame(); },
    resume() { paused = false; sweep(); wake(); },
    inspect(art) {
      const record = records.get(art);
      return record ? { name: record.name, state: record.state, ready: record.ready, visible: record.visible,
        failed: record.failed, defeated: record.defeated, frames: record.frames,
        queue: record.queue.map(({ state, start, end }) => ({ state, start, end })) } : null;
    },
    diagnostics() {
      const all = [...records.values()];
      return { mounted: all.length, ready: all.filter(r => r.ready).length,
        visible: all.filter(r => r.ready && r.visible).length, queued: all.reduce((sum, r) => sum + r.queue.length, 0),
        frames, scheduled: Boolean(raf), reducedMotion: reduced, paused: paused || pagePaused || doc.hidden,
        images: images.size, cutouts: cutouts.size, fpsCap: all.filter(r => r.ready && r.visible).length > 12 ? 20 : 24 };
    }
  });
})(window);

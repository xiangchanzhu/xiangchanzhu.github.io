// Optional artwork generator. The site itself uses the pre-rendered WebP.
const { join } = require('node:path');
const sharp = require('sharp');
const { exp, sqrt, cos, sin, PI, floor, abs, round, log, min, max } = Math;

// Coordinates in the landscape are independent of the sampling resolution.
const width = 640, height = 270, scale = 3;
const cols = width * scale, rows = height * scale;
const pixels = Buffer.alloc(cols * rows * 3);
const horizon = 184, moonX = 499, moonY = 59, radius = 22.5;

const rgb = hex => [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
const clamp = x => min(1, max(0, x));
const blend = (a, b, t) => a + (b - a) * t;
const gaussian = (x, center, sigma) => exp(-0.5 * ((x - center) / sigma) ** 2);

function mix(a, b, fraction) {
  const t = clamp(fraction);
  return [blend(a[0], b[0], t), blend(a[1], b[1], t), blend(a[2], b[2], t)];
}

function ease(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

function put(i, j, color) {
  const k = (j * cols + i) * 3;
  for (let h = 0; h < 3; h++) pixels[k + h] = round(color[h]);
}

function get(i, j) {
  const k = (j * cols + i) * 3;
  return [pixels[k], pixels[k + 1], pixels[k + 2]];
}

// A fixed seed makes both the mountain contours and reflections reproducible.
let seed = 417;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return (seed + 0.5) / 4294967296;
}
const normal = () => sqrt(-2 * log(random())) * cos(2 * PI * random());

// Between each pair of anchors, perturb the line by a Brownian bridge
// B(t) = W(t) - t W(1), sampled on a uniform grid of 64 subintervals.
function skyline(anchors, amplitude) {
  const n = 64, knots = [];
  for (let j = 0; j < anchors.length - 1; j++) {
    const w = [0];
    for (let i = 1; i <= n; i++) w[i] = w[i - 1] + normal() / sqrt(n);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      knots.push(blend(anchors[j], anchors[j + 1], t) + amplitude * (w[i] - t * w[n]));
    }
  }
  knots.push(anchors.at(-1));
  return Array.from({ length: cols }, (_, i) => {
    const x = i / (cols - 1) * (knots.length - 1);
    const k = floor(x);
    return blend(knots[k], knots[min(knots.length - 1, k + 1)], x - k);
  });
}

const base = rgb('0e3540'), gold = rgb('fff1c1'), cream = rgb('fff6d8');
const sky = rgb('7eaeac'), dawn = rgb('f3eacc'), mist = rgb('c5d5c2');
const haze = rgb('a0bfaf'), water = rgb('20515e'), light = rgb('fbeebd');

// From the distant ridges to the near shore, each layer has two ink colors,
// anchor heights and an amplitude for its fine-scale relief.
const hills = [
  ['8cb0a9', 'dce1cb', [90,95,96,98,72,83,60,78,101,110,93,110,94,114,80,87,68], 10],
  ['609191', 'c6d8c8', [113,112,151,108,82,60,55,96,96,89,113,139,112,126,112,73,55], 12],
  ['487f81', 'a5c1b6', [144,130,148,116,129,90,93,84,107,112,130,152,132,147,133,109,91], 9],
  ['28666e', '84a9a0', [178,190,195,170,115,111,83,59,85,110,112,134,154,158,144,122,109], 10],
  ['17505b', '538786', [183,114,140,124,111,129,155,109,125,133,151,164,188,171,157,139,116], 8],
  ['133f4b', '3f7073', [192,187,172,184,177,170,135,125,132,154,157,182,201,187,154,142,99], 7.5],
  ['0c3741', '23545a', [180,169,170,154,153,149,137,118,148,161,171,188,216,218,191,169,138], 6.6],
  ['0d343d', '123d45', [168,158,159,156,140,140,162,136,157,166,183,201,216,242,207,181,164], 5.5]
].map(([a, b, anchors, amplitude]) => ({
  top: rgb(a), bottom: rgb(b),
  contour: skyline(anchors, amplitude),
  peak: min(...anchors.slice(6)) - 4
}));

function landscape(i, x, y) {
  let color = mix(sky, dawn, y / 258);
  color = mix(color, gold, 0.82 * clamp(1 - Math.hypot((x - 478) / 241, (y - 88) / 184)));
  color = mix(color, cream, 0.92 * ease(radius + 0.33, radius - 0.33, Math.hypot(x - moonX, y - moonY)));
  for (let l = 0; l < hills.length; l++) {
    const hill = hills[l], edge = hill.contour[i];
    if (y + 0.4 < edge) continue;
    let ink = mix(hill.top, hill.bottom, (y - hill.peak) / (233 - hill.peak));
    if (l < 6) ink = mix(ink, gold, (0.47 - l * 0.032) * gaussian(x, moonX, 75) * ease(128, 192, y));
    color = mix(color, ink, ease(edge - 0.34, edge + 0.34, y));
  }
  return color;
}

// Spectral Galerkin approximation of du = u_xx dt + dW on (0,1) with
// homogeneous Dirichlet conditions and unit space-time white noise.
// Each sine mode starts in equilibrium and uses the exact OU transition.
function makeLake(count) {
  const modes = Array.from({ length: count }, (_, m) => {
    const w = (m + 1) * PI, variance = 1 / (2 * w * w);
    const basis = Float32Array.from({ length: cols }, (_, i) => Math.SQRT2 * sin(w * i / (cols - 1)));
    return { w, variance, basis, amplitude: normal() * sqrt(variance) };
  });
  const field = new Float32Array(cols);
  return function step(dt) {
    field.fill(0);
    for (const mode of modes) {
      const r = exp(-mode.w * mode.w * dt);
      mode.amplitude = mode.amplitude * r + normal() * sqrt(mode.variance * (1 - r * r));
      for (let i = 0; i < cols; i++) field[i] += mode.basis[i] * mode.amplitude;
    }
    return field;
  };
}

function paintLake() {
  const step = makeLake(145);
  let last;
  // Successive time slices displace the reflected hills and break up the light.
  for (let j = scale * horizon; j < rows; j++) {
    const y = j / scale, t = (y - horizon) / (height - horizon);
    const u = step(0.000052 / (1 + 5 * t)), dx = 0.8 + 3.4 * t;
    const before = last || u;
    last = u.slice();
    for (let i = 0; i < cols; i++) {
      const x = i / scale;
      const wave = (u[i] - before[i]) * 13;
      const wobble = (2 * u[i] + wave) * dx;
      const yi = min(horizon - 0.5, max(0, horizon - (y - horizon) * 1.13 + wobble * 0.89));
      const xi = clamp((x + wobble * 1.28) / (width - 1)) * (cols - 1);
      let color = get(round(xi), round(yi * scale));
      color = mix(color, haze, 0.28 - 0.16 * t);
      color = mix(color, water, 0.12 + 0.51 * t);
      const glint = gaussian(x + wave * (3 + 19 * t) + u[i] * 4, moonX, 4 + t * 8);
      const sheen = gaussian(x, moonX, 34 + 12 * t);
      color = mix(color, light, (0.17 + 0.12 * (1 - t)) * sheen + 0.87 * glint * (0.47 + 0.55 * wave));
      color = mix(color, wave > 0 ? mist : base, abs(wave) * (0.04 + 0.051 * t));
      color = mix(color, cream, glint * 0.93 * ease(0.24, 0.92, wave));
      const bank = (1 - ease(0.1, 1.45, y - horizon)) * gaussian(x, 491, 77) * ease(383, 436, x) * ease(615, 565, x);
      put(i, j, mix(color, cream, bank * 0.45));
    }
  }
}

function paintBanks() {
  const left = skyline([145,159,131,164,157,141,154,159,174,186,202,214,254,286,310,370,430], 4.3);
  const right = skyline([422,400,390,381,370,351,340,330,300,282,260,259,243,235,213,197,173], 4.8);
  for (let i = 0; i < cols; i++) {
    const x = i / scale, mask = ease(220, 535, x), edge = min(left[i], right[i]);
    const end = x < 465 ? 211 : 202;
    for (let j = 0; j < rows; j++) {
      const y = j / scale;
      let color = get(i, j);
      if (edge < end && y >= edge) {
        if (y < end) {
          color = mix(base, water, 0.1 * (y - edge) / (end - edge));
        } else if (y < end + (end - edge) * 0.74 + 1.6 * sin(j * 1.9)) {
          color = mix(color, base, 0.66 - 0.16 * (y - end) / (end - edge));
        }
      }
      put(i, j, mix(base, color, mask));
    }
  }
}

for (let j = 0; j < scale * horizon; j++) {
  for (let i = 0; i < cols; i++) put(i, j, landscape(i, i / scale, j / scale));
}
paintLake();
paintBanks();
sharp(pixels, { raw: { width: cols, height: rows, channels: 3 } })
  .resize(1600, 675)
  .webp({ quality: 95 })
  .toFile(join(__dirname, '..', 'assets', 'ink-lake.webp'));

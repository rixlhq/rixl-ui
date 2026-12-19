type Pick = (low: number, high: number) => number;

// Object-bounding-box gradient vectors fitted to each layer's visible band inside the circular crop
// so every fold shows an even highlight-to-shadow sweep instead of hiding dark stops below the next layer.
const gradientVectors = [
  {x1: 0.15, y1: 0.1, x2: 0.65, y2: 0.62},
  {x1: 0.22, y1: 0.04, x2: 0.7, y2: 0.54},
  {x1: 0.2, y1: 0.0, x2: 0.44, y2: 0.48},
  {x1: 0.28, y1: 0.0, x2: 0.62, y2: 0.68},
] as const;

// A single deterministic stream supplies both the artwork and the lighting.
// These shared seed parameters keep the color families stable.
function seededPicker(name: string): Pick {
  const hash = Array.from(name.normalize().toLowerCase()).reduce(
    (value, char) => Math.imul(value ^ char.codePointAt(0)!, 16777619),
    2166136261
  );
  let state = Math.imul(hash, 0x5881197f);
  return (low, high) => {
    state = (Math.imul(state, 1664525) + 1013906071) >>> 0;
    return low + ((high - low) * state) / 2 ** 32;
  };
}

function gradients(hue: number, pick: Pick) {
  const shift = pick(16, 32) * Math.cos(((hue - 6) * Math.PI) / 180);
  const chroma = pick(0.2, 0.245) + 0.035 * Math.cos((hue * Math.PI) / 180);
  const lightness = pick(0.59, 0.68);
  const tone = (light: number, saturation: number, offset = 0) =>
    `oklch(${Math.min(0.98, Math.max(0.18, light)).toFixed(3)} ${(chroma * saturation).toFixed(3)} ${((hue + offset + 360) % 360).toFixed(2)})`;

  const glint = tone(pick(0.92, 0.97), 0.3, shift * 0.1);
  const lit = tone(lightness + 0.16, 0.64, shift * 0.1);
  const base = tone(lightness, 1, -shift * 0.24);
  const shade = tone(lightness - 0.22, 0.8, -shift * 0.9);
  const deep = tone(lightness - 0.36, 0.48, -shift);
  return {
    shadow: deep,
    stops: [
      [glint, lit, base],
      [lit, base, shade, deep],
      [glint, lit, base, shade],
      [lit, base, shade, deep],
    ],
  };
}

function folds(pick: Pick) {
  const num = (low: number, high: number) => Math.round(pick(low, high));

  // Back sheet sweeps from mid-left up to top-right, opening the bright sky corner and upper-right crease.
  const back = `M-20 ${num(54, 76)} C${num(10, 36)} ${num(24, 48)} ${num(34, 62)} ${num(6, 26)} ${num(54, 84)} -15H130V130H-20Z`;

  // Highlight sheet crosses the middle below the sky corner, alternating between an arch and a valley.
  const hLeft = num(34, 46);
  const hRight = num(26, 46);
  const arch = pick(0, 1) > 0.5;
  const hC1y = arch ? num(48, 64) : num(18, 32);
  const hC2y = arch ? num(16, 34) : num(46, 62);
  const highlight = `M-20 ${hLeft} C${num(16, 40)} ${hC1y} ${num(54, 82)} ${hC2y} 120 ${hRight}V130H-20Z`;

  // Front sheet anchors the lower third with an opposing curve so neither highlight nor foreground shrinks to a sliver.
  const fLean = pick(-8, 8);
  const fLeft = Math.round(pick(64, 74) + fLean * 0.5);
  const fRight = Math.round(pick(62, 74) - fLean * 0.5);
  const fBow = pick(0, 1) > 0.4 ? -1 : 1;
  const front = `M-20 ${fLeft} C${num(18, 42)} ${Math.round(64 + fBow * pick(6, 16))} ${num(56, 82)} ${Math.round(64 - fBow * pick(6, 16))} 120 ${fRight}V130H-20Z`;
  return [back, highlight, front];
}

export function avatarFolds(name: string) {
  const pick = seededPicker(name);
  const hue = pick(0, 360);
  const {shadow, stops} = gradients(hue, pick);
  const sign = pick(0, 1) > 0.5 ? 1 : -1;
  // Keep rotation in a top-lit diagonal arc and mirror half of the folds horizontally for variety without upside-down lighting.
  const angle = Math.round(sign * pick(10, 32));
  const flip = pick(0, 1) > 0.5;
  return {angle, flip, shadow, gradients: stops, vectors: gradientVectors, paths: folds(pick)};
}

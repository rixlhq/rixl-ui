type Pick = (low: number, high: number) => number;
type Range = [number, number];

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
    `oklch(${light.toFixed(3)} ${(chroma * saturation).toFixed(3)} ${((hue + offset + 360) % 360).toFixed(2)})`;

  const glint = tone(pick(0.92, 0.97), 0.3, shift * 0.1);
  const lit = tone(lightness + 0.16, 0.64, shift * 0.1);
  const base = tone(lightness, 1, -shift * 0.24);
  const shade = tone(lightness - 0.24, 0.81, -shift);
  const deep = tone(lightness - 0.4, 0.46, -shift);
  return [
    [glint, lit, base],
    [lit, base, shade, deep],
    [glint, lit, base, shade],
    [base, shade, deep],
  ];
}

function folds(pick: Pick) {
  const point = (x: Range, y: Range) => `${Math.round(pick(x[0], x[1]))} ${Math.round(pick(y[0], y[1]))}`;

  const back = `M-30 ${Math.round(pick(58, 119))} C${point([-8, 52], [-3, 65])} ${point([20, 104], [18, 85])} ${Math.round(pick(47, 136))} -30H135V130H-30Z`;
  const highlight = `M-30 ${Math.round(pick(-35, 21))} C${point([12, 65], [-26, 16])} ${point([-18, 54], [66, 96])} 130 ${Math.round(pick(0, 40))}V130H-30Z`;
  const front = `M-30 ${Math.round(pick(52, 102))} C${point([10, 57], [93, 118])} ${point([33, 89], [27, 49])} 130 ${Math.round(pick(61, 107))}V130H-30Z`;
  return [back, highlight, front];
}

export function avatarFolds(name: string) {
  const pick = seededPicker(name);
  const hue = pick(0, 360);
  const stops = gradients(hue, pick);
  const angle = Math.round(pick(-180, 180));
  return {angle, gradients: stops, paths: folds(pick)};
}

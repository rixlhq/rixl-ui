export type GlassRim = "static" | "glow" | "sweep";

export type GlassProps = {
  /** Primary and secondary buttons use glass by default. Pass false for a flat fill. */
  glass?: boolean;
  /** Use "static" to add a rim without a glass fill. Legacy motion values render the same rim. */
  rim?: GlassRim;
};

/** @deprecated The preset draws the rim without extra elements. */
export function GlassLayers(_props: {rim?: GlassRim}) {
  return null;
}

// A bg-* utility lets cn remove the entire gradient when a consumer supplies a fill.
const glassSurface = "rixl-glass rixl-control bg-rixl-glass text-(color:--rixl-glass-ink)";
export const glassControl = `${glassSurface} shadow-(--rixl-glass-shadow)`;

/** Glass with focus handled by the field or its enclosing control. */
export const glassField = `${glassSurface} rixl-field shadow-none`;

export function glassClass(glass: GlassProps["glass"], rim?: GlassRim) {
  if (glass) return glassControl;
  return rim && "rixl-rim";
}

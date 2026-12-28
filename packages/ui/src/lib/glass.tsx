import {cn} from "./cn";

export type GlassRim = "static" | "glow" | "sweep";

export type GlassProps = {
  /** Filled buttons and badges use glass by default. Pass true over media to blur what is behind, or false for a flat fill. */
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

/** Blurs what is behind the glass. Costly on every frame, so only for surfaces that float over content. */
export const glassBlur = "rixl-blur";

/** Glass with focus handled by the field or its enclosing control. */
export const glassField = `${glassSurface} rixl-field shadow-none`;

export const primaryGlass = cn(
  "text-rixl-primary-fg shadow-sm [--rixl-glass-stops:var(--rixl-primary-stops)]",
  "[--rixl-glass-solid:var(--rixl-primary)] [--rixl-glass-ink:var(--rixl-primary-fg)]",
  "[--rixl-glass-hover:var(--rixl-primary-hover)] [--rixl-glass-active:var(--rixl-primary-active)]"
);

export function glassClass(glass: GlassProps["glass"], rim?: GlassRim) {
  if (glass) return glassControl;
  return rim && "rixl-rim";
}

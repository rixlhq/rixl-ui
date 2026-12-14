import type {ReactNode} from "react";

export type GlassRim = "static" | "glow" | "sweep";

export type GlassProps = {
  /** Primary and secondary buttons use glass by default. Pass false for a flat fill. */
  glass?: boolean;
  /** Glow and Sweep require the optional glass-motion.css import. */
  rim?: GlassRim;
};

/** Use inside a custom glass control with data-rim={rim}. */
export function GlassLayers({rim}: {rim?: GlassRim}) {
  if (rim !== "glow") return null;
  return (
    <>
      <span className="rixl-cw" aria-hidden="true" />
      <span className="rixl-ccw" aria-hidden="true" />
    </>
  );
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

export function withGlassLayers(children: ReactNode, rim?: GlassRim) {
  // Keep the same fragment depth so changing the rim never remounts nested controls.
  if (children == null && rim !== "glow") return children;
  return (
    <>
      {children}
      <GlassLayers rim={rim} />
    </>
  );
}

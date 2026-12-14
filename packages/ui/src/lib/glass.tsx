import type {ReactNode} from "react";

export type GlassRim = "static" | "glow" | "sweep";

export type GlassProps = {
  /** Pearl is the default on secondary buttons. Pass false to keep the flat variant. */
  glass?: "original" | "pearl" | false;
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

export function glassAttributes(glass: GlassProps["glass"], rim?: GlassRim) {
  return {"data-surface": glass || undefined, "data-rim": rim};
}

// A bg-* utility lets cn remove the entire gradient when a consumer supplies a fill.
export const pearlControl = "rixl-glass rixl-control bg-rixl-glass text-(color:--rixl-ink) shadow-none";

/** Pearl with focus handled by the field or its enclosing control. */
export const pearlField = `${pearlControl} rixl-field`;

export function glassClass(glass: GlassProps["glass"], rim?: GlassRim) {
  if (glass === "pearl") return pearlControl;
  if (glass) return "rixl-glass";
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

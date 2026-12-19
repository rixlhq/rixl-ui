import {Children, Fragment, forwardRef, isValidElement, useId, useMemo, type ReactNode} from "react";
import {Avatar as AvatarPrimitive} from "@base-ui/react/avatar";
import {cn} from "../../lib/cn";
import {avatarFolds} from "./avatar-folds";

/**
 * Rixl Avatar — photo with deterministic generated fold artwork.
 *
 * Built on Base UI's Avatar primitive. Composed of two subcomponents:
 *
 * - `Avatar` — circular root (default `size-8`). Renders deterministic fold
 *   artwork from `name` (or a child `AvatarImage`'s `alt`) when no image is
 *   present, while it loads, or if loading fails.
 * - `AvatarImage` — the photo; hides itself while loading or on error.
 */
interface AvatarProps extends AvatarPrimitive.Root.Props {
  /** Name used to generate deterministic fold artwork when no image is shown. */
  name?: string;
}

function AvatarFoldsArtwork({name}: {name: string}) {
  const id = useId();
  const art = useMemo(() => avatarFolds(name), [name]);
  return (
    <>
      <svg className="size-full" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          {art.gradients.map((colors, index) => {
            const vector = art.vectors[index];
            return (
              <linearGradient key={index} id={`${id}-${index}`} x1={vector.x1} y1={vector.y1} x2={vector.x2} y2={vector.y2}>
                {colors.map((color, stop) => (
                  <stop key={stop} offset={stop / (colors.length - 1)} stopColor={color} />
                ))}
              </linearGradient>
            );
          })}
          <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="-2.5" stdDeviation="4" floodColor={art.shadow} floodOpacity="0.18" />
          </filter>
        </defs>
        <g transform={art.flip ? `rotate(${art.angle} 50 50) translate(100 0) scale(-1 1)` : `rotate(${art.angle} 50 50)`}>
          <rect x="-30" y="-30" width="160" height="160" fill={`url(#${id}-0)`} />
          {art.paths.map((path, index) => (
            <path key={index} d={path} fill={`url(#${id}-${index + 1})`} filter={`url(#${id}-shadow)`} />
          ))}
        </g>
      </svg>
      <span aria-hidden="true" className="inset-ring-rixl-fg/10 absolute inset-0 rounded-full inset-ring" />
    </>
  );
}

function findImageAlt(children: ReactNode): string | undefined {
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{alt?: string; children?: ReactNode}>(child)) continue;
    if (child.type === AvatarImage) return child.props.alt;
    if (child.type === Fragment) {
      const nested = findImageAlt(child.props.children);
      if (nested !== undefined) return nested;
    }
  }
  return undefined;
}

const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar({className, name, children, ...props}, ref) {
  const seed = name?.trim() || findImageAlt(children)?.trim() || undefined;
  return (
    <AvatarPrimitive.Root
      ref={ref}
      data-slot="avatar"
      className={cn("relative flex size-8 shrink-0 overflow-hidden rounded-full", className)}
      {...props}
    >
      {children}
      {seed ? (
        <AvatarPrimitive.Fallback
          data-slot="avatar-fallback"
          className="bg-rixl-surface-muted relative flex size-full items-center justify-center rounded-full"
        >
          <AvatarFoldsArtwork name={seed} />
        </AvatarPrimitive.Fallback>
      ) : null}
    </AvatarPrimitive.Root>
  );
});
Avatar.displayName = "Avatar";

const AvatarImage = forwardRef<HTMLImageElement, AvatarPrimitive.Image.Props>(function AvatarImage({className, ...props}, ref) {
  return (
    <AvatarPrimitive.Image
      ref={ref}
      data-slot="avatar-image"
      className={cn("aspect-square size-full object-cover", className)}
      {...props}
    />
  );
});
AvatarImage.displayName = "AvatarImage";

export {Avatar, AvatarImage};
export type AvatarImageProps = AvatarPrimitive.Image.Props;
export type {AvatarProps};

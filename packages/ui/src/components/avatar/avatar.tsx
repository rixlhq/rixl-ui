import {Children, Fragment, createContext, forwardRef, isValidElement, useContext, useId, useMemo, type ReactNode} from "react";
import {Avatar as AvatarPrimitive} from "@base-ui/react/avatar";
import {cn} from "../../lib/cn";
import {avatarFolds} from "./avatar-folds";

/**
 * Rixl Avatar — image with generated fold artwork, initials or icon fallback.
 *
 * Ported from dashboard's shadcn Avatar (Base UI Avatar primitive).
 * Composed of three subcomponents:
 *
 * - `Avatar` — the root (circular, fixed size-8). Automatically renders
 *   deterministic fold artwork from `name` (or a child `AvatarImage`'s `alt`)
 *   when no `AvatarFallback` is supplied.
 * - `AvatarImage` — the image; hides itself while loading or on error.
 * - `AvatarFallback` — shown while the image loads or when it fails.
 *   Pass `name` (or let it inherit `Avatar`'s `name`) for generated folds,
 *   or pass children for initials/an icon.
 *
 * Class names swapped to `--rixl-*` tokens per the hybrid policy.
 */
const AvatarNameContext = createContext<string | undefined>(undefined);

interface AvatarProps extends AvatarPrimitive.Root.Props {
  /** Name used to generate deterministic fold artwork when no AvatarFallback is rendered. */
  name?: string;
}

interface AvatarFallbackProps extends AvatarPrimitive.Fallback.Props {
  /** Name used to generate deterministic fold artwork when no children are supplied. */
  name?: string;
}

const fallbackBaseClasses =
  "bg-rixl-surface-muted font-semibold tracking-tight relative flex size-full items-center justify-center rounded-full";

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

function inspectChildren(children: ReactNode): {hasFallback: boolean; imageAlt?: string} {
  let hasFallback = false;
  let imageAlt: string | undefined;
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{alt?: string; children?: ReactNode}>(child)) continue;
    if (child.type === AvatarFallback) {
      hasFallback = true;
    } else if (child.type === AvatarImage) {
      imageAlt = imageAlt ?? child.props.alt;
    } else if (child.type === Fragment) {
      const nested = inspectChildren(child.props.children);
      hasFallback = hasFallback || nested.hasFallback;
      imageAlt = imageAlt ?? nested.imageAlt;
    }
  }
  return {hasFallback, imageAlt};
}

const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar({className, name, children, ...props}, ref) {
  const {hasFallback, imageAlt} = inspectChildren(children);
  const contextName = name?.trim() || undefined;
  const seed = contextName ?? (imageAlt?.trim() || undefined);
  return (
    <AvatarNameContext.Provider value={contextName}>
      <AvatarPrimitive.Root
        ref={ref}
        data-slot="avatar"
        className={cn("relative flex size-8 shrink-0 overflow-hidden rounded-full", className)}
        {...props}
      >
        {children}
        {!hasFallback && seed ? (
          <AvatarPrimitive.Fallback data-slot="avatar-fallback" className={fallbackBaseClasses}>
            <AvatarFoldsArtwork name={seed} />
          </AvatarPrimitive.Fallback>
        ) : null}
      </AvatarPrimitive.Root>
    </AvatarNameContext.Provider>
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

const AvatarFallback = forwardRef<HTMLSpanElement, AvatarFallbackProps>(function AvatarFallback(
  {className, name, children, ...props},
  ref
) {
  const contextName = useContext(AvatarNameContext);
  const seed = name === undefined ? contextName : name.trim() || undefined;
  const content = children ?? (seed ? <AvatarFoldsArtwork name={seed} /> : null);
  return (
    <AvatarPrimitive.Fallback ref={ref} data-slot="avatar-fallback" className={cn(fallbackBaseClasses, className)} {...props}>
      {content}
    </AvatarPrimitive.Fallback>
  );
});
AvatarFallback.displayName = "AvatarFallback";

export {Avatar, AvatarImage, AvatarFallback};
export type AvatarImageProps = AvatarPrimitive.Image.Props;
export type {AvatarProps, AvatarFallbackProps};

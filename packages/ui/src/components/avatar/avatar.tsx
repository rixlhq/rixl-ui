import {
  Children,
  Fragment,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {Avatar as AvatarPrimitive} from "@base-ui/react/avatar";
import {cn} from "../../lib/cn";
import {avatarFolds} from "./avatar-folds";

/**
 * Rixl Avatar — photo with deterministic generated fold artwork.
 *
 * Built on Base UI's Avatar primitive. Composed of two subcomponents:
 *
 * - `Avatar` — circular root (default `size-8`). Renders a muted gray
 *   surface while a child `AvatarImage` loads, and deterministic fold artwork
 *   (from `name` or `AvatarImage` `alt`) when no image is provided or if
 *   loading fails.
 * - `AvatarImage` — the photo. Mounted immediately (`keepMounted` by default)
 *   so cached images paint on reload before hydration completes.
 */
type ImageStatus = Parameters<NonNullable<AvatarPrimitive.Image.Props["onLoadingStatusChange"]>>[0];

const AvatarStatusContext = createContext<((status: ImageStatus) => void) | undefined>(undefined);

interface AvatarProps extends AvatarPrimitive.Root.Props {
  /** Name used to generate deterministic fold artwork when no image is shown or loading fails. */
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

function inspectChildren(children: ReactNode): {hasImage: boolean; imageAlt?: string} {
  let hasImage = false;
  let imageAlt: string | undefined;
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{alt?: string; children?: ReactNode}>(child)) continue;
    if (child.type === AvatarImage) {
      hasImage = true;
      imageAlt = imageAlt ?? child.props.alt;
    } else if (child.type === Fragment) {
      const nested = inspectChildren(child.props.children);
      hasImage = hasImage || nested.hasImage;
      imageAlt = imageAlt ?? nested.imageAlt;
    }
  }
  return {hasImage, imageAlt};
}

function resolveSeed(name?: string, imageAlt?: string) {
  return name?.trim() || imageAlt?.trim() || undefined;
}

const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar({className, name, children, ...props}, ref) {
  const [status, setStatus] = useState<ImageStatus>("idle");
  const {hasImage, imageAlt} = inspectChildren(children);
  const seed = resolveSeed(name, imageAlt);
  const showFolds = seed !== undefined && (!hasImage || status === "error");
  return (
    <AvatarStatusContext.Provider value={setStatus}>
      <AvatarPrimitive.Root
        ref={ref}
        data-slot="avatar"
        className={cn("relative flex size-8 shrink-0 overflow-hidden rounded-full", className)}
        {...props}
      >
        {showFolds || hasImage ? (
          <AvatarPrimitive.Fallback
            data-slot="avatar-fallback"
            className="bg-rixl-surface-muted absolute inset-0 flex size-full items-center justify-center rounded-full"
          >
            {showFolds ? <AvatarFoldsArtwork name={seed} /> : null}
          </AvatarPrimitive.Fallback>
        ) : null}
        {children}
      </AvatarPrimitive.Root>
    </AvatarStatusContext.Provider>
  );
});
Avatar.displayName = "Avatar";

const AvatarImage = forwardRef<HTMLImageElement, AvatarPrimitive.Image.Props>(function AvatarImage(
  {className, keepMounted = true, onLoadingStatusChange, ...props},
  ref
) {
  const reportStatus = useContext(AvatarStatusContext);
  const handleLoadingStatusChange = useCallback(
    (status: ImageStatus) => {
      reportStatus?.(status);
      onLoadingStatusChange?.(status);
    },
    [reportStatus, onLoadingStatusChange]
  );
  return (
    <AvatarPrimitive.Image
      ref={ref}
      data-slot="avatar-image"
      keepMounted={keepMounted}
      onLoadingStatusChange={handleLoadingStatusChange}
      className={cn("relative aspect-square size-full object-cover data-[error]:hidden data-[loading]:hidden", className)}
      {...props}
    />
  );
});
AvatarImage.displayName = "AvatarImage";

export {Avatar, AvatarImage};
export type AvatarImageProps = AvatarPrimitive.Image.Props;
export type {AvatarProps};

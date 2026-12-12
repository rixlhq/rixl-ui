import type {ReactNode} from "react";

export function Guide({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="docs-page-heading mb-0!">
          <h1 tabIndex={-1}>{title}</h1>
          <p>{description}</p>
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

export function Usage({title, children}: {title: string; children: ReactNode}) {
  return (
    <section className="mt-10 grid min-w-0 gap-4 border-t border-rixl-border pt-6 lg:grid-cols-[1fr_3fr]">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <div className="grid min-w-0 gap-4 text-sm leading-relaxed text-rixl-fg-muted">{children}</div>
    </section>
  );
}

export function Artwork({name, alt, thumbnail = false}: {name: string; alt: string; thumbnail?: boolean}) {
  const base = `/return/${name}`;
  return (
    <img
      alt={alt}
      width={1200}
      height={800}
      className="size-full object-cover"
      src={`${base}-480.webp`}
      srcSet={`${base}-480.webp 480w, ${base}-1200.webp 1200w`}
      sizes={thumbnail ? "160px" : "(min-width: 1280px) 1024px, 100vw"}
    />
  );
}

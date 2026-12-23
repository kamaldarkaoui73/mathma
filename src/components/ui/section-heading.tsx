import { cn } from "@/lib/utils";

/** Small label + heading block used to introduce a section. */
export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "start" | "center";
  className?: string;
  as?: "h1" | "h2" | "h3";
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  className,
  as: Heading = "h2",
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", align === "center" ? "mx-auto text-center" : "text-start", className)}>
      {eyebrow ? (
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-turquoise-600">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-turquoise-500" />
          {eyebrow}
        </p>
      ) : null}
      <Heading
        className={cn(
          "text-balance font-extrabold tracking-tight text-navy-900",
          Heading === "h1" ? "text-3xl sm:text-4xl lg:text-5xl" : "text-2xl sm:text-3xl",
        )}
      >
        {title}
      </Heading>
      {subtitle ? <p className="mt-3 text-pretty text-base leading-relaxed text-ink-muted">{subtitle}</p> : null}
    </div>
  );
}

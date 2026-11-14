import { CheckCircle2 } from "lucide-react";

type Props = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  bullets?: string[];
};

export function PageHero({ eyebrow, title, subtitle, bullets }: Props) {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 55% 50% at 50% 30%, hsl(var(--primary) / 0.08), transparent 70%)",
        }}
      />
      <div className="mx-auto max-w-6xl px-6 py-14 text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          {eyebrow}
        </p>
        <h1 className="font-display text-5xl font-bold leading-tight md:text-6xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
            {subtitle}
          </p>
        )}
        {bullets && bullets.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            {bullets.map((b) => (
              <span key={b} className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-primary" />
                {b}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default PageHero;

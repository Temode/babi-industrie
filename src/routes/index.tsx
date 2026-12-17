import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Factory } from "lucide-react";

const description =
  "La page d’accueil de Babi-industrie. Notre nouveau site est en préparation.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Babi-industrie | Notre nouveau site arrive bientôt" },
      { name: "description", content: description },
      { property: "og:title", content: "Babi-industrie" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="relative flex min-h-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col px-6 py-7 sm:px-10 lg:px-16">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-6">
          <p className="text-lg font-bold tracking-tight sm:text-xl">
            Babi<span className="text-primary">—</span>industrie
          </p>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground sm:text-sm">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            En préparation
          </div>
        </header>

        <section className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20 lg:py-20">
          <div className="max-w-3xl">
            <div className="mb-7 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary sm:text-sm">
              <span className="h-px w-10 bg-primary" aria-hidden="true" />
              Bienvenue chez Babi-industrie
            </div>
            <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-7xl xl:text-8xl">
              Notre nouveau site arrive bientôt.
            </h1>
            <p className="mt-7 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Nous préparons votre prochaine expérience en ligne. Revenez très
              prochainement pour découvrir Babi-industrie.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:mx-0" aria-hidden="true">
            <div className="absolute -inset-5 translate-x-4 translate-y-4 border border-primary/30" />
            <div className="relative flex aspect-square flex-col justify-between overflow-hidden bg-foreground p-8 text-background sm:p-10">
              <div className="flex items-start justify-between">
                <Factory className="size-10 text-primary" strokeWidth={1.5} />
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-background/60">
                  Babi-industrie
                </span>
              </div>
              <div>
                <div className="mb-8 grid grid-cols-4 items-end gap-2">
                  <span className="h-12 bg-background/15" />
                  <span className="h-20 bg-background/25" />
                  <span className="h-28 bg-primary" />
                  <span className="h-36 bg-background/40" />
                </div>
                <div className="flex items-center justify-between border-t border-background/20 pt-5">
                  <span className="text-sm text-background/70">À très bientôt</span>
                  <ArrowRight className="size-5 text-primary" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer className="flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>© {new Date().getFullYear()} Babi-industrie</p>
          <p>Une nouvelle adresse, bientôt disponible.</p>
        </footer>
      </div>
    </main>
  );
}

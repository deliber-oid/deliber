import Link from "next/link";
import { sortedArticles } from "@/config/library";
import { Arrow, ArrowLink, GUTTER, H2, Label } from "@/components/web/ui";
import { cn } from "@/lib/utils";

const shapes = ["rounded-full bg-rose", "bg-ochre", "bg-leaf", "rounded-full bg-ink", "bg-vermilion", "rounded-full bg-ochre"] as const;

export function WebCarousel() {
  const stories = sortedArticles()
    .slice(0, 6)
    .map((article, index) => ({
      slug: article.slug,
      image: article.cover.src,
      focus: "center",
      shape: shapes[index % shapes.length],
      story: { slug: article.slug, title: article.title, description: article.dek },
    }));
  // Con pocas publicaciones, la banda se repite hasta tener al menos seis tarjetas, para que nunca quede un hueco al desplazarse.
  const band = stories.length ? Array.from({ length: Math.ceil(6 / stories.length) }, () => stories).flat() : [];
  const loop = [...band, ...band];

  return (
    <section id="inicio-publicaciones" className="border-b border-rule">
      <div className={cn("flex items-end justify-between gap-6 border-b border-rule py-[clamp(1.5rem,4vh,3rem)]", GUTTER)}>
        <div>
          <Label className="text-graphite">Publicaciones</Label>
          <h2 className={cn(H2, "mt-4 max-w-[12ch]")}>Últimas publicaciones</h2>
        </div>
        <ArrowLink href="/publicaciones" tone="line" className="shrink-0">
          Ver más
        </ArrowLink>
      </div>

      <div className="overflow-hidden">
        <div className="carousel-shift flex w-max">
          {loop.map(({ slug, image, focus, shape, story }, index) => {
            const clone = index >= stories.length;
            return (
              <article key={`${slug}-${index}`} className="w-[min(78vw,22rem)] shrink-0 border-r border-rule">
                <Link
                  href={`/publicaciones/${story.slug}`}
                  tabIndex={clone ? -1 : undefined}
                  aria-hidden={clone ? true : undefined}
                  className="carousel-card group flex h-full flex-col"
                >
                  <div className="flex items-center justify-between px-5 py-4">
                    <Label className="text-graphite">{String((index % stories.length) + 1).padStart(2, "0")}</Label>
                    <span className={cn("size-3", shape)} aria-hidden="true" />
                  </div>
                  <div className="aspect-[4/3] overflow-hidden border-y border-rule">
                    <img
                      src={image}
                      alt=""
                      className="h-full w-full object-cover grayscale transition-[filter] duration-500 group-hover:grayscale-0"
                      style={{ objectPosition: focus }}
                    />
                  </div>
                  <div className="carousel-card-copy flex flex-1 flex-col px-5 pt-5 pb-6">
                    <p className="line-clamp-2 min-h-[2lh] text-sm leading-relaxed text-graphite">{story.description}</p>
                    <div className="mt-6 flex items-end justify-between gap-4">
                      <p className="line-clamp-2 max-w-[14ch] text-[1.6rem] leading-[0.95] tracking-[-0.02em] uppercase">
                        {story.title}
                      </p>
                      <Arrow className="mb-1 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

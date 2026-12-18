import { Reveal } from '../motion/Reveal';

/** Mise en page éditoriale des pages de texte (mentions, CGV, livraison…). */
export function TextPage({ kicker, title, intro, sections, aside }: { kicker?: string; title: string; intro: string; sections: { h: string; p: string[] }[]; aside?: React.ReactNode }) {
  return (
    <div className="conteneur py-12 md:py-20">
      <header className="mb-14 grid gap-6 border-b border-expresso pb-10 md:grid-cols-12">
        <div className="md:col-span-8">
          {kicker && <p className="surtitre">{kicker}</p>}
          <h1 className="mt-3 font-display text-5xl leading-[1.05] md:text-7xl">{title}</h1>
        </div>
        <p className="text-lg leading-relaxed md:col-span-4 md:self-end">{intro}</p>
      </header>
      <div className="grid gap-12 md:grid-cols-12">
        <div className="prose-ms max-w-3xl md:col-span-8">
          {sections.map((s, i) => (
            <Reveal key={s.h} delay={Math.min(i, 3) * 0.05}>
              <h2>{s.h}</h2>
              {s.p.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </Reveal>
          ))}
        </div>
        {aside && <aside className="md:col-span-4">{aside}</aside>}
      </div>
    </div>
  );
}

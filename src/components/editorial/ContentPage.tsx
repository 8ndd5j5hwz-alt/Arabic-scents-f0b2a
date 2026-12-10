import { PageHeader } from "@/components/layout/PageHeader";

/** Renders an editable content block: paragraphs separated by blank lines; a first line ending without punctuation followed by text becomes a sub-heading. */
export function ContentBody({ body }: { body: string }) {
  const blocks = body.split(/\n\s*\n/);
  return (
    <div className="prose-luxe">
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (b.startsWith("[") && b.endsWith("]"))
          return (
            <p key={i} className="border border-gold/30 p-4 text-xs !text-champagne">
              {b.slice(1, -1)}
            </p>
          );
        if (lines.length > 1 && lines[0].length < 60 && !/[.:؟?!،]$/.test(lines[0]))
          return (
            <div key={i}>
              <h3>{lines[0]}</h3>
              <p>{lines.slice(1).join(" ")}</p>
            </div>
          );
        return <p key={i}>{b}</p>;
      })}
    </div>
  );
}

export function ContentPage({ eyebrow, title, body, children }: { eyebrow?: string; title: string; body: string; children?: React.ReactNode }) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} />
      <section className="container-luxe max-w-3xl py-16 md:py-24">
        <ContentBody body={body} />
        {children}
      </section>
    </>
  );
}

export function Faq({ body }: { body: string }) {
  const draftNote = body.match(/\[[^\]]+\]\s*$/)?.[0];
  const items = body
    .replace(/\[[^\]]+\]\s*$/, "")
    .split(/\n\s*\n/)
    .map((b) => {
      const [q, ...a] = b.split("\n");
      return { q: q.replace(/^(Q|س)\s*[:：]\s*/, ""), a: a.join(" ").replace(/^(A|ج)\s*[:：]\s*/, "") };
    })
    .filter((x) => x.q && x.a);
  return (
    <>
      <div className="divide-y divide-line border-y border-line">
        {items.map((it, i) => (
          <details key={i} className="group py-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl">
              {it.q}
              <span className="text-gold transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-4 leading-relaxed text-ivory/75">{it.a}</p>
          </details>
        ))}
      </div>
      {draftNote && <p className="mt-8 border border-gold/30 p-4 text-xs text-champagne">{draftNote.slice(1, -1)}</p>}
    </>
  );
}

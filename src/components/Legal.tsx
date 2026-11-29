import type { ReactNode } from "react";

/** Shared look for the Terms and Privacy pages: numbered sections of short paragraphs and lists. */

export function LegalIntro({ updated, children }: { updated: string; children: ReactNode }) {
  return (
    <div className="mb-10">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--orange-accent)] font-bold mb-3">
        Last updated: {updated}
      </p>
      <div className="text-gray-600 leading-relaxed space-y-3">{children}</div>
    </div>
  );
}

export function LegalSection({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="mb-9">
      <h2 className="text-xl font-semibold text-[var(--primary-blue)] mb-3">
        {n}. {title}
      </h2>
      <div className="text-gray-600 text-[15px] leading-relaxed space-y-3">{children}</div>
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc pl-5 space-y-1.5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

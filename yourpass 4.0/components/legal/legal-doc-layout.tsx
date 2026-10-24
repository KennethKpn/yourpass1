"use client";

import * as React from "react";
import Link from "next/link";
import { LegalPageHero } from "./legal-page-hero";
import { LegalToc, TocItem } from "./legal-toc";
import { LegalSection } from "./legal-section";
import { ArrowLeft, FileText } from "lucide-react";

interface LegalDocLayoutProps {
  title: string;
  description: string;
  lastUpdated: string;
  sections: { id: string; title: string; content: string[] }[];
  relatedLinks?: { href: string; label: string }[];
}

export function LegalDocLayout({
  title,
  description,
  lastUpdated,
  sections,
  relatedLinks = [
    { href: "/faq", label: "FAQ" },
    { href: "/privacy", label: "Confidentialité" },
    { href: "/terms", label: "Conditions" },
  ],
}: LegalDocLayoutProps) {
  const [activeId, setActiveId] = React.useState(sections[0]?.id ?? "");
  const sectionRefs = React.useRef<Record<string, HTMLElement | null>>({});

  const tocItems: TocItem[] = sections.map((s) => ({
    id: s.id,
    title: s.title,
  }));

  React.useEffect(() => {
    const observers: IntersectionObserver[] = [];

    sections.forEach((section) => {
      const el = sectionRefs.current[section.id];
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveId(section.id);
        },
        { rootMargin: "-20% 0px -60% 0px", threshold: 0 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [sections]);

  const scrollTo = (id: string) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveId(id);
  };

  return (
    <div className="min-h-screen">
      <LegalPageHero
        title={title}
        description={description}
        lastUpdated={lastUpdated}
        badge="Document légal"
      />

      <div className="container mx-auto px-4 py-10 md:py-14 max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à l&apos;accueil
        </Link>

        <div className="grid lg:grid-cols-[240px_1fr] gap-10 lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-xl border border-border bg-card/50 backdrop-blur-sm p-4 shadow-premium-sm">
              <LegalToc
                items={tocItems}
                activeId={activeId}
                onNavigate={scrollTo}
              />
              <div className="mt-6 pt-6 border-t border-border space-y-2">
                {relatedLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors px-3 py-1.5"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="lg:hidden -mt-4 mb-8 overflow-x-auto pb-2">
              <div className="flex gap-2 min-w-max">
                {tocItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollTo(item.id)}
                    className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all ${
                      activeId === item.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>

            <article className="space-y-12 md:space-y-16">
              {sections.map((section, index) => (
                <LegalSection
                  key={section.id}
                  ref={(el) => {
                    sectionRefs.current[section.id] = el;
                  }}
                  id={section.id}
                  title={section.title}
                  content={section.content}
                  index={index}
                />
              ))}
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}

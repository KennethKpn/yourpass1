"use client";

import { cn } from "@/lib/utils";

export interface TocItem {
  id: string;
  title: string;
}

interface LegalTocProps {
  items: TocItem[];
  activeId: string;
  onNavigate: (id: string) => void;
}

export function LegalToc({ items, activeId, onNavigate }: LegalTocProps) {
  return (
    <nav className="space-y-1" aria-label="Sommaire">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-3">
        Sommaire
      </p>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onNavigate(item.id)}
          className={cn(
            "block w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200",
            activeId === item.id
              ? "bg-primary/10 text-primary font-medium border-l-2 border-primary"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
          )}
        >
          {item.title}
        </button>
      ))}
    </nav>
  );
}

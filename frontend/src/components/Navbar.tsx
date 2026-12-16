"use client";

import Link from "next/link";
import { Film, Search } from "lucide-react";

type NavbarProps = {
  hasRecommendations: boolean;
  isDetailOpen: boolean;
  onResetView: () => void;
  onStartSearch: () => void;
};

export default function Navbar({
  hasRecommendations,
  isDetailOpen,
  onResetView,
  onStartSearch,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/92 backdrop-blur-md">
      <a
        href="#main-content"
        className="visually-hidden fixed left-4 top-4 z-[60] rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background shadow-lg"
      >
        Skip to content
      </a>

      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-12"
      >
        <Link
          href="/"
          onClick={onResetView}
          className="inline-flex min-h-11 items-center gap-2.5 text-foreground transition-colors hover:text-primary"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-primary">
            <Film size={17} aria-hidden="true" />
          </span>
          <span className="text-xl font-bold tracking-tight sm:text-2xl">
            Cinescope
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-6">
          {hasRecommendations && (
            <button
              type="button"
              onClick={() => {
                onResetView();
                window.requestAnimationFrame(() => {
                  document
                    .getElementById("recommendations")
                    ?.scrollIntoView({ behavior: "auto", block: "start" });
                });
              }}
              className={`min-h-11 rounded-md px-3 text-sm font-medium transition-colors ${
                isDetailOpen
                  ? "text-foreground hover:text-primary"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Results
            </button>
          )}

          <button
            type="button"
            onClick={onStartSearch}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-card-hover"
          >
            <Search size={15} className="text-muted" aria-hidden="true" />
            <span>Search</span>
          </button>
        </div>
      </nav>
    </header>
  );
}

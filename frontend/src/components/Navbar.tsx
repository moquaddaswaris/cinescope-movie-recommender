"use client";

import Link from "next/link";
import { Film } from "lucide-react";

type NavbarProps = {
  hasRecommendations: boolean;
  onResetView: () => void;
  onStartSearch: () => void;
};

export default function Navbar({
  hasRecommendations,
  onResetView,
  onStartSearch,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10"
      >
        <Link
          href="/"
          onClick={onResetView}
          className="flex items-center gap-2 text-2xl font-bold tracking-tight text-primary"
        >
          <Film size={24} aria-hidden="true" />
          <span>Cinescope</span>
        </Link>

        <div className="hidden items-center gap-8 sm:flex">
          <Link
            href="/#hero"
            onClick={onResetView}
            className="text-sm font-medium text-foreground transition hover:text-primary"
          >
            Home
          </Link>
          {hasRecommendations && (
            <Link
              href="/#recommendations"
              onClick={onResetView}
              className="text-sm font-medium text-foreground transition hover:text-primary"
            >
              Recommendations
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={onStartSearch}
          className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
        >
          Find Movies
        </button>
      </nav>
    </header>
  );
}

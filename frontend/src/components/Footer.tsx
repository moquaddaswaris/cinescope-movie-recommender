import { Film } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border/80 bg-dark text-muted">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
        <div className="max-w-md space-y-2">
          <div className="flex items-center gap-2 text-foreground">
            <Film size={16} className="text-primary" aria-hidden="true" />
            <span className="text-base font-bold tracking-tight">Cinescope</span>
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Content-based film discovery built with FastAPI, scikit-learn, and
            Next.js using TMDB movie metadata.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm md:items-end md:text-right">
          <p className="text-foreground">
            Developed by{" "}
            <span className="font-semibold">Moquaddas Tanweer Waris</span>
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/moquaddaswaris"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center text-sm text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              GitHub Profile
            </a>
            <a
              href="https://github.com/moquaddaswaris/cinescope-movie-recommender"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center text-sm text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              Source Repository
            </a>
          </div>

          <p className="font-mono text-xs text-muted/85">
            © 2026 Moquaddas Tanweer Waris · MIT License
          </p>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { Film } from "lucide-react";
import { TMDB_IMAGE_BASE_URL, TMDB_THUMB_BASE_URL } from "@/lib/constants";

type MoviePosterProps = {
  posterPath: string;
  title: string;
  sizes: string;
  variant?: "poster" | "thumb";
  priority?: boolean;
  className?: string;
};

export default function MoviePoster({
  posterPath,
  title,
  sizes,
  variant = "poster",
  priority = false,
  className = "",
}: MoviePosterProps) {
  const [failed, setFailed] = useState(false);
  const baseUrl =
    variant === "thumb" ? TMDB_THUMB_BASE_URL : TMDB_IMAGE_BASE_URL;
  const posterUrl = posterPath && !failed ? `${baseUrl}${posterPath}` : null;

  if (!posterUrl) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-secondary px-3 text-center">
        <Film
          size={variant === "thumb" ? 16 : 32}
          className="text-muted"
          aria-hidden="true"
        />
        {variant === "poster" && (
          <span className="line-clamp-2 text-xs text-muted">{title}</span>
        )}
      </div>
    );
  }

  return (
    <Image
      src={posterUrl}
      alt={`${title} poster`}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

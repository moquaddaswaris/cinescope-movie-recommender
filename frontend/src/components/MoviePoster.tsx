"use client";

import { useState } from "react";
import Image from "next/image";
import { Film } from "lucide-react";
import { TMDB_IMAGE_BASE_URL } from "@/lib/constants";

type MoviePosterProps = {
  posterPath: string;
  title: string;
  sizes: string;
  className?: string;
};

export default function MoviePoster({
  posterPath,
  title,
  sizes,
  className = "",
}: MoviePosterProps) {
  const [failed, setFailed] = useState(false);
  const posterUrl =
    posterPath && !failed ? `${TMDB_IMAGE_BASE_URL}${posterPath}` : null;

  if (!posterUrl) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-white/5 px-4 text-center">
        <Film size={40} className="text-gray-500" aria-hidden="true" />
        <span className="line-clamp-2 text-xs text-gray-500">{title}</span>
      </div>
    );
  }

  return (
    <Image
      src={posterUrl}
      alt={`${title} poster`}
      fill
      sizes={sizes}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

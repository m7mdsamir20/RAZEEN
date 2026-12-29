"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ImageOff, Play } from "lucide-react";
import type { PropertyImage, PropertyVideo } from "@/types";

interface PropertyGalleryProps {
  images: PropertyImage[];
  videos: PropertyVideo[];
  title: string;
}

const PLACEHOLDER = "/placeholder-property.svg";

/** Photos first, then clips, all in one set to page through. */
export function PropertyGallery({
  images,
  videos,
  title,
}: PropertyGalleryProps) {
  const t = useTranslations();
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIds, setFailedIds] = useState<Set<string>>(new Set());

  const slides = [
    ...images.map((image) => ({ ...image, kind: "image" as const })),
    ...videos.map((video) => ({ ...video, kind: "video" as const })),
  ];

  if (slides.length === 0) {
    return (
      <div className="aspect-[16/10] bg-gray-100 rounded-2xl flex flex-col items-center justify-center gap-2 text-gray-400">
        <ImageOff className="w-10 h-10" aria-hidden="true" />
        <span className="text-sm">{t("property.noImages")}</span>
      </div>
    );
  }

  const active = slides[activeIndex];
  const activeFailed = failedIds.has(active.id);

  function markFailed(id: string) {
    setFailedIds((prev) => new Set(prev).add(id));
  }

  function goPrev() {
    setActiveIndex((i) => (i === 0 ? slides.length - 1 : i - 1));
  }

  function goNext() {
    setActiveIndex((i) => (i === slides.length - 1 ? 0 : i + 1));
  }

  return (
    <div>
      {/* Main slide — taller on phones, where most photos are upright too */}
      <div className="relative aspect-[4/5] sm:aspect-[16/10] bg-gray-900 rounded-2xl overflow-hidden">
        {/* The slide is shown whole, never cropped or stretched past its own
            detail; a blurred copy fills whatever the shape leaves empty. */}
        {active.thumbnailUrl && !activeFailed ? (
          <Image
            key={`backdrop-${active.id}`}
            src={active.thumbnailUrl}
            alt=""
            fill
            unoptimized
            className="object-cover scale-110 blur-2xl opacity-60"
            sizes="100vw"
          />
        ) : null}

        {active.kind === "video" ? (
          <video
            key={active.id}
            src={active.url}
            poster={active.thumbnailUrl ?? undefined}
            controls
            playsInline
            preload="metadata"
            aria-label={`${title} — ${t("video.watchVideo")}`}
            className="absolute inset-0 w-full h-full object-contain"
          />
        ) : (
          <Image
            key={active.id}
            src={activeFailed ? PLACEHOLDER : active.url}
            alt={`${title} — ${activeIndex + 1}/${slides.length}`}
            fill
            unoptimized
            priority={activeIndex === 0}
            onError={() => markFailed(active.id)}
            className="object-contain"
            sizes="(max-width: 1024px) 100vw, 66vw"
          />
        )}

        {slides.length > 1 && (
          <>
            {/* Prev — logical start side; the chevron flips with the document direction */}
            <button
              type="button"
              onClick={goPrev}
              aria-label={t("common.previous")}
              className="absolute start-3 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/90 text-gray-700 rounded-full shadow-md hover:bg-white hover:text-primary transition-[color,background-color] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none"
            >
              <ChevronLeft className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
            </button>

            {/* Next — logical end side */}
            <button
              type="button"
              onClick={goNext}
              aria-label={t("common.next")}
              className="absolute end-3 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/90 text-gray-700 rounded-full shadow-md hover:bg-white hover:text-primary transition-[color,background-color] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none"
            >
              <ChevronRight className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
            </button>

            {/* Counter — at the top, clear of the video controls */}
            <span
              className="absolute top-3 end-3 px-2.5 py-1 text-xs font-medium text-white bg-black/60 rounded-full backdrop-blur-sm pointer-events-none"
              aria-live="polite"
            >
              {activeIndex + 1} / {slides.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {slides.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {slides.map((slide, index) => {
            const thumbnail =
              slide.kind === "image" && failedIds.has(slide.id)
                ? PLACEHOLDER
                : slide.thumbnailUrl;

            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={
                  slide.kind === "video"
                    ? `${t("video.watchVideo")} — ${index + 1}`
                    : `${title} — ${index + 1}`
                }
                aria-current={index === activeIndex}
                className={`relative shrink-0 w-20 h-16 rounded-lg overflow-hidden bg-gray-900 bg-clip-padding border-2 transition-colors focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none ${
                  index === activeIndex
                    ? "border-primary"
                    : "border-transparent hover:border-gray-300"
                }`}
              >
                {thumbnail ? (
                  <Image
                    src={thumbnail}
                    alt=""
                    fill
                    unoptimized
                    onError={() => markFailed(slide.id)}
                    className="object-cover"
                    sizes="80px"
                  />
                ) : null}

                {slide.kind === "video" ? (
                  <span
                    className="absolute inset-0 flex items-center justify-center bg-black/30"
                    aria-hidden="true"
                  >
                    <Play className="w-6 h-6 text-white fill-white" />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

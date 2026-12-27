"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { Play, RotateCcw, Trash2 } from "lucide-react";

export interface ExistingMedia {
  id: string;
  kind: "image" | "video";
  thumbnailUrl: string | null;
}

interface ExistingMediaGridProps {
  media: ExistingMedia[];
  /** Ids marked for removal; nothing is deleted until the form is saved. */
  removedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
  disabled?: boolean;
}

/** The photos and videos a listing already has, each removable on save. */
export function ExistingMediaGrid({
  media,
  removedIds,
  onToggle,
  disabled = false,
}: ExistingMediaGridProps) {
  const t = useTranslations("editProperty");

  const coverId = media.find(
    (item) => item.kind === "image" && !removedIds.has(item.id)
  )?.id;

  return (
    <ul className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-3">
      {media.map((item, index) => {
        const isRemoved = removedIds.has(item.id);
        const label = t(isRemoved ? "restoreMedia" : "removeMedia", {
          number: index + 1,
        });

        return (
          <li
            key={item.id}
            className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200"
          >
            {item.thumbnailUrl ? (
              <Image
                src={item.thumbnailUrl}
                alt=""
                fill
                unoptimized
                className={`object-cover transition-opacity ${isRemoved ? "opacity-25" : ""}`}
                sizes="160px"
              />
            ) : (
              <span className="absolute inset-0 bg-gray-900" />
            )}

            {item.kind === "video" && !isRemoved ? (
              <span
                className="absolute inset-0 flex items-center justify-center bg-black/30"
                aria-hidden="true"
              >
                <Play className="w-7 h-7 text-white drop-shadow-sm" />
              </span>
            ) : null}

            {isRemoved ? (
              <span className="absolute bottom-1 inset-x-1 text-center text-xs font-medium text-red-700">
                {t("willBeRemoved")}
              </span>
            ) : null}

            {item.id === coverId ? (
              <span className="absolute bottom-1 start-1 px-1.5 py-0.5 text-xs font-medium text-white bg-primary rounded">
                {t("cover")}
              </span>
            ) : null}

            <button
              type="button"
              onClick={() => onToggle(item.id)}
              disabled={disabled}
              aria-label={label}
              title={label}
              className={`absolute top-1 end-1 w-11 h-11 flex items-center justify-center text-white rounded-full disabled:opacity-50 transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none ${
                isRemoved
                  ? "bg-primary hover:bg-primary/90"
                  : "bg-black/60 hover:bg-red-600"
              }`}
            >
              {isRemoved ? (
                <RotateCcw className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Trash2 className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

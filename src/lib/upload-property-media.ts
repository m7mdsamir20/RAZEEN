import {
  splitMedia,
  type PendingMedia,
} from "@/components/property/MediaUploader";

export interface MediaUploadResult {
  ok: boolean;
  /** What reached the server, so a retry can skip it. */
  uploaded: PendingMedia[];
  /** The server's own explanation, when it gave one. */
  error?: string;
}

/** POST a form; null means the request never completed. */
async function send(url: string, body: FormData): Promise<Response | null> {
  try {
    return await fetch(url, { method: "POST", body });
  } catch {
    return null;
  }
}

/**
 * Send picked photos and videos to a listing (browser only).
 *
 * Photos and clips arrive through one picker but are stored by two endpoints,
 * so the mixed list is split here. Either side may be empty. A dropped
 * connection is reported like any other failure rather than thrown, so the
 * caller always learns what did arrive.
 */
export async function uploadPropertyMedia(
  propertyId: string,
  media: PendingMedia[]
): Promise<MediaUploadResult> {
  const { images, videos } = splitMedia(media);
  const uploaded: PendingMedia[] = [];

  if (images.length > 0) {
    const formData = new FormData();
    images.forEach((image) => formData.append("images", image.file));

    const res = await send(
      `/api/properties/${propertyId}/images`,
      formData
    );

    if (!res?.ok) {
      const data = await res?.json().catch(() => null);
      return { ok: false, uploaded, error: data?.error };
    }

    uploaded.push(...images);
  }

  if (videos.length > 0) {
    const formData = new FormData();
    videos.forEach((video, index) => {
      formData.append("videos", video.file);
      formData.append(`duration-${index}`, String(video.durationSec));
      if (video.poster) {
        formData.append(`poster-${index}`, video.poster, `poster-${index}.jpg`);
      }
    });

    const res = await send(
      `/api/properties/${propertyId}/videos`,
      formData
    );

    if (!res?.ok) {
      const data = await res?.json().catch(() => null);
      return { ok: false, uploaded, error: data?.error };
    }

    uploaded.push(...videos);
  }

  return { ok: true, uploaded };
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { readJsonBody } from "@/lib/api";
import { deleteMediaFiles } from "@/lib/media-storage";
import { removeMediaSchema } from "@/lib/validations/property";

/**
 * DELETE /api/properties/[id]/media — remove photos and videos from a listing.
 * Only the property owner (or a company admin) may remove them.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session.isLoggedIn || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const property = await prisma.property.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });

    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const isOwner = property.userId === session.userId;
    const isAdmin = session.role === "COMPANY_ADMIN";

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await readJsonBody(request);
    if (body.error) return body.error;

    const parsed = removeMediaSchema.safeParse(body.data);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    // Scoped to this listing, so an id from another one matches nothing.
    const imageWhere = {
      propertyId: property.id,
      id: { in: parsed.data.imageIds },
    };
    const videoWhere = {
      propertyId: property.id,
      id: { in: parsed.data.videoIds },
    };
    const select = { url: true, thumbnailUrl: true };

    const [images, videos] = await Promise.all([
      prisma.propertyImage.findMany({ where: imageWhere, select }),
      prisma.propertyVideo.findMany({ where: videoWhere, select }),
    ]);

    await prisma.$transaction([
      prisma.propertyImage.deleteMany({ where: imageWhere }),
      prisma.propertyVideo.deleteMany({ where: videoWhere }),
    ]);

    // Rows first: a leftover file is harmless, a row without its file is a
    // broken picture on a live listing.
    await deleteMediaFiles(
      property.id,
      [...images, ...videos].flatMap((item) => [item.url, item.thumbnailUrl])
    );

    return NextResponse.json({ removed: images.length + videos.length });
  } catch (error) {
    console.error("DELETE /api/properties/[id]/media error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

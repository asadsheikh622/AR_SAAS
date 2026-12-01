
import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { headers } from "next/headers";

import { db } from "@/db";
import { productAssets, products, memberships } from "@/db/schema";
import { auth } from "@/lib/auth";

async function getAuthorizedProduct(
  productId: string,
  userId: string
) {
  return db
    .select({ id: products.id })
    .from(products)
    .innerJoin(
      memberships,
      eq(products.organizationId, memberships.organizationId)
    )
    .where(
      and(
        eq(products.id, productId),
        eq(memberships.userId, userId)
      )
    )
    .limit(1);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const access = await getAuthorizedProduct(id, session.user.id);

    if (!access.length) {
      return NextResponse.json(
        { error: "Product not found or access denied" },
        { status: 404 }
      );
    }

    const assets = await db
      .select()
      .from(productAssets)
      .where(
        and(
          eq(productAssets.productId, id),
          eq(productAssets.type, "image"),
          eq(productAssets.status, "ready")
        )
      )
      .orderBy(
        desc(productAssets.isPrimary),
        desc(productAssets.createdAt)
      );

    const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

    if (!publicUrl) {
      throw new Error("R2_PUBLIC_URL is missing");
    }

    const images = assets.map((asset) => ({
      id: asset.id,
      fileName: asset.fileName,
      imageUrl: `${publicUrl}/${asset.storageKey}`,
      isPrimary: asset.isPrimary,
    }));

    return NextResponse.json({ images });
  } catch (error) {
    console.error("Product assets GET error:", error);

    return NextResponse.json(
      { error: "Failed to fetch product images" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const access = await getAuthorizedProduct(id, session.user.id);

    if (!access.length) {
      return NextResponse.json(
        { error: "Product not found or access denied" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { imageId } = body;

    if (typeof imageId !== "string" || !imageId) {
      return NextResponse.json(
        { error: "Valid imageId is required" },
        { status: 400 }
      );
    }

    const [targetImage] = await db
      .select({ id: productAssets.id })
      .from(productAssets)
      .where(
        and(
          eq(productAssets.id, imageId),
          eq(productAssets.productId, id),
          eq(productAssets.type, "image"),
          eq(productAssets.status, "ready")
        )
      )
      .limit(1);

    if (!targetImage) {
      return NextResponse.json(
        { error: "Image not found" },
        { status: 404 }
      );
    }

    await db.transaction(async (tx) => {
      // Remove main status from all product images
      await tx
        .update(productAssets)
        .set({ isPrimary: false })
        .where(
          and(
            eq(productAssets.productId, id),
            eq(productAssets.type, "image")
          )
        );

      // Set selected image as main
      await tx
        .update(productAssets)
        .set({ isPrimary: true })
        .where(
          and(
            eq(productAssets.id, imageId),
            eq(productAssets.productId, id)
          )
        );
    });

    return NextResponse.json({
      success: true,
      message: "Main image updated successfully",
      imageId,
    });
  } catch (error) {
    console.error("Set main image error:", error);

    return NextResponse.json(
      { error: "Failed to update main image" },
      { status: 500 }
    );
  }
}

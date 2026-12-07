import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, desc, eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { products, memberships, productAssets } from "@/db/schema";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id: productId } = await params;

    const [authorizedProduct] = await db
      .select({
        id: products.id,
        role: memberships.role,
      })
      .from(products)
      .innerJoin(
        memberships,
        eq(products.organizationId, memberships.organizationId)
      )
      .where(
        and(
          eq(products.id, productId),
          eq(memberships.userId, session.user.id)
        )
      )
      .limit(1);

    if (!authorizedProduct) {
      return NextResponse.json(
        { error: "Product not found or access denied." },
        { status: 404 }
      );
    }

    const assets = await db
      .select({
        id: productAssets.id,
        fileName: productAssets.fileName,
        storageKey: productAssets.storageKey,
        fileSize: productAssets.fileSize,
        createdAt: productAssets.createdAt,
      })
      .from(productAssets)
      .where(
        and(
          eq(productAssets.productId, productId),
          eq(productAssets.type, "model_3d"),
          eq(productAssets.status, "ready")
        )
      )
      .orderBy(desc(productAssets.createdAt));

    const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

    if (!publicUrl) {
      throw new Error("R2_PUBLIC_URL is missing.");
    }

    const models = assets.map((asset) => ({
      id: asset.id,
      fileName: asset.fileName,
      modelUrl: `${publicUrl}/${asset.storageKey}`,
      fileSize: asset.fileSize,
      createdAt: asset.createdAt,
    }));

    return NextResponse.json({ models });
  } catch (error) {
    console.error("3D models GET error:", error);

    return NextResponse.json(
      { error: "Failed to load 3D models." },
      { status: 500 }
    );
  }
}

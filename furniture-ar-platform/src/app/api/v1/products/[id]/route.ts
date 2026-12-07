
import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import {
  products,
  productCategories,
  productAssets,
} from "@/db/schema";
import { verifyApiKey } from "@/lib/api-key-auth";

type Props = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: Props) {
  try {
    // 1. Verify API key
    const access = await verifyApiKey(request);

    if (!access.success) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      );
    }

    // 2. Get product ID
    const { id } = await params;

    // 3. Find published product belonging to this business
    const [product] = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        description: products.description,
        price: products.price,
        currency: products.currency,
        widthMm: products.widthMm,
        heightMm: products.heightMm,
        depthMm: products.depthMm,
        categoryName: productCategories.name,
        createdAt: products.createdAt,
      })
      .from(products)
      .leftJoin(
        productCategories,
        eq(products.categoryId, productCategories.id)
      )
      .where(
        and(
          eq(products.id, id),
          eq(products.organizationId, access.organizationId),
          eq(products.status, "published")
        )
      )
      .limit(1);

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // 4. Get ready product assets
    const assets = await db
      .select({
        id: productAssets.id,
        type: productAssets.type,
        fileName: productAssets.fileName,
        storageKey: productAssets.storageKey,
        mimeType: productAssets.mimeType,
        fileSize: productAssets.fileSize,
        isPrimary: productAssets.isPrimary,
        createdAt: productAssets.createdAt,
      })
      .from(productAssets)
      .where(
        and(
          eq(productAssets.productId, id),
          eq(productAssets.status, "ready")
        )
      )
      .orderBy(
        desc(productAssets.isPrimary),
        desc(productAssets.createdAt)
      );

    // 5. Build public URLs from Cloudflare R2
    const r2PublicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

    const formattedAssets = assets.map((asset) => ({
      id: asset.id,
      type: asset.type,
      fileName: asset.fileName,
      url: r2PublicUrl
        ? `${r2PublicUrl}/${asset.storageKey}`
        : null,
      mimeType: asset.mimeType,
      fileSize: asset.fileSize,
      isPrimary: asset.isPrimary,
      createdAt: asset.createdAt,
    }));

    // 6. Return product and assets
    return NextResponse.json({
      success: true,
      product: {
        ...product,
        assets: formattedAssets,
      },
    });
  } catch (error) {
    console.error("Single product API error:", error);

    return NextResponse.json(
      { error: "Unable to fetch product" },
      { status: 500 }
    );
  }
}

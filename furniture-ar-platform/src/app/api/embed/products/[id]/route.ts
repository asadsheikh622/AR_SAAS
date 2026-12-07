
import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import {
  products,
  productCategories,
  productAssets,
  embedConfigs,
  embedAllowedDomains,
} from "@/db/schema";

type Props = {
  params: Promise<{ id: string }>;
};

async function verifyEmbedAccess(request: Request, productId: string) {
  const origin = request.headers.get("origin");
  console.log("EMBED REQUEST ORIGIN:", origin);

  if (!origin) {
    return {
      success: false as const,
      status: 403,
      error: "Website origin is required",
    };
  }

  let parsedOrigin: URL;

  try {
    parsedOrigin = new URL(origin);
  } catch {
    return {
      success: false as const,
      status: 403,
      error: "Invalid website origin",
    };
  }

  if (!["http:", "https:"].includes(parsedOrigin.protocol)) {
    return {
      success: false as const,
      status: 403,
      error: "Invalid website protocol",
    };
  }

  // Find published product and its store
  const [product] = await db
    .select({
      id: products.id,
      storeId: products.storeId,
    })
    .from(products)
    .where(
      and(
        eq(products.id, productId),
        eq(products.status, "published")
      )
    )
    .limit(1);

  if (!product) {
    return {
      success: false as const,
      status: 404,
      error: "Product not found",
    };
  }

  const domain = parsedOrigin.hostname.toLowerCase();

  // Check whether this website is allowed
  const [allowedDomain] = await db
    .select()
    .from(embedAllowedDomains)
    .where(
      and(
        eq(embedAllowedDomains.storeId, product.storeId),
        eq(embedAllowedDomains.domain, domain),
        eq(embedAllowedDomains.isActive, true)
      )
    )
    .limit(1);

  if (!allowedDomain) {
    return {
      success: false as const,
      status: 403,
      error: "This website domain is not authorized",
    };
  }

  // Check whether embed is enabled
  const [config] = await db
    .select()
    .from(embedConfigs)
    .where(eq(embedConfigs.storeId, product.storeId))
    .limit(1);

  if (!config || !config.isEnabled) {
    return {
      success: false as const,
      status: 403,
      error: "Embed integration is disabled",
    };
  }

  return {
    success: true as const,
    origin,
    productStoreId: product.storeId,
  };
}

function corsHeaders(origin: string) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export async function OPTIONS(request: Request, { params }: Props) {
  try {
    const { id } = await params;
    const access = await verifyEmbedAccess(request, id);

    if (!access.success) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      );
    }

    return new NextResponse(null, {
      status: 204,
      headers: corsHeaders(access.origin),
    });
  } catch (error) {
    console.error("EMBED OPTIONS ERROR:", error);

    return NextResponse.json(
      { error: "Unable to verify embed access" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request, { params }: Props) {
  try {
    const { id } = await params;

    // 1. Verify website domain and embed configuration
    const access = await verifyEmbedAccess(request, id);

    if (!access.success) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      );
    }

    // 2. Fetch published product details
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
          eq(products.storeId, access.productStoreId),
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

    // 3. Fetch ready images and 3D models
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

    // 4. Build Cloudflare R2 public URLs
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

    // 5. Return product data with CORS headers
    return NextResponse.json(
      {
        success: true,
        product: {
          ...product,
          assets: formattedAssets,
        },
      },
      {
        headers: {
          ...corsHeaders(access.origin),
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("EMBED PRODUCT API ERROR:", error);

    return NextResponse.json(
      { error: "Unable to fetch embedded product" },
      { status: 500 }
    );
  }
}

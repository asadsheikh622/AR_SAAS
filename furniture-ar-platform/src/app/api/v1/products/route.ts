
import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { products, productCategories } from "@/db/schema";
import { verifyApiKey } from "@/lib/api-key-auth";

export async function GET(request: Request) {
  try {
    // 1. Verify API key
    const access = await verifyApiKey(request);

    if (!access.success) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      );
    }

    // 2. Fetch this business's published products
    const result = await db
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
          eq(products.organizationId, access.organizationId),
          eq(products.status, "published")
        )
      )
      .orderBy(desc(products.createdAt))
      .limit(100);

    // 3. Return products
    return NextResponse.json({
      success: true,
      total: result.length,
      products: result,
    });
  } catch (error) {
    console.error("External products API error:", error);

    return NextResponse.json(
      { error: "Unable to fetch products" },
      { status: 500 }
    );
  }
}

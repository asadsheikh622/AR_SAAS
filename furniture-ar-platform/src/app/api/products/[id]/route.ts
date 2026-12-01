
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import {
  organizations,
  memberships,
  products,
  productCategories,
} from "@/db/schema";

const BUSINESS_SLUG = "alharam-furniture-a0be50e9";

async function getAccess() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  const result = await db
    .select({
      organizationId: organizations.id,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(
      organizations,
      eq(memberships.organizationId, organizations.id)
    )
    .where(
      and(
        eq(memberships.userId, session.user.id),
        eq(organizations.slug, BUSINESS_SLUG)
      )
    )
    .limit(1);

  return result[0] ?? null;
}

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: Context) {
  try {
    const access = await getAccess();

    if (!access) {
      return NextResponse.json({ error: "Access denied" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const categoryId = String(body.categoryId ?? "").trim();

    if (name.length < 2 || name.length > 180 || !categoryId) {
      return NextResponse.json(
        { error: "Valid product name and category are required" },
        { status: 400 }
      );
    }

    const category = await db
      .select({ id: productCategories.id })
      .from(productCategories)
      .where(
        and(
          eq(productCategories.id, categoryId),
          eq(productCategories.isActive, true)
        )
      )
      .limit(1);

    if (!category.length) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const price =
      body.price === "" || body.price == null ? null : Number(body.price);

    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    }

    const dimension = (value: unknown) => {
      if (value === "" || value == null) return null;
      const number = Number(value);
      return Number.isFinite(number) && number > 0
        ? String(number)
        : null;
    };

    const [updated] = await db
      .update(products)
      .set({
        name,
        categoryId,
        description: String(body.description ?? "").trim() || null,
        widthMm: dimension(body.widthMm),
        heightMm: dimension(body.heightMm),
        depthMm: dimension(body.depthMm),
        price: price === null ? null : String(price),
        status: body.status === "published" ? "published" : "draft",
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(products.id, id),
          eq(products.organizationId, access.organizationId)
        )
      )
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Product updated successfully",
      product: updated,
    });
  } catch (error) {
    console.error("PATCH product error:", error);
    return NextResponse.json({ error: "Unable to update product" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const access = await getAccess();

    if (!access) {
      return NextResponse.json({ error: "Access denied" }, { status: 401 });
    }

    const { id } = await context.params;

    const [deleted] = await db
      .delete(products)
      .where(
        and(
          eq(products.id, id),
          eq(products.organizationId, access.organizationId)
        )
      )
      .returning({ id: products.id });

    if (!deleted) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("DELETE product error:", error);
    return NextResponse.json({ error: "Unable to delete product" }, { status: 500 });
  }
}

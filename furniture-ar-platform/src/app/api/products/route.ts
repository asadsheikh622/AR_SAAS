import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, desc, eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import {
  organizations,
  memberships,
  stores,
  products,
  productCategories,
} from "@/db/schema";


async function getBusinessAccess() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "Please login first", status: 401 as const };
  }

  const result = await db
    .select({
      organizationId: organizations.id,
      storeId: stores.id,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(
      organizations,
      eq(memberships.organizationId, organizations.id)
    )
    .innerJoin(
      stores,
      eq(stores.organizationId, organizations.id)
    )
    .where(eq(memberships.userId, session.user.id))
    .limit(1);

  if (!result.length) {
    return { error: "You do not have access to this business", status: 403 as const };
  }

  return {
    organizationId: result[0].organizationId,
    storeId: result[0].storeId,
    role: result[0].role,
  };
}

function makeSlug(value: string) {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") +
    "-" +
    crypto.randomUUID().slice(0, 8)
  );
}

// GET: List products
export async function GET() {
  try {
    const access = await getBusinessAccess();

    if ("error" in access) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      );
    }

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
        status: products.status,
        categoryId: products.categoryId,
        categoryName: productCategories.name,
        createdAt: products.createdAt,
      })
      .from(products)
      .innerJoin(
        productCategories,
        eq(products.categoryId, productCategories.id)
      )
      .where(eq(products.organizationId, access.organizationId))
      .orderBy(desc(products.createdAt));

    return NextResponse.json({ products: result });
  } catch (error) {
    console.error("GET products error:", error);
    return NextResponse.json(
      { error: "Unable to load products" },
      { status: 500 }
    );
  }
}

// POST: Create product
export async function POST(request: Request) {
  try {
    const access = await getBusinessAccess();

    if ("error" in access) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      );
    }

    if (access.role === "editor") {
      return NextResponse.json(
        { error: "You do not have permission to create products." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const categoryId = String(body.categoryId ?? "").trim();

    if (name.length < 2 || name.length > 180) {
      return NextResponse.json(
        { error: "Product name must be between 2 and 180 characters" },
        { status: 400 }
      );
    }

    if (!categoryId) {
      return NextResponse.json(
        { error: "Please select a category" },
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
      return NextResponse.json(
        { error: "Invalid or inactive category" },
        { status: 400 }
      );
    }

    const price =
      body.price === "" || body.price == null ? null : Number(body.price);

    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      return NextResponse.json(
        { error: "Enter a valid product price" },
        { status: 400 }
      );
    }

    const dimension = (value: unknown) => {
      if (value === "" || value == null) return null;
      const number = Number(value);
      return Number.isFinite(number) && number > 0
        ? String(number)
        : null;
    };

    const status =
      body.status === "published" ? "published" : "draft";

    const [created] = await db
      .insert(products)
      .values({
        organizationId: access.organizationId,
        storeId: access.storeId,
        categoryId,
        name,
        slug: makeSlug(name),
        description: String(body.description ?? "").trim() || null,
        widthMm: dimension(body.widthMm),
        heightMm: dimension(body.heightMm),
        depthMm: dimension(body.depthMm),
        price: price === null ? null : String(price),
        currency: "PKR",
        status,
      })
      .returning();

    return NextResponse.json(
      { message: "Product created successfully", product: created },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST product error:", error);
    return NextResponse.json(
      { error: "Unable to create product" },
      { status: 500 }
    );
  }
}

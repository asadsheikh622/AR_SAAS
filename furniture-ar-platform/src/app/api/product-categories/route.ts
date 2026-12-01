
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { organizations, memberships, productCategories } from "@/db/schema";

const BUSINESS_SLUG = "alharam-furniture-a0be50e9";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Please login first" }, { status: 401 });
    }

    const access = await db
      .select({ id: organizations.id })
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

    if (!access.length) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const categories = await db
      .select({
        id: productCategories.id,
        name: productCategories.name,
        slug: productCategories.slug,
      })
      .from(productCategories)
      .where(eq(productCategories.isActive, true))
      .orderBy(productCategories.name);

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Categories API error:", error);
    return NextResponse.json(
      { error: "Unable to load categories" },
      { status: 500 }
    );
  }
}

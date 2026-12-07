
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import {
  memberships,
  stores,
  embedAllowedDomains,
} from "@/db/schema";

async function getStore(userId: string) {
  const membership = await db.query.memberships.findFirst({
    where: eq(memberships.userId, userId),
  });

  if (!membership) return null;

  const store = await db.query.stores.findFirst({
    where: eq(stores.organizationId, membership.organizationId),
  });

  return store ? { membership, store } : null;
}

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    const result = await getStore(session.user.id);

    if (!result) {
      return NextResponse.json(
        { error: "Store not found" },
        { status: 404 }
      );
    }

    const domains = await db
      .select()
      .from(embedAllowedDomains)
      .where(eq(embedAllowedDomains.storeId, result.store.id));

    return NextResponse.json({
      success: true,
      domains,
    });
  } catch (error) {
    console.error("GET EMBED DOMAINS ERROR:", error);

    return NextResponse.json(
      { error: "Unable to fetch allowed domains" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    const result = await getStore(session.user.id);

    if (!result) {
      return NextResponse.json(
        { error: "Store not found" },
        { status: 404 }
      );
    }

    if (!["owner", "manager"].includes(result.membership.role)) {
      return NextResponse.json(
        { error: "You do not have permission to add domains" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const input = body.domain?.trim();

    if (!input || typeof input !== "string") {
      return NextResponse.json(
        { error: "Website domain is required" },
        { status: 400 }
      );
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(
        input.includes("://") ? input : `https://${input}`
      );
    } catch {
      return NextResponse.json(
        { error: "Please enter a valid website domain" },
        { status: 400 }
      );
    }

    if (
      !["http:", "https:"].includes(parsedUrl.protocol) ||
      parsedUrl.username ||
      parsedUrl.password ||
      parsedUrl.pathname !== "/" ||
      parsedUrl.search ||
      parsedUrl.hash
    ) {
      return NextResponse.json(
        { error: "Enter only a website domain, without paths" },
        { status: 400 }
      );
    }

    const domain = parsedUrl.hostname.toLowerCase();

    const [existing] = await db
      .select()
      .from(embedAllowedDomains)
      .where(
        and(
          eq(embedAllowedDomains.storeId, result.store.id),
          eq(embedAllowedDomains.domain, domain)
        )
      )
      .limit(1);

    if (existing) {
      if (!existing.isActive) {
        const [updated] = await db
          .update(embedAllowedDomains)
          .set({ isActive: true })
          .where(eq(embedAllowedDomains.id, existing.id))
          .returning();

        return NextResponse.json({
          success: true,
          message: "Website domain activated successfully",
          domain: updated,
        });
      }

      return NextResponse.json(
        { error: "This domain is already added" },
        { status: 409 }
      );
    }

    const [newDomain] = await db
      .insert(embedAllowedDomains)
      .values({
        storeId: result.store.id,
        domain,
        isActive: true,
      })
      .returning();

    return NextResponse.json({
      success: true,
      message: "Website domain added successfully",
      domain: newDomain,
    });
  } catch (error) {
    console.error("POST EMBED DOMAIN ERROR:", error);

    return NextResponse.json(
      { error: "Unable to add website domain" },
      { status: 500 }
    );
  }
}

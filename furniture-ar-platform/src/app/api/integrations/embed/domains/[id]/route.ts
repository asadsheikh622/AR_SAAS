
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

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getAuthorizedStore(userId: string) {
  const membership = await db.query.memberships.findFirst({
    where: eq(memberships.userId, userId),
  });

  if (!membership) return null;

  if (!["owner", "manager"].includes(membership.role)) {
    return null;
  }

  const store = await db.query.stores.findFirst({
    where: eq(stores.organizationId, membership.organizationId),
  });

  if (!store) return null;

  return store;
}

export async function PATCH(
  request: Request,
  context: RouteContext
) {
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

    const store = await getAuthorizedStore(session.user.id);

    if (!store) {
      return NextResponse.json(
        { error: "Store not found or permission denied" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    if (typeof body.isActive !== "boolean") {
      return NextResponse.json(
        { error: "isActive must be true or false" },
        { status: 400 }
      );
    }

    const [updatedDomain] = await db
      .update(embedAllowedDomains)
      .set({ isActive: body.isActive })
      .where(
        and(
          eq(embedAllowedDomains.id, id),
          eq(embedAllowedDomains.storeId, store.id)
        )
      )
      .returning();

    if (!updatedDomain) {
      return NextResponse.json(
        { error: "Domain not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: body.isActive
        ? "Domain activated successfully"
        : "Domain deactivated successfully",
      domain: updatedDomain,
    });
  } catch (error) {
    console.error("PATCH EMBED DOMAIN ERROR:", error);

    return NextResponse.json(
      { error: "Unable to update domain" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext
) {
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

    const store = await getAuthorizedStore(session.user.id);

    if (!store) {
      return NextResponse.json(
        { error: "Store not found or permission denied" },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    const [updatedDomain] = await db
      .update(embedAllowedDomains)
      .set({ isActive: false })
      .where(
        and(
          eq(embedAllowedDomains.id, id),
          eq(embedAllowedDomains.storeId, store.id)
        )
      )
      .returning();

    if (!updatedDomain) {
      return NextResponse.json(
        { error: "Domain not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Domain deactivated successfully",
      domain: updatedDomain,
    });
  } catch (error) {
    console.error("DELETE EMBED DOMAIN ERROR:", error);

    return NextResponse.json(
      { error: "Unable to deactivate domain" },
      { status: 500 }
    );
  }
}

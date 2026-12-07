
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { memberships, stores, embedConfigs } from "@/db/schema";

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

    const membership = await db.query.memberships.findFirst({
      where: eq(memberships.userId, session.user.id),
    });

    if (!membership) {
      return NextResponse.json(
        { error: "Business membership not found" },
        { status: 404 }
      );
    }

    const store = await db.query.stores.findFirst({
      where: eq(stores.organizationId, membership.organizationId),
    });

    if (!store) {
      return NextResponse.json(
        { error: "Store not found" },
        { status: 404 }
      );
    }

    let config = await db.query.embedConfigs.findFirst({
      where: eq(embedConfigs.storeId, store.id),
    });

    if (!config) {
      const [newConfig] = await db
        .insert(embedConfigs)
        .values({
          storeId: store.id,
          isEnabled: false,
          theme: "light",
          showArButton: true,
        })
        .returning();

      config = newConfig;
    }

    return NextResponse.json({
      success: true,
      store: {
        id: store.id,
        name: store.name,
        slug: store.slug,
      },
      config,
    });
  } catch (error) {
    console.error("GET EMBED CONFIG ERROR:", error);

    return NextResponse.json(
      { error: "Unable to fetch embed configuration" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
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

    const membership = await db.query.memberships.findFirst({
      where: eq(memberships.userId, session.user.id),
    });

    if (!membership) {
      return NextResponse.json(
        { error: "Business membership not found" },
        { status: 404 }
      );
    }

    if (!["owner", "manager"].includes(membership.role)) {
      return NextResponse.json(
        { error: "You do not have permission to update embed settings" },
        { status: 403 }
      );
    }

    const store = await db.query.stores.findFirst({
      where: eq(stores.organizationId, membership.organizationId),
    });

    if (!store) {
      return NextResponse.json(
        { error: "Store not found" },
        { status: 404 }
      );
    }

    const body = await request.json();

    const updates: {
      isEnabled?: boolean;
      theme?: string;
      showArButton?: boolean;
      updatedAt: Date;
    } = {
      updatedAt: new Date(),
    };

    if (typeof body.isEnabled === "boolean") {
      updates.isEnabled = body.isEnabled;
    }

    if (typeof body.showArButton === "boolean") {
      updates.showArButton = body.showArButton;
    }

    if (["light", "dark"].includes(body.theme)) {
      updates.theme = body.theme;
    }

    const [config] = await db
      .insert(embedConfigs)
      .values({
        storeId: store.id,
        isEnabled: updates.isEnabled ?? false,
        theme: updates.theme ?? "light",
        showArButton: updates.showArButton ?? true,
      })
      .onConflictDoUpdate({
        target: embedConfigs.storeId,
        set: updates,
      })
      .returning();

    return NextResponse.json({
      success: true,
      message: "Embed settings updated successfully",
      config,
    });
  } catch (error) {
    console.error("PATCH EMBED CONFIG ERROR:", error);

    return NextResponse.json(
      { error: "Unable to update embed settings" },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, eq, isNull } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { memberships, apiKeys } from "@/db/schema";

type Props = {
  params: Promise<{ id: string }>;
};

export async function DELETE(
  request: Request,
  { params }: Props
) {
  try {
    // 1. Check login session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    // 2. Get business membership
    const [membership] = await db
      .select({
        organizationId: memberships.organizationId,
        role: memberships.role,
      })
      .from(memberships)
      .where(eq(memberships.userId, session.user.id))
      .limit(1);

    if (!membership) {
      return NextResponse.json(
        { error: "Business access not found" },
        { status: 403 }
      );
    }

    // 3. Only owner and manager can revoke API keys
    if (
      membership.role !== "owner" &&
      membership.role !== "manager"
    ) {
      return NextResponse.json(
        { error: "You do not have permission to revoke API keys" },
        { status: 403 }
      );
    }

    // 4. Get API key ID from URL
    const { id } = await params;

    // 5. Revoke key only if it belongs to this organization
    const [revokedKey] = await db
      .update(apiKeys)
      .set({
        revokedAt: new Date(),
      })
      .where(
        and(
          eq(apiKeys.id, id),
          eq(apiKeys.organizationId, membership.organizationId),
          isNull(apiKeys.revokedAt)
        )
      )
      .returning({
        id: apiKeys.id,
        name: apiKeys.name,
        revokedAt: apiKeys.revokedAt,
      });

    if (!revokedKey) {
      return NextResponse.json(
        { error: "API key not found or already revoked" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "API key revoked successfully",
      apiKey: revokedKey,
    });
  } catch (error) {
    console.error("Revoke API key error:", error);

    return NextResponse.json(
      { error: "Unable to revoke API key" },
      { status: 500 }
    );
  }
}

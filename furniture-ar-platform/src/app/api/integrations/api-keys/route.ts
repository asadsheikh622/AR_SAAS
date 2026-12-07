
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { randomBytes, createHash } from "crypto";
import { eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { memberships, apiKeys } from "@/db/schema";

export async function POST(request: Request) {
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

    // 3. Only owner and manager can create API keys
    if (
      membership.role !== "owner" &&
      membership.role !== "manager"
    ) {
      return NextResponse.json(
        { error: "You do not have permission to create API keys" },
        { status: 403 }
      );
    }

    // 4. Validate API key name
    const body = await request.json();
    const name = String(body.name ?? "").trim();

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "API key name must be between 2 and 100 characters" },
        { status: 400 }
      );
    }

    // 5. Generate API key
    const keyPrefix = `far_live_${randomBytes(6).toString("hex")}`;
    const secret = randomBytes(32).toString("base64url");
    const fullKey = `${keyPrefix}.${secret}`;

    // 6. Hash the complete key before saving
    const keyHash = createHash("sha256")
      .update(fullKey)
      .digest("hex");

    // 7. Save API key in database
    const [createdKey] = await db
      .insert(apiKeys)
      .values({
        organizationId: membership.organizationId,
        createdBy: session.user.id,
        name,
        keyPrefix,
        keyHash,
      })
      .returning({
        id: apiKeys.id,
        name: apiKeys.name,
        keyPrefix: apiKeys.keyPrefix,
        createdAt: apiKeys.createdAt,
      });

    // 8. Return full key only once
    return NextResponse.json(
      {
        message: "API key created successfully",
        apiKey: fullKey,
        details: createdKey,
        warning: "Copy this API key now. It will not be shown again.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create API key error:", error);

    return NextResponse.json(
      { error: "Unable to create API key" },
      { status: 500 }
    );
  }
}



export async function GET() {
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

    // 3. Only owner and manager can view API keys
    if (
      membership.role !== "owner" &&
      membership.role !== "manager"
    ) {
      return NextResponse.json(
        { error: "You do not have permission to view API keys" },
        { status: 403 }
      );
    }

    // 4. Fetch API keys without secret hashes
    const keys = await db
      .select({
        id: apiKeys.id,
        name: apiKeys.name,
        keyPrefix: apiKeys.keyPrefix,
        createdAt: apiKeys.createdAt,
        lastUsedAt: apiKeys.lastUsedAt,
        expiresAt: apiKeys.expiresAt,
        revokedAt: apiKeys.revokedAt,
      })
      .from(apiKeys)
      .where(eq(apiKeys.organizationId, membership.organizationId));

    return NextResponse.json({
      message: "API keys fetched successfully",
      apiKeys: keys,
    });
  } catch (error) {
    console.error("Get API keys error:", error);

    return NextResponse.json(
      { error: "Unable to fetch API keys" },
      { status: 500 }
    );
  }
}

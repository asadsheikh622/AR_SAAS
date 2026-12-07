
import { createHash, timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { apiKeys } from "@/db/schema";

export async function verifyApiKey(request: Request) {
  try {
    // 1. Read Authorization header
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return {
        success: false as const,
        error: "API key is missing",
        status: 401,
      };
    }

    const fullKey = authorization.slice(7).trim();

    // 2. Extract key prefix
    const separatorIndex = fullKey.indexOf(".");

    if (separatorIndex === -1) {
      return {
        success: false as const,
        error: "Invalid API key",
        status: 401,
      };
    }

    const keyPrefix = fullKey.slice(0, separatorIndex);

    // 3. Find API key in database
    const [storedKey] = await db
      .select()
      .from(apiKeys)
      .where(eq(apiKeys.keyPrefix, keyPrefix))
      .limit(1);

    if (!storedKey) {
      return {
        success: false as const,
        error: "Invalid API key",
        status: 401,
      };
    }

    // 4. Reject revoked keys
    if (storedKey.revokedAt) {
      return {
        success: false as const,
        error: "This API key has been revoked",
        status: 401,
      };
    }

    // 5. Reject expired keys
    if (
      storedKey.expiresAt &&
      storedKey.expiresAt.getTime() <= Date.now()
    ) {
      return {
        success: false as const,
        error: "This API key has expired",
        status: 401,
      };
    }

    // 6. Hash received key
    const receivedHash = createHash("sha256")
      .update(fullKey)
      .digest("hex");

    const receivedBuffer = Buffer.from(receivedHash, "hex");
    const storedBuffer = Buffer.from(storedKey.keyHash, "hex");

    // 7. Compare hashes safely
    if (
      receivedBuffer.length !== storedBuffer.length ||
      !timingSafeEqual(receivedBuffer, storedBuffer)
    ) {
      return {
        success: false as const,
        error: "Invalid API key",
        status: 401,
      };
    }

    // 8. Update last used time
    await db
      .update(apiKeys)
      .set({ lastUsedAt: new Date() })
      .where(eq(apiKeys.id, storedKey.id));

    // 9. Return authenticated business
    return {
      success: true as const,
      organizationId: storedKey.organizationId,
      apiKeyId: storedKey.id,
    };
  } catch (error) {
    console.error("API key verification error:", error);

    return {
      success: false as const,
      error: "API authentication failed",
      status: 500,
    };
  }
}

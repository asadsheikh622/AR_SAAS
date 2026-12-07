
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";
import { HeadObjectCommand } from "@aws-sdk/client-s3";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { r2, R2_BUCKET_NAME } from "@/lib/r2";
import { products, memberships, productAssets } from "@/db/schema";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_MODEL_SIZE = 50 * 1024 * 1024;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id: productId } = await params;
    const { assetId } = await request.json();

    if (typeof assetId !== "string" || !assetId) {
      return NextResponse.json(
        { message: "Invalid asset ID." },
        { status: 400 }
      );
    }

    const [asset] = await db
      .select({
        id: productAssets.id,
        storageKey: productAssets.storageKey,
        mimeType: productAssets.mimeType,
        type: productAssets.type,
        role: memberships.role,
      })
      .from(productAssets)
      .innerJoin(
        products,
        eq(productAssets.productId, products.id)
      )
      .innerJoin(
        memberships,
        eq(products.organizationId, memberships.organizationId)
      )
      .where(
        and(
          eq(productAssets.id, assetId),
          eq(productAssets.productId, productId),
          eq(memberships.userId, session.user.id),
          eq(productAssets.status, "pending")
        )
      )
      .limit(1);

    if (!asset) {
      return NextResponse.json(
        { message: "Asset not found or access denied." },
        { status: 404 }
      );
    }

    if (asset.role === "editor") {
      return NextResponse.json(
        { message: "You do not have permission to complete asset uploads." },
        { status: 403 }
      );
    }

    const uploadedObject = await r2.send(
      new HeadObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: asset.storageKey,
      })
    );

    const maxSize =
      asset.type === "model_3d"
        ? MAX_MODEL_SIZE
        : MAX_IMAGE_SIZE;

    if (
      !uploadedObject.ContentLength ||
      uploadedObject.ContentLength <= 0 ||
      uploadedObject.ContentLength > maxSize ||
      uploadedObject.ContentType !== asset.mimeType
    ) {
      return NextResponse.json(
        { message: "Uploaded file failed verification." },
        { status: 400 }
      );
    }

    const updatedAssets = await db
      .update(productAssets)
      .set({
        status: "ready",
        fileSize: uploadedObject.ContentLength,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(productAssets.id, assetId),
          eq(productAssets.productId, productId),
          eq(productAssets.status, "pending")
        )
      )
      .returning({ id: productAssets.id });

    if (!updatedAssets.length) {
      return NextResponse.json(
        { message: "Asset could not be verified or was already processed." },
        { status: 409 }
      );
    }

    const publicBaseUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

    if (!publicBaseUrl) {
      throw new Error("R2_PUBLIC_URL is missing.");
    }

    const fileUrl = `${publicBaseUrl}/${asset.storageKey}`;

    return NextResponse.json({
      success: true,
      message:
        asset.type === "model_3d"
          ? "3D model uploaded successfully."
          : "Product image uploaded successfully.",
      assetId,
      fileUrl,
      ...(asset.type === "image"
        ? { imageUrl: fileUrl }
        : { modelUrl: fileUrl }),
    });
  } catch (error) {
    console.error("Asset upload completion error:", error);

    return NextResponse.json(
      { message: "Could not verify uploaded file." },
      { status: 500 }
    );
  }
}

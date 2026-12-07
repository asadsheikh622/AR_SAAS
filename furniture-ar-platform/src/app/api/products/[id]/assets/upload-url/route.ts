
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { r2, R2_BUCKET_NAME } from "@/lib/r2";
import { products, memberships, productAssets } from "@/db/schema";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_MODEL_SIZE = 50 * 1024 * 1024;

const allowedImageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const allowedModelTypes: Record<string, string> = {
  "model/gltf-binary": "glb",
  "application/octet-stream": "glb",
};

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
    const body = await request.json();

    const fileName = String(body.fileName ?? "");
    const contentType = String(body.contentType ?? "");
    const fileSize = Number(body.fileSize);
    const assetType = body.type;

    let extension: string;
    let folder: string;
    let maxSize: number;

    if (assetType === "image") {
      extension = allowedImageTypes[contentType];
      folder = "images";
      maxSize = MAX_IMAGE_SIZE;

      if (!extension) {
        return NextResponse.json(
          { message: "Use JPG, PNG, WebP or AVIF images." },
          { status: 400 }
        );
      }
    } else if (assetType === "model_3d") {
      extension = allowedModelTypes[contentType];
      folder = "models";
      maxSize = MAX_MODEL_SIZE;

      if (!extension || !fileName.toLowerCase().endsWith(".glb")) {
        return NextResponse.json(
          { message: "Only GLB 3D models are supported." },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { message: "Invalid asset type." },
        { status: 400 }
      );
    }

    if (
      !fileName ||
      !Number.isFinite(fileSize) ||
      fileSize <= 0 ||
      fileSize > maxSize
    ) {
      return NextResponse.json(
        {
          message:
            assetType === "image"
              ? "Image size must be between 1 byte and 10 MB."
              : "GLB model size must be between 1 byte and 50 MB.",
        },
        { status: 400 }
      );
    }

    const [authorizedProduct] = await db
      .select({
        id: products.id,
        role: memberships.role,
      })
      .from(products)
      .innerJoin(
        memberships,
        eq(products.organizationId, memberships.organizationId)
      )
      .where(
        and(
          eq(products.id, productId),
          eq(memberships.userId, session.user.id)
        )
      )
      .limit(1);

    if (!authorizedProduct) {
      return NextResponse.json(
        { message: "Product not found or access denied." },
        { status: 404 }
      );
    }

    if (authorizedProduct.role === "editor") {
      return NextResponse.json(
        { message: "You do not have permission to upload assets." },
        { status: 403 }
      );
    }

    const storageKey =
      `products/${productId}/${folder}/${randomUUID()}.${extension}`;

    const uploadUrl = await getSignedUrl(
      r2,
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: storageKey,
        ContentType: contentType,
      }),
      { expiresIn: 300 }
    );

    const [asset] = await db
      .insert(productAssets)
      .values({
        productId,
        type: assetType,
        status: "pending",
        fileName,
        storageKey,
        mimeType: contentType,
        fileSize,
        isPrimary: false,
      })
      .returning({ id: productAssets.id });

    return NextResponse.json({
      assetId: asset.id,
      uploadUrl,
      storageKey,
    });
  } catch (error) {
    console.error("Asset upload URL error:", error);

    return NextResponse.json(
      { message: "Could not prepare asset upload." },
      { status: 500 }
    );
  }
}

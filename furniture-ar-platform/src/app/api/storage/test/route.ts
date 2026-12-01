import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { HeadBucketCommand } from "@aws-sdk/client-s3";

import { auth } from "@/lib/auth";
import { r2, R2_BUCKET_NAME } from "@/lib/r2";

export async function GET() {
  try {
    // Only logged-in users can run this test
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check whether the bucket is accessible
    await r2.send(
      new HeadBucketCommand({
        Bucket: R2_BUCKET_NAME,
      })
    );

    return NextResponse.json({
      success: true,
      message: "Cloudflare R2 connected successfully!",
      bucket: R2_BUCKET_NAME,
    });
  } catch (error) {
    console.error("R2 connection test failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "R2 connection failed. Check your environment variables and bucket permissions.",
      },
      { status: 500 }
    );
  }
}
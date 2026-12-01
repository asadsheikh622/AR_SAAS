
"use client";

import { useEffect, useRef, useState } from "react";

interface ProductImageUploadProps {
  productId: string;
}

interface ProductImage {
  id: string;
  fileName: string;
  imageUrl: string;
  isPrimary: boolean;
}

export default function ProductImageUpload({
  productId,
}: ProductImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loadingImages, setLoadingImages] = useState(true);
  const [settingMain, setSettingMain] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [images, setImages] = useState<ProductImage[]>([]);

  async function fetchImages() {
    try {
      const response = await fetch(
        `/api/products/${productId}/assets`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load images.");
      }

      setImages(data.images || []);
    } catch (error) {
      console.error("Image loading error:", error);
      setMessage(
        error instanceof Error ? error.message : "Could not load images."
      );
    } finally {
      setLoadingImages(false);
    }
  }

  useEffect(() => {
    fetchImages();
  }, [productId]);

  async function handleSetMain(imageId: string) {
    try {
      setSettingMain(imageId);
      setMessage("");

      const response = await fetch(
        `/api/products/${productId}/assets`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ imageId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not set main image.");
      }

      await fetchImages();
      setMessage("Main image updated successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to update main image."
      );
    } finally {
      setSettingMain(null);
    }
  }

  async function handleUpload() {
    if (!file) return;

    try {
      setUploading(true);
      setMessage("");

      const urlResponse = await fetch(
        `/api/products/${productId}/assets/upload-url`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            contentType: file.type,
            fileSize: file.size,
              type: "image",
          }),
        }
      );

      const urlData = await urlResponse.json();

      if (!urlResponse.ok) {
        throw new Error(
          urlData.message || urlData.error || "Could not prepare upload."
        );
      }

      const uploadResponse = await fetch(urlData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("Image upload to R2 failed.");
      }

      const completeResponse = await fetch(
        `/api/products/${productId}/assets/complete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assetId: urlData.assetId,
          }),
        }
      );

      const completeData = await completeResponse.json();

      if (!completeResponse.ok) {
        throw new Error(
          completeData.message ||
            completeData.error ||
            "Image verification failed."
        );
      }

      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchImages();
      setMessage("Image uploaded successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="font-semibold text-gray-900">
        Product Images
      </h3>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        disabled={uploading}
        onChange={(event) => {
          setFile(event.target.files?.[0] ?? null);
          setMessage("");
        }}
        className="hidden"
      />

      <button
        type="button"
        disabled={uploading}
        onClick={() => fileInputRef.current?.click()}
        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100 disabled:opacity-50"
      >
        Choose Image
      </button>

      {file && (
        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            Selected: {file.name}
          </p>

          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="block rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload Image"}
          </button>
        </div>
      )}

      {message && (
        <p className="text-sm text-gray-700" role="status">
          {message}
        </p>
      )}

      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-800">
          Uploaded Images
        </h4>

        {loadingImages ? (
          <p className="text-sm text-gray-500">Loading images...</p>
        ) : images.length === 0 ? (
          <p className="text-sm text-gray-500">
            No images uploaded yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-4">
            {images.map((image) => (
              <div key={image.id} className="w-32 space-y-2">
                <img
                  src={image.imageUrl}
                  alt={image.fileName}
                  className="h-32 w-32 rounded-lg border border-gray-200 object-cover"
                />

                <p className="truncate text-xs text-gray-600">
                  {image.fileName}
                </p>

                {image.isPrimary ? (
                  <span className="block text-xs font-semibold text-green-700">
                    ✓ Main Image
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetMain(image.id)}
                    disabled={settingMain !== null}
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-100 disabled:opacity-50"
                  >
                    {settingMain === image.id
                      ? "Updating..."
                      : "Set as Main"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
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

  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loadingImages, setLoadingImages] = useState(true);
  const [settingMain, setSettingMain] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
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
    let cancelled = false;

    async function loadInitialImages() {
      try {
        const response = await fetch(
          `/api/products/${productId}/assets`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load images.");
        }

        if (!cancelled) {
          setImages(data.images || []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Image loading error:", error);
          setMessage(
            error instanceof Error ? error.message : "Could not load images."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingImages(false);
        }
      }
    }

    loadInitialImages();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  async function handleUpload() {
    if (files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);
    setMessage("");

    let successful = 0;
    const failedFiles: string[] = [];

    try {
      for (const file of files) {
        try {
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
            throw new Error("R2 upload failed.");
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

          successful++;
        } catch (error) {
          console.error(`Upload failed: ${file.name}`, error);
          failedFiles.push(file.name);
        }

        setUploadProgress(successful + failedFiles.length);
      }

      setFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchImages();

      if (failedFiles.length === 0) {
        setMessage(`${successful} image(s) uploaded successfully!`);
      } else {
        setMessage(
          `${successful} uploaded. ${failedFiles.length} failed: ${failedFiles.join(", ")}`
        );
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(imageId: string) {
    if (!window.confirm("Are you sure you want to delete this image?")) {
      return;
    }

    try {
      setDeleting(imageId);
      setMessage("");

      const response = await fetch(
        `/api/products/${productId}/assets`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete image.");
      }

      await fetchImages();
      setMessage("Image deleted successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Image deletion failed."
      );
    } finally {
      setDeleting(null);
    }
  }

  async function handleSetMain(imageId: string) {
    try {
      setSettingMain(imageId);
      setMessage("");

      const response = await fetch(
        `/api/products/${productId}/assets`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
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

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="font-semibold text-gray-900">
        Product Images
      </h3>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        disabled={uploading}
        onChange={(event) => {
          setFiles(Array.from(event.target.files || []));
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
        Choose Images
      </button>

      {files.length > 0 && (
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-gray-800">
              {files.length} image(s) selected
            </p>

            <ul className="mt-2 space-y-1">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="text-xs text-gray-600"
                >
                  {file.name} — {(file.size / (1024 * 1024)).toFixed(2)} MB
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {uploading
              ? `Uploading ${uploadProgress}/${files.length}...`
              : `Upload ${files.length} Image(s)`}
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
                <Image
                  src={image.imageUrl}
                  alt={image.fileName}
                  width={128}
                  height={128}
                  unoptimized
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
                    disabled={settingMain !== null || deleting !== null}
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-100 disabled:opacity-50"
                  >
                    {settingMain === image.id
                      ? "Updating..."
                      : "Set as Main"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(image.id)}
                  disabled={deleting !== null || settingMain !== null}
                  className="w-full rounded-md border border-red-200 px-2 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  {deleting === image.id ? "Deleting..." : "Delete Image"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

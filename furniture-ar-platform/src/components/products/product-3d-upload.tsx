
"use client";

import { useEffect, useRef, useState } from "react";
interface Product3DUploadProps {
  productId: string;
}

interface ProductModel {
  id: string;
  fileName: string;
  modelUrl: string;
  fileSize: number | null;
  createdAt: string;
}

const MAX_MODEL_SIZE = 50 * 1024 * 1024;

export default function Product3DUpload({
  productId,
}: Product3DUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [models, setModels] = useState<ProductModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function fetchModels() {
    try {
      const response = await fetch(
        `/api/products/${productId}/assets/models`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load 3D models.");
      }

      setModels(data.models || []);
    } catch (error) {
      console.error("3D model loading error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not load 3D models."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
  let cancelled = false;

  async function loadInitialModels() {
    try {
      const response = await fetch(
        `/api/products/${productId}/assets/models`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load 3D models.");
      }

      if (!cancelled) {
        setModels(data.models || []);
      }
    } catch (error) {
      if (!cancelled) {
        console.error("3D model loading error:", error);
        setMessage(
          error instanceof Error
            ? error.message
            : "Could not load 3D models."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  loadInitialModels();

  return () => {
    cancelled = true;
  };
}, [productId]);

  async function handleUpload() {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".glb")) {
      setMessage("Please select a GLB file.");
      return;
    }

    if (file.size <= 0 || file.size > MAX_MODEL_SIZE) {
      setMessage("3D model must be smaller than 50 MB.");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const contentType = file.type || "application/octet-stream";

      // Step 1: Get signed upload URL
      const urlResponse = await fetch(
        `/api/products/${productId}/assets/upload-url`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fileName: file.name,
            contentType,
            fileSize: file.size,
            type: "model_3d",
          }),
        }
      );

      const urlData = await urlResponse.json();

      if (!urlResponse.ok) {
        throw new Error(
          urlData.message || "Could not prepare 3D model upload."
        );
      }

      // Step 2: Upload model to Cloudflare R2
      const uploadResponse = await fetch(urlData.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": contentType,
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("3D model upload to R2 failed.");
      }

      // Step 3: Verify uploaded model
      const completeResponse = await fetch(
        `/api/products/${productId}/assets/complete`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            assetId: urlData.assetId,
          }),
        }
      );

      const completeData = await completeResponse.json();

      if (!completeResponse.ok) {
        throw new Error(
          completeData.message || "3D model verification failed."
        );
      }

      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchModels();
      setMessage("3D model uploaded successfully!");
    } catch (error) {
      console.error("3D model upload error:", error);
      setMessage(
        error instanceof Error ? error.message : "3D model upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  function formatFileSize(size: number | null) {
    if (!size) return "Size unavailable";
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
      <div>
        <h3 className="font-semibold text-gray-900">
          3D Product Model
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Upload a GLB model. Maximum file size: 50 MB.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,model/gltf-binary,application/octet-stream"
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
        Choose GLB Model
      </button>

      {file && (
        <div className="space-y-2 rounded-lg bg-gray-50 p-3">
          <p className="break-all text-sm text-gray-700">
            Selected: {file.name}
          </p>
          <p className="text-xs text-gray-500">
            {formatFileSize(file.size)}
          </p>

          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload 3D Model"}
          </button>
        </div>
      )}

      {message && (
        <p className="text-sm text-gray-700" role="status">
          {message}
        </p>
      )}

      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-gray-800">
          Uploaded 3D Models
        </h4>

        {loading ? (
          <p className="text-sm text-gray-500">Loading models...</p>
        ) : models.length === 0 ? (
          <p className="text-sm text-gray-500">
            No 3D model uploaded yet.
          </p>
        ) : (
          <div className="space-y-2">
            {models.map((model) => (
              <div
                key={model.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
              >
                <div className="min-w-0">
                  <p className="break-all text-sm font-medium text-gray-800">
                    {model.fileName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(model.fileSize)}
                  </p>
                  <span className="text-xs font-medium text-green-700">
                    ✓ Uploaded
                  </span>
                </div>

                <a
                  href={model.modelUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-blue-700 hover:underline"
                >
                  Open file
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

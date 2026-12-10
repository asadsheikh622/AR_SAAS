
"use client";

import { useEffect, useRef, useState, createElement } from "react";

interface Product3DViewerProps {
  modelUrl: string;
  productName?: string;
}

export default function Product3DViewer({
  modelUrl,
  productName = "3D Furniture Model",
}: Product3DViewerProps) {
  const viewerRef = useRef<HTMLElement | null>(null);

  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelError, setModelError] = useState("");

  useEffect(() => {
    const viewer = viewerRef.current;

    if (!viewer || !modelUrl) return;

    setModelLoaded(false);
    setModelError("");

    const handleLoad = () => {
      setModelLoaded(true);
      setModelError("");
    };

    const handleError = (event: Event) => {
      const detail = (event as CustomEvent).detail;

      setModelError(
        detail?.message ||
        detail?.type ||
        "Unable to load the 3D model."
      );
    };

    viewer.addEventListener("load", handleLoad);
    viewer.addEventListener("error", handleError);

    import("@google/model-viewer").catch(() => {
      setModelError("3D Viewer could not be loaded.");
    });

    return () => {
      viewer.removeEventListener("load", handleLoad);
      viewer.removeEventListener("error", handleError);
    };
  }, [modelUrl]);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#f8f8f5] to-[#eae9e3]">

      {/* Viewer Header */}
      <div className="absolute left-4 right-4 top-4 z-10 flex items-center justify-between">
        <span className="rounded-full bg-white/90 px-3 py-2 text-xs font-semibold text-gray-800 shadow-sm backdrop-blur">
          360° INTERACTIVE VIEW
        </span>

        <span className="rounded-full bg-white/90 px-3 py-2 text-xs text-gray-600 shadow-sm backdrop-blur">
          Drag to rotate
        </span>
      </div>

      {/* 3D Model */}
      {createElement(
        "model-viewer",
        {
          ref: viewerRef,
          src: modelUrl,
          alt: productName,
          "camera-controls": true,
          "auto-rotate": true,
          "shadow-intensity": "1",
          exposure: "1",
          ar: true,
          "ar-modes": "scene-viewer webxr quick-look",
          "ar-scale": "auto",
          "ar-placement": "floor",
          style: {
            width: "100%",
            height: "clamp(320px, 55vw, 500px)",
            backgroundColor: "transparent",
          },
        } as any,
        createElement(
          "button",
          {
            slot: "ar-button",
            className:
              "absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gray-900 px-6 py-3 text-sm font-semibold text-white shadow-xl transition hover:bg-gray-700",
          },
          "View in Your Room"
        )
      )}

      {/* Loading State */}
      {!modelLoaded && !modelError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#f1f0eb]/90">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-gray-900" />

          <p className="mt-4 text-sm font-semibold text-gray-800">
            Preparing 3D Experience
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Loading your furniture model...
          </p>
        </div>
      )}

      {/* Error State */}
      {modelError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#f8f7f3] p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-xl text-red-600">
            !
          </div>

          <p className="mt-4 font-semibold text-gray-800">
            3D Model Unavailable
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {modelError}
          </p>
        </div>
      )}

    </div>
  );
}

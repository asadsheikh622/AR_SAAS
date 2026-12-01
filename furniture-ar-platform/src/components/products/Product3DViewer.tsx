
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
      console.log("3D model loaded successfully");
      setModelLoaded(true);
      setModelError("");
    };

    const handleError = (event: Event) => {
      console.error("3D model loading error:", event);

      const detail = (event as CustomEvent).detail;

      setModelError(
        detail?.message ||
        detail?.type ||
        "Model load failed. Check browser console."
      );
    };

    viewer.addEventListener("load", handleLoad);
    viewer.addEventListener("error", handleError);

    import("@google/model-viewer").catch((error) => {
      console.error("Model Viewer import failed:", error);
      setModelError("Google Model Viewer load nahi ho saka.");
    });

    return () => {
      viewer.removeEventListener("load", handleLoad);
      viewer.removeEventListener("error", handleError);
    };
  }, [modelUrl]);

  if (!modelUrl) {
    return (
      <div className="flex h-[400px] items-center justify-center rounded-xl bg-gray-100 text-gray-500">
        No 3D model available
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-[#f5f5f5]">
      {/* {createElement("model-viewer", {
        ref: viewerRef,
        src: modelUrl,
        alt: productName,
        "camera-controls": true,
        "auto-rotate": true,
        "shadow-intensity": "1",
        exposure: "1",
        style: {
          width: "100%",
          height: "450px",
          backgroundColor: "#f5f5f5",
        },
      } as any)} */}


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

          // AR settings
          ar: true,
          "ar-modes": "scene-viewer webxr quick-look",
          "ar-scale": "auto",
          "ar-placement": "floor",

          style: {
            width: "100%",
            height: "450px",
            backgroundColor: "#f5f5f5",
          },
        } as any,
        createElement(
          "button",
          {
            slot: "ar-button",
            className:
              "absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-gray-900 px-6 py-3 font-semibold text-white shadow-lg",
          },
          "View in Your Room"
        )
      )}


      {modelError && (
        <div className="p-3 text-center text-red-600">
          **3D Model Error:** {modelError}
        </div>
      )}

      {!modelLoaded && !modelError && (
        <p className="p-2 text-center text-gray-500">
          Loading 3D model...
        </p>
      )}

      {modelLoaded && (
        <p className="p-2 text-center text-green-600">
          3D Model Loaded Successfully
        </p>
      )}
    </div>
  );
}

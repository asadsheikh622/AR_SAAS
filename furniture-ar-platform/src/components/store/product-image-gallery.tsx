
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Product3DViewer from "@/components/products/Product3DViewer";

interface GalleryImage {
  id: string;
  fileName: string;
  imageUrl: string;
  isPrimary: boolean;
}

interface ProductImageGalleryProps {
  images: GalleryImage[];
  productName: string;
  modelUrl?: string | null;
}

export default function ProductImageGallery({
  images,
  productName,
  modelUrl,
}: ProductImageGalleryProps) {
  const initialImage =
    images.find((image) => image.isPrimary) || images[0];

  const [selectedImageId, setSelectedImageId] =
    useState<string | null>(initialImage?.id ?? null);

  const [zoomOpen, setZoomOpen] = useState(false);

  const selectedImage =
    selectedImageId === null
      ? undefined
      : images.find((image) => image.id === selectedImageId) ||
      images.find((image) => image.isPrimary) ||
      images[0];

  const currentIndex = selectedImage
    ? images.findIndex((image) => image.id === selectedImage.id)
    : -1;

  const showNext = useCallback(() => {
    if (!images.length) return;

    const nextIndex =
      currentIndex < 0 ? 0 : (currentIndex + 1) % images.length;

    setSelectedImageId(images[nextIndex].id);
  }, [images, currentIndex]);

  const showPrevious = useCallback(() => {
    if (!images.length) return;

    const previousIndex =
      currentIndex < 0
        ? images.length - 1
        : (currentIndex - 1 + images.length) % images.length;

    setSelectedImageId(images[previousIndex].id);
  }, [images, currentIndex]);

  useEffect(() => {
    if (!zoomOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomOpen(false);
      if (event.key === "ArrowRight") showNext();
      if (event.key === "ArrowLeft") showPrevious();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [zoomOpen, showNext, showPrevious]);

  return (
    <div className="space-y-4">

      {/* Main Preview */}
      <div className="overflow-hidden rounded-2xl border bg-white">

        {selectedImage ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="block w-full cursor-zoom-in"
              aria-label="Zoom product image"
            >
              <Image
                src={selectedImage.imageUrl}
                alt={productName}
                width={1000}
                height={1000}
                unoptimized
                className="aspect-square w-full object-contain p-4"
              />
            </button>

            <span className="absolute left-4 top-4 rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white">
              {selectedImage.isPrimary ? "MAIN IMAGE" : "PRODUCT IMAGE"}
            </span>

            <span className="absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-2 text-xs text-gray-700 shadow">
              Click to zoom
            </span>
          </div>
        ) : modelUrl ? (
          <Product3DViewer
            modelUrl={modelUrl}
            productName={productName}
          />
        ) : (
          <div className="flex aspect-square items-center justify-center bg-[#eeece5]">
            <p className="text-sm text-gray-500">
              Product Image Coming Soon
            </p>
          </div>
        )}

      </div>

      {/* Gallery Thumbnails */}
      <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

        {images.map((image) => (
          <button
            key={image.id}
            type="button"
            onClick={() => {
              setSelectedImageId(image.id);
              setZoomOpen(false);
            }}
            className={`relative h-16 w-16 shrink-0 sm:h-20 sm:w-20 overflow-hidden rounded-xl border-2 bg-white transition ${selectedImageId === image.id
              ? "border-gray-900"
              : "border-gray-200 hover:border-gray-500"
              }`}
            aria-label={`Show ${image.fileName}`}
          >
            <Image
              src={image.imageUrl}
              alt={image.fileName}
              width={80}
              height={80}
              unoptimized
              className="h-full w-full object-cover"
            />

            {image.isPrimary && (
              <span className="absolute inset-x-0 bottom-0 bg-gray-900/80 py-1 text-[9px] font-bold text-white">
                MAIN
              </span>
            )}
          </button>
        ))}

        {modelUrl && (
          <button
            type="button"
            onClick={() => {
              setSelectedImageId(null);
              setZoomOpen(false);
            }}
            className={`flex h-16 w-16 shrink-0 sm:h-20 sm:w-20 flex-col items-center justify-center gap-1 rounded-xl border-2 transition ${selectedImageId === null
              ? "border-gray-900 bg-gray-100"
              : "border-gray-200 bg-white hover:border-gray-500"
              }`}
            aria-label="View product in 3D"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-7 w-7"
            >
              <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
              <path d="m4 7.5 8 4.5 8-4.5M12 12v9M8 5.25l8 4.5" />
            </svg>

            <span className="text-xs font-semibold">3D View</span>
          </button>
        )}

      </div>

      {/* Fullscreen Image Preview */}
      {zoomOpen && selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-5 top-5 z-10 rounded-full bg-white px-5 py-3 text-sm font-bold text-black"
          >
            Close ✕
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                className="absolute left-3 z-10 rounded-full bg-white/90 px-4 py-3 text-xl text-black"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                className="absolute right-3 top-1/2 z-10 rounded-full bg-white/90 px-4 py-3 text-xl text-black"
              >
                ›
              </button>
            </>
          )}

          <div className="flex max-h-[90vh] max-w-full flex-col items-center">
            <Image
              src={selectedImage.imageUrl}
              alt={productName}
              width={1600}
              height={1200}
              unoptimized
              onClick={(event) => event.stopPropagation()}
              className="h-auto max-h-[82vh] max-w-full rounded-lg object-contain"
            />

            <p className="mt-3 text-sm text-white">
              Image {currentIndex + 1} of {images.length}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}

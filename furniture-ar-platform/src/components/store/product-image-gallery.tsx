
"use client";

import { useEffect, useState } from "react";

interface GalleryImage {
  id: string;
  fileName: string;
  imageUrl: string;
  isPrimary: boolean;
}

interface ProductImageGalleryProps {
  images: GalleryImage[];
  productName: string;
}

export default function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const initialImage =
    images.find((image) => image.isPrimary) || images[0];

  const [selectedImage, setSelectedImage] =
    useState<GalleryImage | undefined>(initialImage);

  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setSelectedImage(
      images.find((image) => image.isPrimary) || images[0]
    );
  }, [images]);

  useEffect(() => {
    if (!zoomOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomOpen(false);

      if (event.key === "ArrowRight") {
        setSelectedImage((current) => {
          if (!current) return current;
          const index = images.findIndex((img) => img.id === current.id);
          return images[(index + 1) % images.length];
        });
      }

      if (event.key === "ArrowLeft") {
        setSelectedImage((current) => {
          if (!current) return current;
          const index = images.findIndex((img) => img.id === current.id);
          return images[(index - 1 + images.length) % images.length];
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [zoomOpen, images]);

  if (!images.length || !selectedImage) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-[#eeece5]">
        <p className="text-sm text-gray-500">
          Product Image Coming Soon
        </p>
      </div>
    );
  }

  const currentIndex = images.findIndex(
    (image) => image.id === selectedImage.id
  );

  const openImage = (image: GalleryImage) => {
    setSelectedImage(image);
    setZoomOpen(true);
  };

  const showNext = () => {
    setSelectedImage(images[(currentIndex + 1) % images.length]);
  };

  const showPrevious = () => {
    setSelectedImage(
      images[(currentIndex - 1 + images.length) % images.length]
    );
  };

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative overflow-hidden rounded-2xl border bg-white">
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className="block w-full cursor-zoom-in"
          aria-label="Open product image"
        >
          <img
            src={selectedImage.imageUrl}
            alt={productName}
            className="aspect-square w-full object-contain p-3"
          />
        </button>

        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white">
          {selectedImage.isPrimary ? "MAIN IMAGE" : "SELECTED IMAGE"}
        </span>

        <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-2 text-xs text-gray-700 shadow">
          Click to zoom
        </span>
      </div>

      {/* Thumbnails */}
      <div className="flex flex-wrap gap-3">
        {images.map((image) => (
          <button
            key={image.id}
            type="button"
            onClick={() => openImage(image)}
            className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 bg-white transition ${
              selectedImage.id === image.id
                ? "border-gray-900"
                : "border-gray-200 hover:border-gray-500"
            }`}
            aria-label={`Open ${image.fileName}`}
          >
            <img
              src={image.imageUrl}
              alt={image.fileName}
              className="h-full w-full object-cover"
            />

            {image.isPrimary && (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gray-900/80 py-1 text-[9px] font-bold text-white">
                MAIN
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Fullscreen Preview */}
      {zoomOpen && (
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
                aria-label="Previous image"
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
                aria-label="Next image"
              >
                ›
              </button>
            </>
          )}

          <div className="flex max-h-[90vh] max-w-full flex-col items-center">
            <img
              src={selectedImage.imageUrl}
              alt={productName}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[82vh] max-w-full rounded-lg object-contain"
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

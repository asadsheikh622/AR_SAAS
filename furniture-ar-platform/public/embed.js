
(function () {
  "use strict";

  const script = document.currentScript;

  if (!script) return;

  const API_BASE = (
    script.dataset.apiBase || new URL(script.src).origin
  ).replace(/\/$/, "");

  // Load Google Model Viewer only once
  function loadModelViewer() {
    if (customElements.get("model-viewer")) {
      return Promise.resolve();
    }

    if (window.furnitureModelViewerPromise) {
      return window.furnitureModelViewerPromise;
    }

    window.furnitureModelViewerPromise = new Promise(
      (resolve, reject) => {
        const viewerScript = document.createElement("script");

        viewerScript.type = "module";
        viewerScript.src =
          "https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";

        viewerScript.onload = () => resolve();
        viewerScript.onerror = () =>
          reject(new Error("Unable to load 3D viewer"));

        document.head.appendChild(viewerScript);
      }
    );

    return window.furnitureModelViewerPromise;
  }

  // Create widget
  async function initializeWidget(container) {
    if (container.dataset.initialized === "true") return;

    const productId = container.dataset.productId;

    if (!productId) {
      container.textContent = "Furniture product ID is missing.";
      return;
    }

    container.dataset.initialized = "true";

    const shadow = container.attachShadow({ mode: "open" });

    shadow.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          font-family: Arial, sans-serif;
        }

        * {
          box-sizing: border-box;
        }

        .card {
          width: 100%;
          max-width: 650px;
          overflow: hidden;
          border: 1px solid #e5e7eb;
          border-radius: 14px;
          background: #ffffff;
          color: #171717;
        }

        .heading {
          padding: 18px 20px 10px;
        }

        .heading h2 {
          margin: 0;
          font-size: 21px;
          font-weight: 700;
        }

        .viewer-area {
          position: relative;
          width: 100%;
          min-height: 320px;
          background: #f5f5f5;
        }

        model-viewer {
          display: block;
          width: 100%;
          height: 400px;
          background: #f5f5f5;
          --poster-color: #f5f5f5;
        }

        .product-image {
          display: block;
          width: 100%;
          max-height: 400px;
          object-fit: contain;
        }

        .ar-button {
          position: absolute;
          bottom: 16px;
          right: 16px;
          border: none;
          border-radius: 8px;
          padding: 12px 18px;
          background: #171717;
          color: white;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .details {
          padding: 18px 20px;
        }

        .description {
          margin: 10px 0;
          color: #666;
          font-size: 14px;
          line-height: 1.6;
        }

        .price {
          font-size: 20px;
          font-weight: 700;
        }

        .dimensions {
          margin-top: 12px;
          color: #777;
          font-size: 13px;
        }

        .status {
          padding: 24px;
          text-align: center;
          color: #666;
          font-size: 14px;
        }

        @media (max-width: 480px) {
          model-viewer {
            height: 300px;
          }

          .heading h2 {
            font-size: 18px;
          }
        }
      </style>

      <div class="card">
        <div class="status">Loading furniture product...</div>
      </div>
    `;

    const card = shadow.querySelector(".card");

    try {
      const response = await fetch(
        `${API_BASE}/api/embed/products/${encodeURIComponent(productId)}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to load furniture product"
        );
      }

      const product = data.product;
      const assets = product.assets || [];

      const model = assets.find(
        (asset) =>
          asset.type === "model_3d" && asset.url
      );

      const primaryImage =
        assets.find(
          (asset) =>
            asset.type === "image" &&
            asset.isPrimary &&
            asset.url
        ) ||
        assets.find(
          (asset) => asset.type === "image" && asset.url
        );

      card.innerHTML = `
        <div class="heading">
          <h2 class="product-name"></h2>
        </div>

        <div class="viewer-area">
          <div class="viewer-content"></div>
        </div>

        <div class="details">
          <div class="price"></div>
          <p class="description"></p>
          <div class="dimensions"></div>
        </div>
      `;

      card.querySelector(".product-name").textContent =
        product.name || "Furniture Product";

      card.querySelector(".price").textContent =
        product.price
          ? `${product.currency || ""} ${product.price}`
          : "";

      card.querySelector(".description").textContent =
        product.description || "";

      const dimensions = [
        product.widthMm ? `W: ${product.widthMm} mm` : null,
        product.heightMm ? `H: ${product.heightMm} mm` : null,
        product.depthMm ? `D: ${product.depthMm} mm` : null,
      ]
        .filter(Boolean)
        .join(" × ");

      card.querySelector(".dimensions").textContent =
        dimensions;

      const viewerContent = card.querySelector(".viewer-content");

      if (model) {
        await loadModelViewer();

        const viewer = document.createElement("model-viewer");



        viewer.setAttribute("src", model.url);
        viewer.setAttribute("alt", product.name || "3D furniture model");
        viewer.setAttribute("camera-controls", "");
        viewer.setAttribute("auto-rotate", "");
        viewer.setAttribute("shadow-intensity", "1");
        viewer.setAttribute("ar-modes", "webxr scene-viewer quick-look");
        viewer.setAttribute("ar", "");
        viewer.setAttribute("loading", "eager");
        viewer.setAttribute("reveal", "auto");
        viewer.setAttribute("crossorigin", "anonymous");

        viewer.addEventListener("error", () => {
          console.error("Model error:", viewer.src);

          console.log("Model viewer state:", {
            loaded: viewer.loaded,
            modelIsVisible: !!viewer.model
          });
        });
        viewer.addEventListener("load", () => {
          console.log("Furniture 3D model loaded successfully:", model.url);
        });

        viewer.addEventListener("error", (event) => {
          console.error("Furniture 3D model loading error:", event);

          const errorMessage = document.createElement("div");
          errorMessage.className = "status";
          errorMessage.textContent =
            "3D model could not load. Please check your internet connection.";
          viewerContent.appendChild(errorMessage);
        });



        const arButton = document.createElement("button");
        arButton.className = "ar-button";
        arButton.setAttribute("slot", "ar-button");
        arButton.textContent = "View in Your Room";

        viewer.appendChild(arButton);
        viewerContent.appendChild(viewer);

        // Fallback message
        const arMessage = document.createElement("div");
        arMessage.className = "status";
        arMessage.style.display = "none";
        viewerContent.appendChild(arMessage);

        function showARFallback(message) {
          arMessage.textContent = message;
          arMessage.style.display = "block";
        }

        // Check device AR compatibility after model loads
        viewer.addEventListener("load", () => {
          setTimeout(() => {
            if (!viewer.canActivateAR) {
              arButton.style.display = "none";

              showARFallback(
                "AR is not supported on this device. You can still rotate and view this furniture in 3D."
              );
            }
          }, 1500);
        });

        // Handle AR launch failure
        viewer.addEventListener("ar-status", (event) => {
          console.log("AR Status:", event.detail.status);

          if (event.detail.status === "failed") {
            showARFallback(
              "Unable to start AR on this device. Please continue using the 3D preview."
            );
          }

          if (event.detail.status === "session-started") {
            arMessage.style.display = "none";
          }
        });

        // Handle tracking issues
        viewer.addEventListener("ar-tracking", (event) => {
          console.log("AR Tracking:", event.detail.status);

          if (event.detail.status === "not-tracking") {
            showARFallback(
              "Move your phone slowly and point the camera toward a well-lit area."
            );
          }
        });


      } else if (primaryImage) {
        const image = document.createElement("img");

        image.className = "product-image";
        image.src = primaryImage.url;
        image.alt = product.name || "Furniture product";

        viewerContent.appendChild(image);

      } else {
        viewerContent.textContent =
          "No 3D model or product image available.";
      }

    } catch (error) {
      console.error("Furniture AR Widget Error:", error);

      card.innerHTML = `
        <div class="status"></div>
      `;

      card.querySelector(".status").textContent =
        error.message || "Unable to load furniture viewer.";

      container.dataset.initialized = "false";
    }
  }

  // Initialize all widget containers
  function initializeAll() {
    document
      .querySelectorAll("[data-furniture-ar]")
      .forEach(initializeWidget);
  }

  initializeAll();

  // Support containers added later
  const observer = new MutationObserver(initializeAll);

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
})();

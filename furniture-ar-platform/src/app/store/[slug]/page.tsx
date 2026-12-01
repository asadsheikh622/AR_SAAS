import Link from "next/link";
import { eq, and, desc, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";

import { db } from "@/db";
import {
  stores,
  products,
  productCategories,
  productAssets,
} from "@/db/schema";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function StorePage({ params }: Props) {
  const { slug } = await params;

  const [store] = await db
    .select()
    .from(stores)
    .where(
      and(
        eq(stores.slug, slug),
        eq(stores.isActive, true)
      )
    )
    .limit(1);

  if (!store) notFound();

  // Published products retrieve karna
  const productList = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      description: products.description,
      price: products.price,
      currency: products.currency,
      widthMm: products.widthMm,
      heightMm: products.heightMm,
      depthMm: products.depthMm,
      categoryName: productCategories.name,
    })
    .from(products)
    .innerJoin(
      productCategories,
      eq(products.categoryId, productCategories.id)
    )
    .where(
      and(
        eq(products.storeId, store.id),
        eq(products.status, "published")
      )
    )
    .orderBy(desc(products.createdAt));

  // Product IDs
  const productIds = productList.map((product) => product.id);

  // Ready product images retrieve karna
  const imageAssets =
    productIds.length > 0
      ? await db
        .select({
          productId: productAssets.productId,
          storageKey: productAssets.storageKey,
          isPrimary: productAssets.isPrimary,
        })
        .from(productAssets)
        .where(
          and(
            inArray(productAssets.productId, productIds),
            eq(productAssets.type, "image"),
            eq(productAssets.status, "ready")
          )
        )
        .orderBy(
          desc(productAssets.isPrimary),
          desc(productAssets.createdAt)
        )
      : [];

  // Har product ki first available image select karna
  const imageMap = new Map<string, string>();

  const r2PublicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

  if (r2PublicUrl) {
    for (const asset of imageAssets) {
      if (!imageMap.has(asset.productId)) {
        imageMap.set(
          asset.productId,
          `${r2PublicUrl}/${asset.storageKey}`
        );
      }
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f7f3] text-[#25251f]">
      <header className="border-b border-gray-200 bg-white px-6 py-6">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gray-500">
            Furniture Collection
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            {store.name}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Discover our furniture collection
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold">Our Products</h2>

          <p className="mt-2 text-sm text-gray-500">
            Explore our latest furniture collection.
          </p>
        </div>

        {productList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
            <h3 className="text-lg font-semibold">
              No published products yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Our furniture collection will appear here soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {productList.map((product) => {
              const imageUrl = imageMap.get(product.id);

              return (
                <Link
                  key={product.id}
                  href={`/store/${slug}/${product.slug}`}
                  className="group block overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#eeece5]">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-sm text-gray-500">
                          Product Image Coming Soon
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                      {product.categoryName}
                    </p>

                    <h3 className="mt-2 text-lg font-bold">
                      {product.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm text-gray-500">
                      {product.description ||
                        "Explore this furniture product."}
                    </p>

                    <div className="mt-4">
                      <p className="text-lg font-bold">
                        {product.price
                          ? `${product.currency} ${Number(
                            product.price
                          ).toLocaleString()}`
                          : "Contact for price"}
                      </p>
                    </div>

                    <div className="mt-4 border-t pt-3 text-xs text-gray-500">
                      {product.widthMm || "—"} ×{" "}
                      {product.heightMm || "—"} ×{" "}
                      {product.depthMm || "—"} mm
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <footer className="border-t bg-white px-6 py-6 text-center text-sm text-gray-500">
        Powered by Furniture AR Platform
      </footer>
    </main>
  );
}

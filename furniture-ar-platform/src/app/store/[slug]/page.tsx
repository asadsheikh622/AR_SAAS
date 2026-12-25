
import Link from "next/link";
import Image from "next/image";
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

  const productIds = productList.map((product) => product.id);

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

  const heroImage = productList.length
    ? imageMap.get(productList[0].id)
    : undefined;

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#292820]">

      {/* Navigation */}
      <header className="border-b border-[#e8e4db] bg-[#fbfaf7]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">

          <Link href={`/store/${slug}`} className="min-w-0">
            <p className="truncate text-xl font-bold tracking-wide">
              {store.name}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-[#938b7c]">
              Furniture & Living
            </p>
          </Link>

          <nav className="flex items-center gap-5 text-xs font-medium sm:gap-8 sm:text-sm">
            <a href="#home" className="transition hover:text-[#a17b45]">
              Home
            </a>
            <a href="#collection" className="transition hover:text-[#a17b45]">
              Collection
            </a>
          </nav>

        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 sm:pt-12">

        <div className="relative grid min-h-[430px] overflow-hidden rounded-3xl bg-[#302f29] md:grid-cols-2">

          {/* Hero Text */}
          <div className="relative z-10 flex flex-col justify-center px-7 py-12 text-white sm:px-12 md:py-16">

            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#c6a779]">
              Timeless Furniture Collection
            </p>

            <h1 className="mt-6 max-w-lg text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Make Your Space Feel Like Home.
            </h1>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#d2cec4] sm:text-base">
              Discover furniture designed to bring comfort,
              elegance and character into your living spaces.
            </p>

            <a
              href="#collection"
              className="mt-9 inline-flex w-fit items-center gap-3 rounded-full bg-[#c5a477] px-7 py-3.5 text-sm font-semibold text-[#292820] transition hover:bg-[#dfc49d]"
            >
              Explore Collection
              <span>→</span>
            </a>

            <p className="mt-10 text-xs tracking-wider text-[#b9b4a8]">
              {productList.length} PRODUCTS IN OUR COLLECTION
            </p>

          </div>

          {/* Hero Visual */}
          <div className="relative min-h-[260px] overflow-hidden bg-[#b9ad99] md:min-h-full">

            {heroImage ? (
              <Image
                src={heroImage}
                alt={`${store.name} furniture collection`}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#c8bba5] via-[#a99a82] to-[#756b59]">
                <div className="absolute h-64 w-64 rounded-full border border-white/30" />
                <div className="absolute h-48 w-48 rounded-full border border-white/30" />
                <div className="relative text-center text-white">
                  <p className="text-xs uppercase tracking-[0.4em]">
                    Welcome To
                  </p>
                  <p className="mt-3 text-3xl font-semibold">
                    {store.name}
                  </p>
                  <p className="mt-3 text-sm text-white/80">
                    Your Furniture Destination
                  </p>
                </div>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

          </div>

        </div>
      </section>

      {/* Collection Section */}
      <section
        id="collection"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20"
      >

        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a17b45]">
              Explore Our Showroom
            </p>

            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Our Collection
            </h2>

            <p className="mt-3 text-sm text-[#777367]">
              Discover furniture made for beautiful living.
            </p>
          </div>

          <p className="text-sm text-[#777367]">
            {productList.length} Products
          </p>

        </div>

        {/* Empty Store */}
        {productList.length === 0 ? (

          <div className="overflow-hidden rounded-3xl border border-[#e6e0d5] bg-[#efebe3] px-6 py-16 text-center sm:py-24">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#ded5c5] text-3xl">
              ✦
            </div>

            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.3em] text-[#a17b45]">
              Coming Soon
            </p>

            <h3 className="mt-4 text-2xl font-semibold sm:text-3xl">
              Something Beautiful Is Coming.
            </h3>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#777367]">
              Our furniture collection is being prepared.
              Visit us again soon to explore our latest designs.
            </p>

          </div>

        ) : (

          /* Product Grid */
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {productList.map((product) => {
              const imageUrl = imageMap.get(product.id);

              return (
                <Link
                  key={product.id}
                  href={`/store/${slug}/${product.slug}`}
                  className="group overflow-hidden rounded-2xl border border-[#e9e5dc] bg-[#fffefa] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >

                  <div className="relative aspect-[4/3] overflow-hidden bg-[#eeeae1]">

                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-[#8b8578]">
                        Image Coming Soon
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-[#fbfaf7]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#75684f]">
                      {product.categoryName}
                    </span>

                  </div>

                  <div className="p-5">

                    <h3 className="text-lg font-semibold transition group-hover:text-[#a17b45]">
                      {product.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-[#827e73]">
                      {product.description ||
                        "Explore this beautiful furniture piece."}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-[#eeeae1] pt-4">

                      <p className="font-semibold">
                        {product.price !== null
                          ? `${product.currency} ${Number(
                            product.price
                          ).toLocaleString()}`
                          : "Contact for price"}
                      </p>

                      <span className="text-sm text-[#a17b45] transition group-hover:translate-x-1">
                        View Details →
                      </span>

                    </div>

                    <p className="mt-4 text-xs tracking-wide text-[#938b7c]">
                      {product.widthMm ?? "—"} ×{" "}
                      {product.heightMm ?? "—"} ×{" "}
                      {product.depthMm ?? "—"} mm
                    </p>

                  </div>

                </Link>
              );
            })}

          </div>

        )}

      </section>

      {/* Footer */}
      <footer className="border-t border-[#e8e4db] bg-[#302f29] px-5 py-10 text-center text-white sm:px-8">

        <p className="text-xl font-semibold tracking-wide">
          {store.name}
        </p>

        <p className="mt-3 text-sm text-[#c9c3b7]">
          Thoughtfully selected furniture for beautiful living.
        </p>

        <div className="mx-auto mt-7 max-w-7xl border-t border-white/10 pt-6">

          <p className="text-xs text-[#aaa498]">
            Powered by Furniture AR Platform
          </p>

        </div>

      </footer>

    </main>
  );
}

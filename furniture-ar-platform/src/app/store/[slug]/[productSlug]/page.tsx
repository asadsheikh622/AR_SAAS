import ProductImageGallery from "@/components/store/product-image-gallery";
import Product3DViewer from "@/components/products/Product3DViewer";
import { eq, and, desc } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";

import { db } from "@/db";
import {
    stores,
    products,
    productCategories,
    productAssets,
} from "@/db/schema";

type Props = {
    params: Promise<{
        slug: string;
        productSlug: string;
    }>;
};

export default async function ProductDetailPage({ params }: Props) {
    const { slug, productSlug } = await params;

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

    const [product] = await db
        .select({
            id: products.id,
            name: products.name,
            slug: products.slug,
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
                eq(products.slug, productSlug),
                eq(products.status, "published")
            )
        )
        .limit(1);

    if (!product) notFound();

    const assets = await db
        .select({
            id: productAssets.id,
            fileName: productAssets.fileName,
            storageKey: productAssets.storageKey,
            isPrimary: productAssets.isPrimary,
        })
        .from(productAssets)
        .where(
            and(
                eq(productAssets.productId, product.id),
                eq(productAssets.type, "image"),
                eq(productAssets.status, "ready")
            )
        )
        .orderBy(
            desc(productAssets.isPrimary),
            desc(productAssets.createdAt)
        );


    const [modelAsset] = await db
        .select({
            id: productAssets.id,
            fileName: productAssets.fileName,
            storageKey: productAssets.storageKey,
        })
        .from(productAssets)
        .where(
            and(
                eq(productAssets.productId, product.id),
                eq(productAssets.type, "model_3d"),
                eq(productAssets.status, "ready")
            )
        )
        .orderBy(desc(productAssets.createdAt))
        .limit(1);


    const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

    const modelUrl =
        publicUrl && modelAsset
            ? `${publicUrl}/${modelAsset.storageKey}`
            : null;

    const images = publicUrl
        ? assets.map((asset) => ({
            id: asset.id,
            fileName: asset.fileName,
            imageUrl: `${publicUrl}/${asset.storageKey}`,
            isPrimary: asset.isPrimary,
        }))
        : [];

    return (
        <main className="min-h-screen bg-[#f8f7f3] text-[#25251f]">
            <header className="border-b bg-white px-6 py-6">
                <div className="mx-auto max-w-7xl">
                    <Link
                        href={`/store/${slug}`}
                        className="text-sm text-gray-500 hover:text-black"
                    >
                        ← Back to {store.name}
                    </Link>

                    <h1 className="mt-3 text-2xl font-bold">
                        {store.name}
                    </h1>
                </div>
            </header>

            <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-2">
                <div>
                    <ProductImageGallery
                        images={images}
                        productName={product.name}
                    />
                </div>

                <div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                        {product.categoryName}
                    </p>

                    <h2 className="mt-3 text-3xl font-bold">
                        {product.name}
                    </h2>

                    <p className="mt-5 text-2xl font-bold">
                        {product.price !== null
                            ? `${product.currency} ${Number(
                                product.price
                            ).toLocaleString()}`
                            : "Contact for price"}
                    </p>

                    <div className="mt-8 border-t border-gray-200 pt-6">
                        <h3 className="font-semibold">Product Description</h3>

                        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                            {product.description ||
                                "Explore this furniture product."}
                        </p>
                    </div>

                    <div className="mt-8 border-t border-gray-200 pt-6">
                        <h3 className="font-semibold">Product Dimensions</h3>

                        <div className="mt-4 grid grid-cols-3 gap-3">
                            <div className="rounded-xl bg-white p-4">
                                <p className="text-xs text-gray-500">Width</p>
                                <p className="mt-1 font-semibold">
                                    {product.widthMm ?? "—"} mm
                                </p>
                            </div>

                            <div className="rounded-xl bg-white p-4">
                                <p className="text-xs text-gray-500">Height</p>
                                <p className="mt-1 font-semibold">
                                    {product.heightMm ?? "—"} mm
                                </p>
                            </div>

                            <div className="rounded-xl bg-white p-4">
                                <p className="text-xs text-gray-500">Depth</p>
                                <p className="mt-1 font-semibold">
                                    {product.depthMm ?? "—"} mm
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8">
                        <h3 className="mb-4 text-lg font-semibold">
                            Experience This Product in 3D
                        </h3>

                        {modelUrl ? (
                            <Product3DViewer
                                modelUrl={modelUrl}
                                productName={product.name}
                            />
                        ) : (
                            <div className="rounded-2xl border border-dashed bg-white p-8 text-center">
                                <p className="text-sm text-gray-500">
                                    No 3D model available for this product.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <footer className="border-t bg-white px-6 py-6 text-center text-sm text-gray-500">
                Powered by Furniture AR Platform
            </footer>
        </main>
    );
}

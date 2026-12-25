"use client";
import { useEffect, useState, type FormEvent } from "react";
import ProductImageUpload from "@/components/products/product-image-upload";
import Product3DUpload from "@/components/products/product-3d-upload";


type Category = {
  id: string;
  name: string;
  slug: string;
};

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: string | null;
  currency: string;
  widthMm: string | null;
  heightMm: string | null;
  depthMm: string | null;
  status: string;
  categoryId: string;
  categoryName: string;
};

const emptyForm = {
  name: "",
  categoryId: "",
  description: "",
  price: "",
  widthMm: "",
  heightMm: "",
  depthMm: "",
  status: "draft",
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadData() {

    try {
      const categoriesResponse = await fetch("/api/product-categories");
      const categoriesData = await categoriesResponse.json();

      if (!categoriesResponse.ok) {
        throw new Error(
          categoriesData.error || "Unable to load categories"
        );
      }

      setCategories(categoriesData.categories);

      const productsResponse = await fetch("/api/products");
      const productsData = await productsResponse.json();

      if (!productsResponse.ok) {
        throw new Error(
          productsData.error || "Unable to load products"
        );
      }

      setProducts(productsData.products);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to load data"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
  let cancelled = false;

  async function fetchData() {
    try {
      const categoriesResponse = await fetch("/api/product-categories");
      const categoriesData = await categoriesResponse.json();

      if (!categoriesResponse.ok) {
        throw new Error(
          categoriesData.error || "Unable to load categories"
        );
      }

      const productsResponse = await fetch("/api/products");
      const productsData = await productsResponse.json();

      if (!productsResponse.ok) {
        throw new Error(
          productsData.error || "Unable to load products"
        );
      }

      if (!cancelled) {
        setCategories(categoriesData.categories);
        setProducts(productsData.products);
      }
    } catch (error) {
      if (!cancelled) {
        setMessage(
          error instanceof Error ? error.message : "Unable to load data"
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  fetchData();

  return () => {
    cancelled = true;
  };
}, []);

  function updateField(
    field: keyof typeof emptyForm,
    value: string
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      categoryId: product.categoryId,
      description: product.description ?? "",
      price: product.price ?? "",
      widthMm: product.widthMm ?? "",
      heightMm: product.heightMm ?? "",
      depthMm: product.depthMm ?? "",
      status: product.status,
    });
    setShowForm(true);
    setMessage("");
  }

  function startAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        editingId ? `/api/products/${editingId}` : "/api/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Something went wrong");

      setMessage(data.message);
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save product");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(id: string) {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setMessage(data.message);
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to delete product");
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f8f6] p-4 text-gray-900 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">Alharam Furniture</p>
            <h1 className="text-3xl font-bold">Products</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your furniture catalog
            </p>
          </div>

          <button
            onClick={startAdd}
            className="rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-700"
          >
            + Add Product
          </button>
        </div>

        {message && (
          <div className="mb-5 rounded-lg border border-gray-200 bg-white p-3 text-sm">
            {message}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <h2 className="mb-5 text-xl font-semibold">
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Product Name *
                <input
                  required
                  maxLength={180}
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Royal Sofa"
                  className="mt-2 w-full rounded-lg border p-3 font-normal"
                />
              </label>

              <label className="text-sm font-medium">
                Category *
                <select
                  required
                  value={form.categoryId}
                  onChange={(e) => updateField("categoryId", e.target.value)}
                  className="mt-2 w-full rounded-lg border bg-white p-3 font-normal"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-medium sm:col-span-2">
                Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe your furniture..."
                  className="mt-2 w-full rounded-lg border p-3 font-normal"
                />
              </label>

              <label className="text-sm font-medium">
                Price (PKR)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  placeholder="25000"
                  className="mt-2 w-full rounded-lg border p-3 font-normal"
                />
              </label>

              <label className="text-sm font-medium">
                Status
                <select
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className="mt-2 w-full rounded-lg border bg-white p-3 font-normal"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>

              {(
                [
                  ["widthMm", "Width (mm)"],
                  ["heightMm", "Height (mm)"],
                  ["depthMm", "Depth (mm)"],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="text-sm font-medium">
                  {label}
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form[field]}
                    onChange={(e) => updateField(field, e.target.value)}
                    placeholder="e.g. 1800"
                    className="mt-2 w-full rounded-lg border p-3 font-normal"
                  />
                </label>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                disabled={saving}
                className="rounded-lg bg-gray-900 px-5 py-3 text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : editingId ? "Update Product" : "Save Product"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border px-5 py-3"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">All Products</h2>
          <span className="text-sm text-gray-500">
            {products.length} products
          </span>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-500">Loading products...</p>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-white p-12 text-center">
            <h3 className="font-semibold">No products yet</h3>
            <p className="mt-2 text-sm text-gray-500">
              Add your first furniture product to get started.
            </p>
            <button
              onClick={startAdd}
              className="mt-5 rounded-lg bg-gray-900 px-5 py-3 text-white"
            >
              Add First Product
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-t">
                    <td className="p-4 font-medium">
                      <div className="space-y-3">
                        <p>{product.name}</p>

                        <ProductImageUpload productId={product.id} />
                        <Product3DUpload productId={product.id} />
                      </div>
                    </td>
                    <td className="p-4">{product.categoryName}</td>
                    <td className="p-4">
                      {product.price !== null
                        ? `PKR ${Number(product.price).toLocaleString()}`
                        : "Not set"}
                    </td>
                    <td className="p-4">
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs">
                        {product.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => startEdit(product)}
                          className="font-medium text-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteProduct(product.id)}
                          className="font-medium text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

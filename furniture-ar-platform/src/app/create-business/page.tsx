
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateBusinessPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/organizations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Business creation failed");
        return;
      }

      setMessage("Business created successfully!");

      router.push("/dashboard");
      router.refresh();
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg space-y-6 rounded-2xl bg-white p-8 shadow-lg"
      >
        <div>
          <h1 className="text-3xl font-bold text-stone-900">
            Register Your Business
          </h1>

          <p className="mt-2 text-stone-500">
            Set up your furniture business workspace.
          </p>
        </div>

        <div className="space-y-2">
          <label className="font-medium text-stone-700">
            Business Name
          </label>

          <input
            type="text"
            required
            minLength={2}
            maxLength={150}
            placeholder="e.g. Al-Haram Furniture"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-stone-300 text-black p-3 outline-none focus:border-stone-900"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-stone-900 p-3 font-semibold text-white hover:bg-stone-700 disabled:opacity-50"
        >
          {loading ? "Creating Business..." : "Create Business"}
        </button>

        {message && (
          <p className="text-center text-sm text-stone-700">
            {message}
          </p>
        )}
      </form>
    </main>
  );
}

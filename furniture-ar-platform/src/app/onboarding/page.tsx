"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [businessName, setBusinessName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreateBusiness(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/organizations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: businessName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to create business");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (isPending) {
    return <main className="p-10">Loading...</main>;
  }

  if (!session) {
    router.replace("/login");
    return <main className="p-10">Redirecting...</main>;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf9f6] p-6">
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-8 shadow-sm sm:p-10">

        <p className="text-sm font-bold uppercase tracking-widest text-[#a47b43]">
          Business Setup
        </p>

        <h1 className="mt-4 text-3xl font-bold text-stone-900">
          Create Your Business
        </h1>

        <p className="mt-3 leading-7 text-stone-500">
          Welcome, {session.user.name}! Let&apos;s set up your furniture
          business and create your digital showroom.
        </p>

        <form onSubmit={handleCreateBusiness} className="mt-8 space-y-5">

          <div>
            <label
              htmlFor="businessName"
              className="mb-2 block text-sm font-semibold text-stone-700"
            >
              Business Name
            </label>

            <input
              id="businessName"
              type="text"
              required
              minLength={2}
              maxLength={150}
              placeholder="e.g. Alharam Furniture"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full rounded-lg border border-stone-300 p-4 text-stone-900 outline-none transition focus:border-[#a47b43] focus:ring-2 focus:ring-[#a47b43]/20"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || businessName.trim().length < 2}
            className="w-full rounded-lg bg-[#25251f] p-4 font-semibold text-white transition hover:bg-[#a47b43] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating Business..." : "Create Business →"}
          </button>

        </form>

        <p className="mt-6 text-center text-xs text-stone-400">
          Your business workspace and online showroom will be created automatically.
        </p>

      </div>
    </main>
  );
}

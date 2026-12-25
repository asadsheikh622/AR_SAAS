
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setMessage(error.message || "Invalid email or password");
        return;
      }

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
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-5 rounded-2xl bg-white p-8 shadow-lg"
      >
        <div>
          <h1 className="text-3xl font-bold text-stone-900">
            Welcome Back
          </h1>

          <p className="mt-2 text-stone-500">
            Login to your Furniture AR account.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-stone-700">
            Email Address
          </label>

          <input
            type="email"
            required
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-stone-300 p-3 outline-none focus:border-stone-900"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-stone-700">
            Password
          </label>

          <input
            type="password"
            required
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-stone-300 p-3 outline-none focus:border-stone-900"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-stone-900 p-3 font-semibold text-white hover:bg-stone-700 disabled:opacity-50"
        >
          {loading ? "Signing In..." : "Login"}
        </button>

        {message && (
          <p className="text-center text-sm text-red-600">
            {message}
          </p>
        )}

        <p className="text-center text-sm text-stone-500">
          Don&apos;t have an account?{" "}
          <a
            href="/signup"
            className="font-semibold text-stone-900 underline"
          >
            Sign Up
          </a>
        </p>
      </form>
    </main>
  );
}

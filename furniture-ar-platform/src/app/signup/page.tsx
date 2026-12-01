"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message || "Signup failed");
      return;
    }

    setMessage("Account created successfully!");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-stone-100 p-6">
      <form
        onSubmit={handleSignup}
        className="w-full max-w-md space-y-5 rounded-2xl bg-white p-8 shadow"
      >
        <h1 className="text-3xl font-bold text-stone-900">
          Create Account
        </h1>

        <p className="text-stone-500">
          Create your Furniture AR business account.
        </p>

        <input
          required
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border p-3 text-stone-900 "/>

        <input
          required
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border p-3 text-stone-900 "
        />

        <input
          required
          type="password"
          minLength={8}
          placeholder="Password (minimum 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border p-3 text-stone-900 "
        />

        <button
          disabled={loading}
          className="w-full rounded-lg bg-stone-900 p-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Creating Account..." : "Sign Up"}
        </button>

        {message && (
          <p className="text-sm text-center text-stone-700">
            {message}
          </p>
        )}
      </form>
    </main>
  );
}

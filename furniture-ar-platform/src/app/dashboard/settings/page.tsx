
"use client";

import { useEffect, useState } from "react";

interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
}

export default function SettingsPage() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [name, setName] = useState("");
  const [generatedKey, setGeneratedKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");

  async function fetchKeys() {
    try {
      const response = await fetch("/api/integrations/api-keys");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load API keys");
      }

      setKeys(data.apiKeys || []);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadKeys() {
      try {
        const response = await fetch("/api/integrations/api-keys");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load API keys");
        }

        if (!cancelled) {
          setKeys(data.apiKeys || []);
        }
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error instanceof Error ? error.message : "Something went wrong"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadKeys();

    return () => {
      cancelled = true;
    };
  }, []);

  async function createApiKey(e: React.FormEvent) {
    e.preventDefault();

    if (name.trim().length < 2) {
      setMessage("API key name must be at least 2 characters");
      return;
    }

    setCreating(true);
    setMessage("");
    setGeneratedKey("");

    try {
      const response = await fetch("/api/integrations/api-keys", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create API key");
      }

      setGeneratedKey(data.apiKey);
      setName("");
      setMessage("API key created successfully");

      await fetchKeys();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setCreating(false);
    }
  }

  async function revokeApiKey(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to revoke this API key?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/integrations/api-keys/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to revoke API key");
      }

      setMessage("API key revoked successfully");
      await fetchKeys();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    }
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(generatedKey);
      setMessage("API key copied successfully");
    } catch {
      setMessage("Unable to copy API key. Please copy it manually.");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 text-gray-900">
      <div className="mx-auto max-w-5xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">API Integrations</h1>
          <p className="mt-2 text-gray-500">
            Manage API keys for connecting external websites and applications.
          </p>
        </div>

        {message && (
          <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm">
            {message}
          </div>
        )}

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-semibold">Create API Key</h2>
          <p className="mt-1 text-sm text-gray-500">
            Generate a secure API key for your integration.
          </p>

          <form
            onSubmit={createApiKey}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Furniture Website"
              maxLength={100}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
            />

            <button
              type="submit"
              disabled={creating}
              className="rounded-lg bg-gray-900 px-6 py-3 font-medium text-white hover:bg-gray-700 disabled:opacity-50"
            >
              {creating ? "Creating..." : "Generate API Key"}
            </button>
          </form>

          {generatedKey && (
            <div className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4">
              <p className="font-semibold text-amber-900">
                Save your API key now!
              </p>
              <p className="mt-1 text-sm text-amber-800">
                This key will only be shown once.
              </p>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  readOnly
                  value={generatedKey}
                  className="min-w-0 flex-1 rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={copyKey}
                  className="rounded-lg bg-amber-700 px-4 py-2 text-white"
                >
                  Copy Key
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-semibold">Your API Keys</h2>

          {loading ? (
            <p className="mt-5 text-gray-500">Loading API keys...</p>
          ) : keys.length === 0 ? (
            <p className="mt-5 text-gray-500">
              No API keys created yet.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Key Prefix</th>
                    <th className="py-3 pr-4">Created</th>
                    <th className="py-3 pr-4">Last Used</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {keys.map((key) => (
                    <tr key={key.id} className="border-b last:border-0">
                      <td className="py-4 pr-4 font-medium">{key.name}</td>
                      <td className="py-4 pr-4 font-mono text-xs">
                        {key.keyPrefix}
                      </td>
                      <td className="py-4 pr-4">
                        {new Date(key.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 pr-4">
                        {key.lastUsedAt
                          ? new Date(key.lastUsedAt).toLocaleDateString()
                          : "Never"}
                      </td>
                      <td className="py-4 pr-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            key.revokedAt
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {key.revokedAt ? "Revoked" : "Active"}
                        </span>
                      </td>
                      <td className="py-4">
                        {!key.revokedAt && (
                          <button
                            type="button"
                            onClick={() => revokeApiKey(key.id)}
                            className="font-medium text-red-600 hover:text-red-800"
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

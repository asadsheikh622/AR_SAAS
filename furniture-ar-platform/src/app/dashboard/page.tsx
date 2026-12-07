
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

type Organization = {
    id: string;
    name: string;
    slug: string;
    role: string;
};

type EmbedConfig = {
    isEnabled: boolean;
    theme: "light" | "dark";
    showArButton: boolean;
};

type AllowedDomain = {
    id: string;
    domain: string;
    isActive: boolean;
    createdAt?: string;
};

const defaultConfig: EmbedConfig = {
    isEnabled: false,
    theme: "light",
    showArButton: true,
};

export default function DashboardPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const [organization, setOrganization] =
        useState<Organization | null>(null);

    const [loadingBusiness, setLoadingBusiness] = useState(true);
    const [error, setError] = useState("");

    const [config, setConfig] = useState<EmbedConfig>(defaultConfig);
    const [domains, setDomains] = useState<AllowedDomain[]>([]);
    const [domainInput, setDomainInput] = useState("");

    const [loadingSettings, setLoadingSettings] = useState(true);
    const [savingSettings, setSavingSettings] = useState(false);
    const [addingDomain, setAddingDomain] = useState(false);
    const [message, setMessage] = useState("");
    const [settingsError, setSettingsError] = useState("");

    useEffect(() => {
        if (isPending) return;

        if (!session) {
            router.replace("/login");
            return;
        }

        let cancelled = false;

        async function loadBusiness() {
            try {
                const response = await fetch("/api/organizations");
                const data = await response.json();

                if (cancelled) return;

                if (response.status === 404) {
                    router.replace("/onboarding");
                    return;
                }

                if (!response.ok) {
                    setError(data.error || "Unable to load business");
                    return;
                }

                setOrganization(data.organization);

                const [configResponse, domainsResponse] = await Promise.all([
                    fetch("/api/integrations/embed"),
                    fetch("/api/integrations/embed/domains"),
                ]);

                const configData = await configResponse.json();
                const domainsData = await domainsResponse.json();

                if (cancelled) return;

                if (!configResponse.ok) {
                    throw new Error(
                        configData.error || "Unable to load embed settings"
                    );
                }

                if (!domainsResponse.ok) {
                    throw new Error(
                        domainsData.error || "Unable to load allowed domains"
                    );
                }

                setConfig(configData.config || defaultConfig);
                setDomains(domainsData.domains || []);
            } catch (err) {
                if (!cancelled) {
                    setSettingsError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load integration settings"
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoadingBusiness(false);
                    setLoadingSettings(false);
                }
            }
        }

        loadBusiness();

        return () => {
            cancelled = true;
        };
    }, [isPending, session, router]);

    async function handleLogout() {
        await authClient.signOut();
        router.push("/login");
        router.refresh();
    }

    async function updateSettings(updated: Partial<EmbedConfig>) {
        setSavingSettings(true);
        setMessage("");
        setSettingsError("");

        try {
            const response = await fetch("/api/integrations/embed", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(updated),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to update settings");
            }

            setConfig(data.config);
            setMessage(data.message || "Settings updated successfully");
        } catch (err) {
            setSettingsError(
                err instanceof Error ? err.message : "Settings update failed"
            );
        } finally {
            setSavingSettings(false);
        }
    }

    async function addDomain(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!domainInput.trim()) return;

        setAddingDomain(true);
        setMessage("");
        setSettingsError("");

        try {
            const response = await fetch("/api/integrations/embed/domains", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    domain: domainInput.trim(),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to add domain");
            }

            setDomains((current) => [
                data.domain,
                ...current.filter((item) => item.id !== data.domain.id),
            ]);

            setDomainInput("");
            setMessage(data.message || "Website domain added successfully");
        } catch (err) {
            setSettingsError(
                err instanceof Error ? err.message : "Unable to add domain"
            );
        } finally {
            setAddingDomain(false);
        }
    }

    async function toggleDomain(domain: AllowedDomain) {
        setMessage("");
        setSettingsError("");

        try {
            const response = await fetch(
                `/api/integrations/embed/domains/${domain.id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        isActive: !domain.isActive,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to update domain");
            }

            setDomains((current) =>
                current.map((item) =>
                    item.id === domain.id ? data.domain : item
                )
            );

            setMessage(data.message || "Domain status updated");
        } catch (err) {
            setSettingsError(
                err instanceof Error ? err.message : "Unable to update domain"
            );
        }
    }

    if (isPending) {
        return <main className="p-10">Loading...</main>;
    }

    if (!session) {
        return <main className="p-10">Redirecting to login...</main>;
    }

    if (loadingBusiness) {
        return <main className="p-10">Loading business...</main>;
    }

    return (
        <main className="min-h-screen bg-stone-100 p-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-stone-900">
                        Furniture AR Dashboard
                    </h1>
                    <p className="mt-2 text-stone-600">
                        Welcome, {session.user.name}
                    </p>
                </div>

                <button
                    onClick={handleLogout}
                    className="rounded-lg bg-red-600 px-5 py-3 text-white"
                >
                    Logout
                </button>
            </header>

            <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-stone-800">
                        My Business
                    </h2>
                    <a
                        href="/dashboard/products"
                        className="mt-4 inline-block rounded-lg bg-gray-900 px-5 py-3 text-white"
                    >
                        Manage Products →
                    </a>

                    {organization ? (
                        <>
                            <p className="mt-4 text-xl font-bold text-stone-900">
                                {organization.name}
                            </p>
                            <p className="mt-2 text-sm text-stone-500">
                                Role: {organization.role}
                            </p>
                            <p className="mt-1 break-all text-xs text-stone-400">
                                Slug: {organization.slug}
                            </p>
                        </>
                    ) : (
                        <p className="mt-4 text-sm text-red-600">
                            {error || "No business found"}
                        </p>
                    )}
                </div>

                <div className="rounded-xl bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-stone-800">
                        Total Products
                    </h2>
                    <p className="mt-4 text-sm text-stone-500">
                        Manage your furniture products
                    </p>
                    <a
                        href="/dashboard/products"
                        className="mt-3 inline-block text-sm font-semibold text-blue-700"
                    >
                        View Products →
                    </a>
                </div>

                <div className="rounded-xl bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-stone-800">
                        3D Models
                    </h2>
                    <p className="mt-4 text-sm text-stone-500">
                        Manage 3D models from your products
                    </p>
                    <a
                        href="/dashboard/products"
                        className="mt-3 inline-block text-sm font-semibold text-blue-700"
                    >
                        Manage Models →
                    </a>
                </div>
            </section>

            <section className="mt-10 rounded-xl bg-white p-6 shadow-sm">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-stone-900">
                        Embed Integration Settings
                    </h2>
                    <p className="mt-2 text-sm text-stone-500">
                        Connect your furniture AR viewer with your existing website.
                    </p>
                </div>

                {loadingSettings ? (
                    <p className="text-stone-500">
                        Loading integration settings...
                    </p>
                ) : (
                    <>
                        {message && (
                            <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                                {message}
                            </p>
                        )}

                        {settingsError && (
                            <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                {settingsError}
                            </p>
                        )}

                        <div className="space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-stone-200 p-4">
                                <div>
                                    <h3 className="font-semibold text-stone-800">
                                        Enable Embed Integration
                                    </h3>
                                    <p className="mt-1 text-sm text-stone-500">
                                        Allow your products to load on approved websites.
                                    </p>
                                </div>

                                <button
                                    disabled={savingSettings}
                                    onClick={() =>
                                        updateSettings({
                                            isEnabled: !config.isEnabled,
                                        })
                                    }
                                    className={`rounded-lg px-5 py-2 font-semibold text-white disabled:opacity-50 ${
                                        config.isEnabled
                                            ? "bg-green-600"
                                            : "bg-stone-500"
                                    }`}
                                >
                                    {config.isEnabled ? "Enabled" : "Disabled"}
                                </button>
                            </div>

                            <div className="rounded-lg border border-stone-200 p-4">
                                <h3 className="font-semibold text-stone-800">
                                    Viewer Theme
                                </h3>
                                <p className="mt-1 text-sm text-stone-500">
                                    Choose the appearance of the embedded viewer.
                                </p>

                                <div className="mt-3 flex gap-3">
                                    {(["light", "dark"] as const).map((theme) => (
                                        <button
                                            key={theme}
                                            disabled={savingSettings}
                                            onClick={() => updateSettings({ theme })}
                                            className={`rounded-lg border px-5 py-2 capitalize disabled:opacity-50 ${
                                                config.theme === theme
                                                    ? "border-stone-900 bg-stone-900 text-white"
                                                    : "border-stone-300 text-stone-700"
                                            }`}
                                        >
                                            {theme}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-stone-200 p-4">
                                <div>
                                    <h3 className="font-semibold text-stone-800">
                                        Show AR Button
                                    </h3>
                                    <p className="mt-1 text-sm text-stone-500">
                                        Display the View in Your Room button.
                                    </p>
                                </div>

                                <button
                                    disabled={savingSettings}
                                    onClick={() =>
                                        updateSettings({
                                            showArButton: !config.showArButton,
                                        })
                                    }
                                    className={`rounded-lg px-5 py-2 font-semibold text-white disabled:opacity-50 ${
                                        config.showArButton
                                            ? "bg-green-600"
                                            : "bg-stone-500"
                                    }`}
                                >
                                    {config.showArButton ? "Shown" : "Hidden"}
                                </button>
                            </div>
                        </div>

                        <div className="mt-10 border-t border-stone-200 pt-7">
                            <h3 className="text-xl font-bold text-stone-900">
                                Allowed Websites
                            </h3>
                            <p className="mt-2 text-sm text-stone-500">
                                Add the domains where your AR viewer is allowed to appear.
                            </p>

                            <form
                                onSubmit={addDomain}
                                className="mt-5 flex flex-col gap-3 sm:flex-row"
                            >
                                <input
                                    type="text"
                                    value={domainInput}
                                    onChange={(e) =>
                                        setDomainInput(e.target.value)
                                    }
                                    placeholder="example.com or localhost"
                                    className="min-w-0 flex-1 rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-stone-800"
                                />

                                <button
                                    type="submit"
                                    disabled={addingDomain || !domainInput.trim()}
                                    className="rounded-lg bg-stone-900 px-6 py-3 font-semibold text-white disabled:opacity-50"
                                >
                                    {addingDomain ? "Adding..." : "Add Website"}
                                </button>
                            </form>

                            <div className="mt-6 space-y-3">
                                {domains.length === 0 ? (
                                    <p className="rounded-lg bg-stone-50 p-4 text-sm text-stone-500">
                                        No websites added yet.
                                    </p>
                                ) : (
                                    domains.map((domain) => (
                                        <div
                                            key={domain.id}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stone-200 p-4"
                                        >
                                            <div>
                                                <p className="font-semibold text-stone-800">
                                                    {domain.domain}
                                                </p>
                                                <p
                                                    className={`mt-1 text-xs font-semibold ${
                                                        domain.isActive
                                                            ? "text-green-600"
                                                            : "text-red-600"
                                                    }`}
                                                >
                                                    {domain.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </p>
                                            </div>

                                            <button
                                                onClick={() =>
                                                    toggleDomain(domain)
                                                }
                                                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                                                    domain.isActive
                                                        ? "bg-red-600"
                                                        : "bg-green-600"
                                                }`}
                                            >
                                                {domain.isActive
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </>
                )}
            </section>
        </main>
    );
}

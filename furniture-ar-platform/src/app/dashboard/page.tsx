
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

export default function DashboardPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const [organization, setOrganization] =
        useState<Organization | null>(null);

    const [loadingBusiness, setLoadingBusiness] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isPending || !session) return;

        async function loadBusiness() {
            try {
                const response = await fetch("/api/organizations");
                const data = await response.json();

                if (!response.ok) {
                    setError(data.error || "Unable to load business");
                    return;
                }

                setOrganization(data.organization);
            } catch {
                setError("Unable to connect to server");
            } finally {
                setLoadingBusiness(false);
            }
        }

        loadBusiness();
    }, [isPending, session]);

    async function handleLogout() {
        await authClient.signOut();
        router.push("/login");
        router.refresh();
    }

    if (isPending) {
        return <main className="p-10">Loading...</main>;
    }

    if (!session) {
        router.push("/login");
        return <main className="p-10">Redirecting to login...</main>;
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
                        className="inline-block rounded-lg bg-gray-900 px-5 py-3 text-white"
                    >
                        Manage Products →
                    </a>
                    {loadingBusiness ? (
                        <p className="mt-4 text-stone-500">Loading business...</p>
                    ) : organization ? (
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
                        Product management coming next
                    </p>
                </div>

                <div className="rounded-xl bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-stone-800">
                        3D Models
                    </h2>
                    <p className="mt-4 text-sm text-stone-500">
                        3D model management coming next
                    </p>
                </div>
            </section>
        </main>
    );
}

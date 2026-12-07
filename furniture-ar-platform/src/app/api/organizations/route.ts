import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { organizations, memberships, stores } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
    try {
        // Check logged-in user
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { error: "Please login first" },
                { status: 401 }
            );
        }

        const existingMembership = await db
            .select({
                organizationId: memberships.organizationId,
            })
            .from(memberships)
            .where(eq(memberships.userId, session.user.id))
            .limit(1);

        if (existingMembership.length > 0) {
            return NextResponse.json(
                { error: "You already have a business." },
                { status: 409 }
            );
        }
        // Get business name
        const body = await request.json();
        const name =
            typeof body.name === "string" ? body.name.trim() : "";

        if (!name || name.length < 2 || name.length > 150) {
            return NextResponse.json(
                { error: "Business name must be 2 to 150 characters" },
                { status: 400 }
            );
        }

        // Generate unique business slug
        const baseSlug =
            name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "")
                .slice(0, 150) || "business";

        const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;

        // Create organization and owner membership together
        const organization = await db.transaction(async (tx) => {
            const [newOrganization] = await tx
                .insert(organizations)
                .values({
                    name,
                    slug,
                    createdBy: session.user.id,
                })
                .returning();

            await tx.insert(memberships).values({
                organizationId: newOrganization.id,
                userId: session.user.id,
                role: "owner",
            });

            await tx.insert(stores).values({
                organizationId: newOrganization.id,
                name,
                slug,
                description: "Official hosted furniture showroom",
            });

            return newOrganization;
        });

        return NextResponse.json(
            {
                message: "Business created successfully",
                organization,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Organization creation error:", error);

        return NextResponse.json(
            { error: "Unable to create business" },
            { status: 500 }
        );
    }
}


export async function GET() {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { error: "Please login first" },
                { status: 401 }
            );
        }

        const result = await db
            .select({
                id: organizations.id,
                name: organizations.name,
                slug: organizations.slug,
                role: memberships.role,
            })
            .from(memberships)
            .innerJoin(
                organizations,
                eq(memberships.organizationId, organizations.id)
            )
            .where(eq(memberships.userId, session.user.id))
            .limit(1);

        if (result.length === 0) {
            return NextResponse.json(
                { error: "No business found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            organization: result[0],
        });
    } catch (error) {
        console.error("Dashboard API error:", error);

        return NextResponse.json(
            { error: "Unable to load business information" },
            { status: 500 }
        );
    }
}

import {
    pgTable,
    pgEnum,
    uuid,
    varchar,
    text,
    boolean,
    timestamp,
    uniqueIndex,
    index,
    numeric,
    jsonb,
    bigint,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";


// Membership roles
export const membershipRoleEnum = pgEnum("membership_role", [
    "owner",
    "manager",
    "editor",
]);

// Product statuses
export const productStatusEnum = pgEnum("product_status", [
    "draft",
    "published",
    "archived",
]);

// Asset types
export const assetTypeEnum = pgEnum("asset_type", [
  "image",
  "model_3d",
  "thumbnail",
]);

// Asset statuses
export const assetStatusEnum = pgEnum("asset_status", [
  "pending",
  "processing",
  "ready",
  "failed",
]);



export const modelingRequestStatusEnum = pgEnum(
  "modeling_request_status",
  [
    "draft",
    "submitted",
    "under_review",
    "needs_information",
    "accepted",
    "in_production",
    "customer_review",
    "changes_requested",
    "approved",
    "published",
    "rejected",
    "cancelled",
  ]
);


// 1. Users
export const users = pgTable(
    "users",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        name: varchar("name", { length: 150 }).notNull(),
        email: varchar("email", { length: 255 }).notNull().unique(),
        emailVerified: boolean("email_verified").default(false).notNull(),
        image: text("image"),
        createdAt: timestamp("created_at", {
            withTimezone: true,
        }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", {
            withTimezone: true,
        }).defaultNow().notNull(),
    }
);

// 2. Organizations
export const organizations = pgTable(
    "organizations",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        name: varchar("name", { length: 150 }).notNull(),
        slug: varchar("slug", { length: 180 }).notNull().unique(),
        createdBy: uuid("created_by")
            .notNull()
            .references(() => users.id),
        createdAt: timestamp("created_at", {
            withTimezone: true,
        }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", {
            withTimezone: true,
        }).defaultNow().notNull(),
    }
);

// 3. Memberships
export const memberships = pgTable(
    "memberships",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        organizationId: uuid("organization_id")
            .notNull()
            .references(() => organizations.id, { onDelete: "cascade" }),
        userId: uuid("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        role: membershipRoleEnum("role").notNull(),
        createdAt: timestamp("created_at", {
            withTimezone: true,
        }).defaultNow().notNull(),
    },
    (table) => [
        uniqueIndex("memberships_org_user_unique").on(
            table.organizationId,
            table.userId
        ),
        index("memberships_user_idx").on(table.userId),
    ]
);

// 4. Stores
export const stores = pgTable(
    "stores",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        organizationId: uuid("organization_id")
            .notNull()
            .references(() => organizations.id, { onDelete: "cascade" }),
        name: varchar("name", { length: 150 }).notNull(),
        slug: varchar("slug", { length: 180 }).notNull(),
        description: text("description"),
        isActive: boolean("is_active").default(true).notNull(),
        createdAt: timestamp("created_at", {
            withTimezone: true,
        }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", {
            withTimezone: true,
        }).defaultNow().notNull(),
    },
    (table) => [
        uniqueIndex("stores_org_slug_unique").on(
            table.organizationId,
            table.slug
        ),
        index("stores_organization_idx").on(table.organizationId),
    ]
);

// 5. Product Categories
export const productCategories = pgTable(
    "product_categories",
    {
        id: uuid("id").defaultRandom().primaryKey(),

        name: varchar("name", { length: 120 }).notNull(),

        slug: varchar("slug", { length: 150 }).notNull().unique(),

        description: text("description"),

        isActive: boolean("is_active").default(true).notNull(),

        createdAt: timestamp("created_at", {
            withTimezone: true,
        }).defaultNow().notNull(),
    }
);

// 6. Products
export const products = pgTable(
    "products",
    {
        id: uuid("id").defaultRandom().primaryKey(),

        organizationId: uuid("organization_id")
            .notNull()
            .references(() => organizations.id, { onDelete: "cascade" }),

        storeId: uuid("store_id")
            .notNull()
            .references(() => stores.id, { onDelete: "cascade" }),

        categoryId: uuid("category_id")
            .notNull()
            .references(() => productCategories.id),

        name: varchar("name", { length: 180 }).notNull(),

        slug: varchar("slug", { length: 200 }).notNull(),

        description: text("description"),

        widthMm: numeric("width_mm", { precision: 10, scale: 2 }),

        heightMm: numeric("height_mm", { precision: 10, scale: 2 }),

        depthMm: numeric("depth_mm", { precision: 10, scale: 2 }),

        price: numeric("price", { precision: 12, scale: 2 }),

        currency: varchar("currency", { length: 3 })
            .default("PKR")
            .notNull(),

        status: productStatusEnum("status")
            .default("draft")
            .notNull(),

        createdAt: timestamp("created_at", {
            withTimezone: true,
        }).defaultNow().notNull(),

        updatedAt: timestamp("updated_at", {
            withTimezone: true,
        }).defaultNow().notNull(),
    },
    (table) => [
        uniqueIndex("products_store_slug_unique").on(
            table.storeId,
            table.slug
        ),

        index("products_organization_idx").on(table.organizationId),

        index("products_category_idx").on(table.categoryId),

        index("products_store_idx").on(table.storeId),
    ]
);


export const productAssets = pgTable(
  "product_assets",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),

    type: assetTypeEnum("type").notNull(),

    status: assetStatusEnum("status").default("pending").notNull(),

    fileName: varchar("file_name", { length: 255 }).notNull(),

    storageKey: text("storage_key").notNull(),

    mimeType: varchar("mime_type", { length: 100 }),

    fileSize: bigint("file_size", { mode: "number" }),

    metadata: jsonb("metadata"),

    isPrimary: boolean("is_primary").default(false).notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),

    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("product_assets_product_id_idx").on(table.productId),
    index("product_assets_status_idx").on(table.status),
  ]
);



export const assetVersions = pgTable(
  "asset_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    assetId: uuid("asset_id")
      .notNull()
      .references(() => productAssets.id, { onDelete: "cascade" }),

    versionNumber: numeric("version_number", {
      precision: 10,
      scale: 0,
    }).notNull(),

    storageKey: text("storage_key").notNull(),

    fileSize: bigint("file_size", { mode: "number" }),

    metadata: jsonb("metadata"),

    isApproved: boolean("is_approved").default(false).notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("asset_versions_asset_id_idx").on(table.assetId),
  ]
);


export const assetProcessingJobs = pgTable(
  "asset_processing_jobs",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    assetId: uuid("asset_id")
      .notNull()
      .references(() => productAssets.id, { onDelete: "cascade" }),

    status: varchar("status", { length: 30 })
      .default("pending")
      .notNull(),

    jobType: varchar("job_type", { length: 50 }).notNull(),

    errorMessage: text("error_message"),

    startedAt: timestamp("started_at"),

    completedAt: timestamp("completed_at"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("asset_processing_jobs_asset_id_idx").on(table.assetId),
    index("asset_processing_jobs_status_idx").on(table.status),
  ]
);


export const modelingRequests = pgTable(
  "modeling_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),

    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),

    status: modelingRequestStatusEnum("status")
      .default("draft")
      .notNull(),

    title: varchar("title", { length: 255 }).notNull(),

    description: text("description"),

    widthMm: numeric("width_mm", { precision: 10, scale: 2 }),

    heightMm: numeric("height_mm", { precision: 10, scale: 2 }),

    depthMm: numeric("depth_mm", { precision: 10, scale: 2 }),

    submittedAt: timestamp("submitted_at"),

    createdAt: timestamp("created_at").defaultNow().notNull(),

    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("modeling_requests_organization_id_idx").on(table.organizationId),
    index("modeling_requests_product_id_idx").on(table.productId),
    index("modeling_requests_status_idx").on(table.status),
  ]
);


export const modelingRequestFiles = pgTable(
  "modeling_request_files",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    modelingRequestId: uuid("modeling_request_id")
      .notNull()
      .references(() => modelingRequests.id, { onDelete: "cascade" }),

    fileName: varchar("file_name", { length: 255 }).notNull(),

    storageKey: text("storage_key").notNull(),

    mimeType: varchar("mime_type", { length: 100 }),

    fileSize: bigint("file_size", { mode: "number" }),

    photoAngle: varchar("photo_angle", { length: 50 }),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("modeling_request_files_request_id_idx").on(
      table.modelingRequestId
    ),
  ]
);


export const modelingJobs = pgTable(
  "modeling_jobs",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    modelingRequestId: uuid("modeling_request_id")
      .notNull()
      .references(() => modelingRequests.id, { onDelete: "cascade" }),

    assignedTo: uuid("assigned_to")
      .references(() => users.id, { onDelete: "set null" }),

    status: varchar("status", { length: 50 })
      .default("queued")
      .notNull(),

    priority: varchar("priority", { length: 20 })
      .default("normal")
      .notNull(),

    startedAt: timestamp("started_at"),

    completedAt: timestamp("completed_at"),

    createdAt: timestamp("created_at").defaultNow().notNull(),

    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("modeling_jobs_request_id_idx").on(table.modelingRequestId),
    index("modeling_jobs_assigned_to_idx").on(table.assignedTo),
    index("modeling_jobs_status_idx").on(table.status),
  ]
);


export const modelingRevisions = pgTable(
  "modeling_revisions",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    modelingRequestId: uuid("modeling_request_id")
      .notNull()
      .references(() => modelingRequests.id, { onDelete: "cascade" }),

    assetVersionId: uuid("asset_version_id")
      .references(() => assetVersions.id, { onDelete: "set null" }),

    revisionNumber: numeric("revision_number", {
      precision: 10,
      scale: 0,
    }).notNull(),

    changeDescription: text("change_description").notNull(),

    status: varchar("status", { length: 30 })
      .default("pending")
      .notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),

    completedAt: timestamp("completed_at"),
  },
  (table) => [
    index("modeling_revisions_request_id_idx").on(
      table.modelingRequestId
    ),
    index("modeling_revisions_asset_version_id_idx").on(
      table.assetVersionId
    ),
  ]
);


export const qualityChecks = pgTable(
  "quality_checks",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    modelingRequestId: uuid("modeling_request_id")
      .notNull()
      .references(() => modelingRequests.id, { onDelete: "cascade" }),

    assetVersionId: uuid("asset_version_id")
      .references(() => assetVersions.id, { onDelete: "set null" }),

    checkName: varchar("check_name", { length: 100 }).notNull(),

    isPassed: boolean("is_passed").default(false).notNull(),

    notes: text("notes"),

    checkedAt: timestamp("checked_at").defaultNow().notNull(),
  },
  (table) => [
    index("quality_checks_request_id_idx").on(table.modelingRequestId),
  ]
);


export const modelApprovals = pgTable(
  "model_approvals",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    modelingRequestId: uuid("modeling_request_id")
      .notNull()
      .references(() => modelingRequests.id, { onDelete: "cascade" }),

    assetVersionId: uuid("asset_version_id")
      .notNull()
      .references(() => assetVersions.id, { onDelete: "cascade" }),

    approvedBy: uuid("approved_by")
      .references(() => users.id, { onDelete: "set null" }),

    isApproved: boolean("is_approved").notNull(),

    feedback: text("feedback"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("model_approvals_request_id_idx").on(table.modelingRequestId),
  ]
);


export const storefrontSettings = pgTable(
  "storefront_settings",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    storeId: uuid("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),

    logoUrl: text("logo_url"),

    primaryColor: varchar("primary_color", { length: 20 }),

    description: text("description"),

    isPublished: boolean("is_published").default(false).notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),

    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("storefront_settings_store_id_unique").on(table.storeId),
  ]
);



export const embedConfigs = pgTable(
  "embed_configs",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    storeId: uuid("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),

    isEnabled: boolean("is_enabled").default(false).notNull(),

    theme: varchar("theme", { length: 30 }).default("light").notNull(),

    showArButton: boolean("show_ar_button").default(true).notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),

    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("embed_configs_store_id_unique").on(table.storeId),
  ]
);


export const embedAllowedDomains = pgTable(
  "embed_allowed_domains",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    storeId: uuid("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),

    domain: varchar("domain", { length: 255 }).notNull(),

    isActive: boolean("is_active").default(true).notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("embed_allowed_domains_store_domain_unique").on(
      table.storeId,
      table.domain
    ),
  ]
);


// API Keys for external business integrations
export const apiKeys = pgTable(
  "api_keys",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),

    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    name: varchar("name", { length: 100 }).notNull(),

    keyPrefix: varchar("key_prefix", { length: 32 })
      .notNull(),

    keyHash: text("key_hash").notNull(),

    lastUsedAt: timestamp("last_used_at", {
      withTimezone: true,
    }),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }),

    revokedAt: timestamp("revoked_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("api_keys_key_prefix_unique").on(table.keyPrefix),

    index("api_keys_organization_idx").on(
      table.organizationId
    ),
  ]
);


export const organizationInvitations = pgTable(
  "organization_invitations",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),

    email: varchar("email", { length: 255 }).notNull(),

    role: membershipRoleEnum("role").default("editor").notNull(),

    tokenHash: text("token_hash").notNull(),

    invitedBy: uuid("invited_by")
      .references(() => users.id, { onDelete: "set null" }),

    expiresAt: timestamp("expires_at").notNull(),

    acceptedAt: timestamp("accepted_at"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("organization_invitations_org_id_idx").on(table.organizationId),
    index("organization_invitations_email_idx").on(table.email),
  ]
);


export const organizationJoinRequests = pgTable(
  "organization_join_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    status: varchar("status", { length: 30 })
      .default("pending")
      .notNull(),

    message: text("message"),

    reviewedAt: timestamp("reviewed_at"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("organization_join_requests_org_id_idx").on(table.organizationId),
    index("organization_join_requests_user_id_idx").on(table.userId),
  ]
);



export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    storeId: uuid("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),

    productId: uuid("product_id")
      .references(() => products.id, { onDelete: "set null" }),

    eventType: varchar("event_type", { length: 50 }).notNull(),

    sessionId: varchar("session_id", { length: 100 }),

    metadata: jsonb("metadata"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("analytics_events_store_id_idx").on(table.storeId),
    index("analytics_events_product_id_idx").on(table.productId),
    index("analytics_events_created_at_idx").on(table.createdAt),
  ]
);



// 21. Better Auth Sessions
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("sessions_userId_idx").on(table.userId),
  ]
);

// 22. Better Auth Accounts
export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("accounts_userId_idx").on(table.userId),
  ]
);

// 23. Better Auth Verifications
export const verifications = pgTable(
  "verifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("verifications_identifier_idx").on(table.identifier),
  ]
);



// Better Auth Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

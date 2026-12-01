CREATE TABLE "modeling_request_files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"modeling_request_id" uuid NOT NULL,
	"file_name" varchar(255) NOT NULL,
	"storage_key" text NOT NULL,
	"mime_type" varchar(100),
	"file_size" bigint,
	"photo_angle" varchar(50),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "modeling_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"status" "modeling_request_status" DEFAULT 'draft' NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"width_mm" numeric(10, 2),
	"height_mm" numeric(10, 2),
	"depth_mm" numeric(10, 2),
	"submitted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "modeling_request_files" ADD CONSTRAINT "modeling_request_files_modeling_request_id_modeling_requests_id_fk" FOREIGN KEY ("modeling_request_id") REFERENCES "public"."modeling_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modeling_requests" ADD CONSTRAINT "modeling_requests_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modeling_requests" ADD CONSTRAINT "modeling_requests_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "modeling_request_files_request_id_idx" ON "modeling_request_files" USING btree ("modeling_request_id");--> statement-breakpoint
CREATE INDEX "modeling_requests_organization_id_idx" ON "modeling_requests" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "modeling_requests_product_id_idx" ON "modeling_requests" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "modeling_requests_status_idx" ON "modeling_requests" USING btree ("status");
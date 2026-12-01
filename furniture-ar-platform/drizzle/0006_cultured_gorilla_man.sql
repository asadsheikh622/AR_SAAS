CREATE TABLE "modeling_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"modeling_request_id" uuid NOT NULL,
	"asset_version_id" uuid,
	"revision_number" numeric(10, 0) NOT NULL,
	"change_description" text NOT NULL,
	"status" varchar(30) DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "quality_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"modeling_request_id" uuid NOT NULL,
	"asset_version_id" uuid,
	"check_name" varchar(100) NOT NULL,
	"is_passed" boolean DEFAULT false NOT NULL,
	"notes" text,
	"checked_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "modeling_revisions" ADD CONSTRAINT "modeling_revisions_modeling_request_id_modeling_requests_id_fk" FOREIGN KEY ("modeling_request_id") REFERENCES "public"."modeling_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modeling_revisions" ADD CONSTRAINT "modeling_revisions_asset_version_id_asset_versions_id_fk" FOREIGN KEY ("asset_version_id") REFERENCES "public"."asset_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quality_checks" ADD CONSTRAINT "quality_checks_modeling_request_id_modeling_requests_id_fk" FOREIGN KEY ("modeling_request_id") REFERENCES "public"."modeling_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quality_checks" ADD CONSTRAINT "quality_checks_asset_version_id_asset_versions_id_fk" FOREIGN KEY ("asset_version_id") REFERENCES "public"."asset_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "modeling_revisions_request_id_idx" ON "modeling_revisions" USING btree ("modeling_request_id");--> statement-breakpoint
CREATE INDEX "modeling_revisions_asset_version_id_idx" ON "modeling_revisions" USING btree ("asset_version_id");--> statement-breakpoint
CREATE INDEX "quality_checks_request_id_idx" ON "quality_checks" USING btree ("modeling_request_id");
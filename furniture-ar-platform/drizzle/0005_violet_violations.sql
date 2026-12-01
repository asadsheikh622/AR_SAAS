CREATE TABLE "modeling_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"modeling_request_id" uuid NOT NULL,
	"assigned_to" uuid,
	"status" varchar(50) DEFAULT 'queued' NOT NULL,
	"priority" varchar(20) DEFAULT 'normal' NOT NULL,
	"started_at" timestamp,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "modeling_jobs" ADD CONSTRAINT "modeling_jobs_modeling_request_id_modeling_requests_id_fk" FOREIGN KEY ("modeling_request_id") REFERENCES "public"."modeling_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modeling_jobs" ADD CONSTRAINT "modeling_jobs_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "modeling_jobs_request_id_idx" ON "modeling_jobs" USING btree ("modeling_request_id");--> statement-breakpoint
CREATE INDEX "modeling_jobs_assigned_to_idx" ON "modeling_jobs" USING btree ("assigned_to");--> statement-breakpoint
CREATE INDEX "modeling_jobs_status_idx" ON "modeling_jobs" USING btree ("status");
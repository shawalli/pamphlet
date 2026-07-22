CREATE TABLE "mailbox_connections" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "account_id" uuid NOT NULL REFERENCES "accounts"("id") ON DELETE cascade,
  "gmail_address" text NOT NULL,
  "encrypted_refresh_token" text NOT NULL,
  "watch_history_id" text,
  "watch_expires_at" timestamp with time zone,
  "sync_state" text DEFAULT 'connected' NOT NULL,
  "last_sync_at" timestamp with time zone,
  "last_error" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "mailbox_connections_account_gmail_unique" UNIQUE("account_id", "gmail_address")
);
CREATE TABLE "email_routes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "mailbox_connection_id" uuid NOT NULL REFERENCES "mailbox_connections"("id") ON DELETE cascade,
  "tag" text NOT NULL,
  "application_id" text NOT NULL,
  "enabled" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "email_routes_mailbox_tag_unique" UNIQUE("mailbox_connection_id", "tag")
);
CREATE TABLE "forwarding_identities" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "account_id" uuid NOT NULL REFERENCES "accounts"("id") ON DELETE cascade,
  "email" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "forwarding_identities_account_email_unique" UNIQUE("account_id", "email")
);
CREATE TABLE "email_sources" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "mailbox_connection_id" uuid NOT NULL REFERENCES "mailbox_connections"("id") ON DELETE cascade,
  "gmail_message_id" text NOT NULL,
  "gmail_thread_id" text,
  "rfc_message_id" text,
  "received_at" timestamp with time zone NOT NULL,
  "gmail_search_query" text NOT NULL,
  "selected_route_id" uuid REFERENCES "email_routes"("id") ON DELETE set null,
  "forwarded_from" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "email_sources_mailbox_message_unique" UNIQUE("mailbox_connection_id", "gmail_message_id")
);
CREATE TABLE "email_application_runs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "source_id" uuid NOT NULL REFERENCES "email_sources"("id") ON DELETE cascade,
  "application_id" text NOT NULL,
  "handler_version" text NOT NULL,
  "status" text NOT NULL,
  "processed_at" timestamp with time zone,
  "error" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "email_application_runs_source_app_version_unique" UNIQUE("source_id", "application_id", "handler_version")
);

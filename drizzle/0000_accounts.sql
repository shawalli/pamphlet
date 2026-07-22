CREATE TABLE "accounts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "google_subject" text NOT NULL,
  "auth_email" text NOT NULL,
  "display_name" text,
  "avatar_url" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "accounts_google_subject_unique" UNIQUE("google_subject"),
  CONSTRAINT "accounts_auth_email_unique" UNIQUE("auth_email")
);

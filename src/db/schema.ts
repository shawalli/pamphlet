import { bigint, boolean, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

export const accounts = pgTable('accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  googleSubject: text('google_subject').notNull().unique(),
  authEmail: text('auth_email').notNull().unique(),
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Account = typeof accounts.$inferSelect;

export const mailboxConnections = pgTable('mailbox_connections', {
  id: uuid('id').defaultRandom().primaryKey(),
  accountId: uuid('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
  gmailAddress: text('gmail_address').notNull(),
  encryptedRefreshToken: text('encrypted_refresh_token').notNull(),
  watchHistoryId: text('watch_history_id'),
  watchExpiresAt: timestamp('watch_expires_at', { withTimezone: true }),
  syncState: text('sync_state').notNull().default('connected'),
  lastSyncAt: timestamp('last_sync_at', { withTimezone: true }),
  lastError: text('last_error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [unique('mailbox_connections_account_gmail_unique').on(table.accountId, table.gmailAddress)]);

export const emailRoutes = pgTable('email_routes', {
  id: uuid('id').defaultRandom().primaryKey(),
  mailboxConnectionId: uuid('mailbox_connection_id').notNull().references(() => mailboxConnections.id, { onDelete: 'cascade' }),
  tag: text('tag').notNull(),
  applicationId: text('application_id').notNull(),
  enabled: boolean('enabled').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [unique('email_routes_mailbox_tag_unique').on(table.mailboxConnectionId, table.tag)]);

export const forwardingIdentities = pgTable('forwarding_identities', {
  id: uuid('id').defaultRandom().primaryKey(),
  accountId: uuid('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [unique('forwarding_identities_account_email_unique').on(table.accountId, table.email)]);

export const emailSources = pgTable('email_sources', {
  id: uuid('id').defaultRandom().primaryKey(),
  mailboxConnectionId: uuid('mailbox_connection_id').notNull().references(() => mailboxConnections.id, { onDelete: 'cascade' }),
  gmailMessageId: text('gmail_message_id').notNull(),
  gmailThreadId: text('gmail_thread_id'),
  rfcMessageId: text('rfc_message_id'),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull(),
  gmailSearchQuery: text('gmail_search_query').notNull(),
  selectedRouteId: uuid('selected_route_id').references(() => emailRoutes.id, { onDelete: 'set null' }),
  forwardedFrom: text('forwarded_from'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [unique('email_sources_mailbox_message_unique').on(table.mailboxConnectionId, table.gmailMessageId)]);

export const emailApplicationRuns = pgTable('email_application_runs', {
  id: uuid('id').defaultRandom().primaryKey(),
  sourceId: uuid('source_id').notNull().references(() => emailSources.id, { onDelete: 'cascade' }),
  applicationId: text('application_id').notNull(),
  handlerVersion: text('handler_version').notNull(),
  status: text('status').notNull(),
  processedAt: timestamp('processed_at', { withTimezone: true }),
  error: text('error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [unique('email_application_runs_source_app_version_unique').on(table.sourceId, table.applicationId, table.handlerVersion)]);

export type MailboxConnection = typeof mailboxConnections.$inferSelect;
export type EmailRoute = typeof emailRoutes.$inferSelect;
export type EmailSource = typeof emailSources.$inferSelect;

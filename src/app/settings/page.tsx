import { redirect } from 'next/navigation';

import { auth } from '#/auth';
import { AppFrame } from '#/components/app-frame';
import { SiteSettings } from '#/components/site-settings';
import { listForwardingIdentities, listMailboxes, listRoutes } from '#/db/mailboxes';
import { requireCurrentAccount } from '#/lib/authz';

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const session = await auth();
  if (!session?.user?.email) redirect('/sign-in');
  const { tab } = await searchParams;
  const activeTab = tab === 'deal-me-in' ? 'deal-me-in' : 'site';
  const account = await requireCurrentAccount();
  const mailboxRows = await listMailboxes(account.id);
  const mailboxes = await Promise.all(mailboxRows.map(async mailbox => ({ ...mailbox, routes: await listRoutes(mailbox.id) })));
  const forwardingIdentities = await listForwardingIdentities(account.id);
  return <AppFrame email={session.user.email} name={session.user.name} image={session.user.image}><main className="content-page"><p className="eyebrow">Workspace</p><h1>Settings</h1><p>Manage how Pamphlet connects, routes, and organizes your applications.</p><nav className="settings-tabs" aria-label="Settings sections"><a aria-current={activeTab === 'site' ? 'page' : undefined} href="/settings?tab=site">Site settings</a><a aria-current={activeTab === 'deal-me-in' ? 'page' : undefined} href="/settings?tab=deal-me-in">Deal Me In</a></nav>{activeTab === 'site' ? <SiteSettings mailboxes={mailboxes} forwardingIdentities={forwardingIdentities} /> : <section className="empty-state"><h2>Deal Me In configuration</h2><p>Watch rules, offer matching, and delivery preferences will be configured here in the follow-up implementation.</p><a className="button-link" href="/app/deal-me-in">View Deal Me In</a></section>}</main></AppFrame>;
}

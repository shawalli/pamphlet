import { redirect } from 'next/navigation';

import { auth } from '#/auth';
import { AppShell } from '#/components/app-shell';
import { listForwardingIdentities, listMailboxes, listRoutes } from '#/db/mailboxes';
import { requireCurrentAccount } from '#/lib/authz';

export default async function HomePage() {
  const session = await auth();

  if (!session?.user?.email) redirect('/sign-in');

  const account = await requireCurrentAccount();
  const mailboxRows = await listMailboxes(account.id);
  const mailboxes = await Promise.all(mailboxRows.map(async mailbox => ({ ...mailbox, routes: await listRoutes(mailbox.id) })));
  const forwardingIdentities = await listForwardingIdentities(account.id);

  return <AppShell email={session.user.email} mailboxes={mailboxes} forwardingIdentities={forwardingIdentities} />;
}

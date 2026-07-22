import { signOut } from '#/auth';
import { addForwardingIdentityAction, deleteForwardingIdentityAction, deleteRouteAction, disconnectMailboxAction, saveRouteAction } from '#/app/actions/mailboxes';
import { listEmailApplications } from '#/lib/email-applications';

type Mailbox = {
  id: string;
  gmailAddress: string;
  syncState: string;
  watchExpiresAt: Date | null;
  lastSyncAt: Date | null;
  lastError: string | null;
  routes: Array<{ id: string; tag: string; applicationId: string; enabled: boolean }>;
};

type ForwardingIdentity = { id: string; email: string };

export function AppShell({ email, mailboxes, forwardingIdentities }: { email: string; mailboxes: Mailbox[]; forwardingIdentities: ForwardingIdentity[] }) {
  const applications = listEmailApplications();
  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Pamphlet</p>
          <h1>Your email-event workspace</h1>
        </div>
        <form
          action={async () => {
            'use server';
            await signOut({ redirectTo: '/sign-in' });
          }}
        >
          <button className="secondary" type="submit">Sign out</button>
        </form>
      </header>

      <nav aria-label="Primary navigation">
        <a aria-current="page" href="#dashboard">Dashboard</a>
        <a href="#applications">Applications</a>
        <a href="#settings">Settings</a>
      </nav>

      <section id="dashboard" className="panel">
        <p className="eyebrow">Dashboard</p>
        <h2>Welcome, {email}</h2>
        <p>{mailboxes.length ? `${mailboxes.length} connected inbox${mailboxes.length === 1 ? '' : 'es'}.` : 'Connect a Gmail inbox in Settings to begin receiving email events.'}</p>
      </section>
      <section id="applications" className="panel">
        <p className="eyebrow">Applications</p>
        <h2>Email-event platform ready</h2>
        <p>Routes currently use the built-in source indexer. Deal Me In will add its own handler in Phase 2.</p>
      </section>
      <section id="settings" className="panel">
        <p className="eyebrow">Settings</p>
        <h2>Mailbox connections</h2>
        <p>Gmail access is separate from your Pamphlet sign-in and is stored as an encrypted refresh token.</p>
        <p><a className="button-link" href="/api/gmail/connect">Connect Gmail</a></p>
        {mailboxes.length === 0 ? <p>No inboxes connected.</p> : mailboxes.map(mailbox => (
          <article className="mailbox" key={mailbox.id}>
            <div className="mailbox-heading"><div><h3>{mailbox.gmailAddress}</h3><p className="muted">{mailbox.syncState} · last sync {mailbox.lastSyncAt?.toLocaleString() ?? 'not yet'}</p></div><form action={disconnectMailboxAction}><input type="hidden" name="mailboxId" value={mailbox.id} /><button className="secondary" type="submit">Disconnect</button></form></div>
            {mailbox.watchExpiresAt && <p className="muted">Watch expires {mailbox.watchExpiresAt.toLocaleString()}</p>}
            {mailbox.lastError && <p className="error">{mailbox.lastError}</p>}
            <h4>Plus-address routes</h4>
            {mailbox.routes.map(route => (
              <form className="route-form" action={saveRouteAction} key={route.id}>
                <input type="hidden" name="mailboxId" value={mailbox.id} /><input type="hidden" name="routeId" value={route.id} />
                <span aria-hidden>+</span><input aria-label="Route tag" name="tag" defaultValue={route.tag} required />
                <select aria-label="Application" name="applicationId" defaultValue={route.applicationId}>{applications.map(application => <option key={application.id} value={application.id}>{application.id}</option>)}</select>
                <label className="check"><input name="enabled" type="checkbox" defaultChecked={route.enabled} /> Enabled</label><button type="submit">Save</button>
                <button formAction={deleteRouteAction} className="secondary" type="submit">Delete</button>
              </form>
            ))}
            <form className="route-form" action={saveRouteAction}>
              <input type="hidden" name="mailboxId" value={mailbox.id} /><span aria-hidden>+</span><input aria-label="New route tag" name="tag" placeholder="deals" required />
              <select aria-label="Application" name="applicationId">{applications.map(application => <option key={application.id} value={application.id}>{application.id}</option>)}</select>
              <label className="check"><input name="enabled" type="checkbox" defaultChecked /> Enabled</label><button type="submit">Add route</button>
            </form>
          </article>
        ))}
        <h3>Forwarding identities</h3>
        <p className="muted">Pamphlet stores only a derived “forwarded from” label when these identities appear in forwarding headers.</p>
        {forwardingIdentities.map(identity => <form className="identity" action={deleteForwardingIdentityAction} key={identity.id}><span>{identity.email}</span><input type="hidden" name="identityId" value={identity.id} /><button className="secondary" type="submit">Remove</button></form>)}
        <form className="identity" action={addForwardingIdentityAction}><input aria-label="Forwarding email address" name="email" type="email" placeholder="name@example.com" required /><button type="submit">Add identity</button></form>
      </section>
    </main>
  );
}

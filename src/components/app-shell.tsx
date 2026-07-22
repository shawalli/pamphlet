import { signOut } from '@/auth';

export function AppShell({ email }: { email: string }) {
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
        <p>Connect a Gmail inbox in Settings to begin receiving email events.</p>
      </section>
      <section id="applications" className="panel">
        <p className="eyebrow">Applications</p>
        <h2>Ready for your first application</h2>
        <p>Deal Me In will be added after the generic Gmail event platform is in place.</p>
      </section>
      <section id="settings" className="panel">
        <p className="eyebrow">Settings</p>
        <h2>Mailbox connections are coming next</h2>
        <p>Gmail credentials and Discord destinations are intentionally not configured in this foundation phase.</p>
      </section>
    </main>
  );
}

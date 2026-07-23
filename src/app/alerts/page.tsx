import { redirect } from 'next/navigation';

import { auth } from '#/auth';
import { AppFrame } from '#/components/app-frame';

export default async function AlertsPage() {
  const session = await auth();
  if (!session?.user?.email) redirect('/sign-in');
  return <AppFrame email={session.user.email} name={session.user.name} image={session.user.image}><main className="content-page"><p className="eyebrow">Notifications</p><div className="page-heading"><div><h1>Alerts</h1><p>One place for important updates from your Pamphlet applications.</p></div><button className="secondary" disabled>Delete selected</button></div><section className="filter-bar"><label>Application<select disabled><option>All applications</option></select></label><label>Status<select disabled><option>All alerts</option></select></label><label>Sort<select disabled><option>Newest first</option></select></label></section><section className="empty-state"><span className="empty-icon" aria-hidden>♢</span><h2>No alerts yet</h2><p>Alert delivery is not enabled until the next Deal Me In implementation. Filtering, sorting, individual deletion, and bulk deletion will become active when alerts are created.</p></section></main></AppFrame>;
}

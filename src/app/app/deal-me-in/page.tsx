import { redirect } from 'next/navigation';

import { auth } from '#/auth';
import { AppFrame } from '#/components/app-frame';

export default async function DealMeInPage() {
  const session = await auth();
  if (!session?.user?.email) redirect('/sign-in');
  return <AppFrame email={session.user.email} name={session.user.name} image={session.user.image}><main className="content-page"><p className="eyebrow">Application</p><div className="page-heading"><div><h1>Deal Me In</h1><p>Keep a private catalog of the offers that matter to you.</p></div><span className="status-pill">Coming next</span></div><section className="empty-state"><h2>Your Deal Me In workspace is ready for its next release.</h2><p>Watch configuration, offer parsing, and deal history will arrive in the follow-up implementation. You can already prepare your mailbox routing in Settings.</p><a className="button-link" href="/settings?tab=deal-me-in">Configure Deal Me In</a></section></main></AppFrame>;
}

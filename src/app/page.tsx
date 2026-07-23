import { redirect } from 'next/navigation';

import { auth } from '#/auth';
import { AppFrame } from '#/components/app-frame';

export default async function HomePage() {
  const session = await auth();

  if (!session?.user?.email) redirect('/sign-in');

  return <AppFrame email={session.user.email} name={session.user.name} image={session.user.image}><main className="splash"><section className="hero"><p className="eyebrow">A private email workspace</p><h1>Useful signals, without the inbox noise.</h1><p className="hero-copy">Pamphlet turns the messages you choose into private, focused applications. Connect a mailbox once; keep each workflow simple.</p><a className="button-link" href="/app/deal-me-in">Open Deal Me In <span aria-hidden>→</span></a></section><section className="splash-grid"><article><p className="eyebrow">Now available</p><h2>Deal Me In</h2><p>Watch the brands and products you care about, then keep an uncluttered catalog of matching offers.</p><a href="/app/deal-me-in">Explore the app</a></article><article><p className="eyebrow">Your workspace</p><h2>Built around your inbox</h2><p>Mailbox connections, routing, and privacy controls live in one clear place.</p><a href="/settings">Open settings</a></article></section></main></AppFrame>;
}

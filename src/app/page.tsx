import { redirect } from 'next/navigation';

import { auth } from '@/auth';
import { AppShell } from '@/components/app-shell';

export default async function HomePage() {
  const session = await auth();

  if (!session?.user?.email) redirect('/sign-in');

  return <AppShell email={session.user.email} />;
}

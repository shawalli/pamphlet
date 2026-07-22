import { redirect } from 'next/navigation';

import { auth, signIn } from '#/auth';

export default async function SignInPage() {
  const session = await auth();
  if (session?.user?.email) redirect('/');

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Pamphlet</p>
        <h1>Your private email-event platform.</h1>
        <p>Sign in with your authorized Google account to get started.</p>
        <form
          action={async () => {
            'use server';
            await signIn('google', { redirectTo: '/' });
          }}
        >
          <button type="submit">Continue with Google</button>
        </form>
      </section>
    </main>
  );
}

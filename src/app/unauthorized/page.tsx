import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Access denied</p>
        <h1>This Google account is not authorized.</h1>
        <p>Sign in with the account configured for Pamphlet.</p>
        <Link href="/sign-in">Try another account</Link>
      </section>
    </main>
  );
}

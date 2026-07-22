'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Something went wrong</p>
        <h1>Pamphlet could not complete that request.</h1>
        <button type="button" onClick={reset}>Try again</button>
      </section>
    </main>
  );
}

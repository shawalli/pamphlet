import type { Metadata } from 'next';

import './styles.css';

export const metadata: Metadata = {
  title: 'Pamphlet',
  description: 'A private email-event platform.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

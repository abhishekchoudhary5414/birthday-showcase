import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: 'BirthdayShowcase — Magical Birthday Website SaaS Platform',
  description:
    'Create, customize, and publish unforgettable birthday websites with Panda and Barbie themes, RSVP management, photo galleries, and custom URLs.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

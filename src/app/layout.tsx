import type { Metadata } from 'next';
import { Fredoka, Nunito_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  display: 'swap',
});

const nunitoSans = Nunito_Sans({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
});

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
      <body className={`${fredoka.variable} ${nunitoSans.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

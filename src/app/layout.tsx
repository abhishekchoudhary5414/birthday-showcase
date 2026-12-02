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
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://birthday.gracetechnologies.uk'),
  applicationName: 'BirthdayShowcase',
  title: {
    default: 'BirthdayShowcase — Personalized Birthday Websites',
    template: '%s | BirthdayShowcase',
  },
  description:
    'Create, customize, and share beautiful birthday websites with photos, wishes, RSVPs, gift registries, countdowns, games, music, and live celebrations.',
  keywords: [
    'birthday website',
    'birthday invitation website',
    'personalized birthday website',
    'birthday RSVP',
    'birthday wishes',
    'Panda birthday theme',
    'Princess birthday theme',
  ],
  authors: [{ name: 'BirthdayShowcase' }],
  creator: 'BirthdayShowcase',
  publisher: 'BirthdayShowcase',
  category: 'Birthday Celebration Platform',
  formatDetection: { email: false, address: false, telephone: false },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'BirthdayShowcase',
    title: 'BirthdayShowcase — Personalized Birthday Websites',
    description: 'Create a memorable birthday website with photos, wishes, RSVPs, gifts, games, music, and live celebrations.',
    images: [{ url: '/princess-cake.jpg', width: 1200, height: 630, alt: 'BirthdayShowcase personalized birthday website' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BirthdayShowcase — Personalized Birthday Websites',
    description: 'Create and share a beautiful birthday celebration website.',
    images: ['/princess-cake.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  icons: {
    icon: '/themes/panda/images/card-bg-panda.png',
    apple: '/themes/barbie/princess-aurelia.jpg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${fredoka.variable} ${nunitoSans.variable}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  name: 'BirthdayShowcase',
                  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
                  logo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/themes/panda/images/card-bg-panda.png`,
                },
                {
                  '@type': 'WebSite',
                  name: 'BirthdayShowcase',
                  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
                  inLanguage: 'en-IN',
                },
              ],
            }).replace(/</g, '\\u003c'),
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

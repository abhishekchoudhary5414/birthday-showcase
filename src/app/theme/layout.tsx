import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Birthday Themes',
  description:
    'Browse personalized Panda and Royal Princess birthday themes with interactive games, wishes, RSVPs, galleries, gifts, music, and live streaming.',
  alternates: { canonical: '/theme' },
  openGraph: {
    title: 'Birthday Themes | BirthdayShowcase',
    description: 'Explore beautiful, customizable birthday website themes for every celebration.',
    url: '/theme',
  },
};

export default function ThemeLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import { ThemeDetailsClient } from './ThemeDetailsClient';

export default function ThemeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <ThemeDetailsClient params={params} />;
}
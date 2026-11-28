import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Box,
  Typography,
  Grid2 as Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Chip,
  Button,
  Stack,
  Avatar,
  Divider,
  LinearProgress,
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import VisibilityIcon from '@mui/icons-material/Visibility';
import LaunchIcon from '@mui/icons-material/Launch';
import PaletteIcon from '@mui/icons-material/Palette';
import PublicIcon from '@mui/icons-material/Public';
import PeopleIcon from '@mui/icons-material/People';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HistoryIcon from '@mui/icons-material/History';
import ExtensionIcon from '@mui/icons-material/Extension';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import BarChartIcon from '@mui/icons-material/BarChart';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AdminShell } from '@/components/admin/AdminShell';
import { CreateWebsiteButton } from '@/components/admin/CreateWebsiteButton';
import { QrCodeButton } from '@/components/admin/QrCodeButton';
import { WebsiteSwitcher } from '@/components/admin/WebsiteSwitcher';
import IntegrationsPage from '@/app/admin/integrations/page';
import EventDetailsPage from '@/app/admin/event-details/page';
import GuestsPage from '@/app/admin/guests/page';
import RsvpManagementPage from '@/app/admin/rsvp/page';
import GiftRegistryPage from '@/app/admin/gifts/page';
import LivestreamPage from '@/app/admin/livestream/page';
import InvitationsPage from '@/app/admin/invitations/page';
import WishesPage from '@/app/admin/wishes/page';
import QuizPage from '@/app/admin/quiz/page';
import TimelinePage from '@/app/admin/timeline/page';
import GalleryPage from '@/app/admin/gallery/page';
import MediaLibraryPage from '@/app/admin/media/page';
import SettingsPage from '@/app/admin/settings/page';

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ websiteId?: string; section?: string }>;
}) {
  const { websiteId: queryWebsiteId, section } = await searchParams;

  if (section === 'integrations') return <IntegrationsPage />;
  if (section === 'event-details') return <EventDetailsPage />;
  if (section === 'guests') return <GuestsPage />;
  if (section === 'rsvp') return <RsvpManagementPage />;
  if (section === 'gifts') return <GiftRegistryPage />;
  if (section === 'livestream') return <LivestreamPage />;
  if (section === 'invitations') return <InvitationsPage />;
  if (section === 'wishes') return <WishesPage />;
  if (section === 'quiz') return <QuizPage />;
  if (section === 'timeline') return <TimelinePage />;
  if (section === 'gallery') return <GalleryPage />;
  if (section === 'media') return <MediaLibraryPage />;
  if (section === 'settings') return <SettingsPage />;
  const user = await getCurrentUser();
  if (!user) {
    redirect('/admin/login');
  }

  const purchases = await prisma.themePurchase.findMany({
    where: { userId: user.id },
    include: { theme: true },
    orderBy: { purchasedAt: 'desc' },
  });

  const websites = await prisma.website.findMany({
    where: { userId: user.id },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      themeId: true,
      viewCount: true,
      draftContent: true,
      theme: { select: { slug: true, name: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  const effectiveWebsiteId = queryWebsiteId || user.selectedWebsiteId;
  const selectedWebsite =
    websites.find((w) => w.id === effectiveWebsiteId) || websites[0] || null;

  const [activities, guests, wishes] = await Promise.all([
    prisma.activityLog
      .findMany({
        where: {
          userId: user.id,
          ...(selectedWebsite ? { OR: [{ websiteId: selectedWebsite.id }, { websiteId: null }] } : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      })
      .catch(() => []),
    prisma.guest
      .findMany({
        where: selectedWebsite
          ? { websiteId: selectedWebsite.id }
          : { website: { userId: user.id } },
        select: { rsvpStatus: true },
      })
      .catch(() => []),
    prisma.wish
      .count({
        where: selectedWebsite
          ? { websiteId: selectedWebsite.id }
          : { website: { userId: user.id } },
      })
      .catch(() => 0),
  ]);

  const activeThemeSlug =
    selectedWebsite?.theme.slug || purchases[0]?.theme.slug || 'panda-theme';
  const isBarbie = activeThemeSlug === 'barbie-theme';
  const themeAccent = isBarbie ? '#ec4899' : '#2e7d32';
  const bannerGradient = isBarbie
    ? 'linear-gradient(135deg, #831843 0%, #ec4899 100%)'
    : 'linear-gradient(135deg, #1b4332 0%, #52b788 100%)';

  const visiblePurchases = selectedWebsite
    ? purchases.filter((p) => p.themeId === selectedWebsite.themeId)
    : purchases;
  const publishedCount = selectedWebsite
    ? selectedWebsite.status === 'PUBLISHED'
      ? 1
      : 0
    : websites.filter((w) => w.status === 'PUBLISHED').length;
  const totalVisitors = selectedWebsite
    ? selectedWebsite.viewCount
    : websites.reduce((acc, w) => acc + w.viewCount, 0);
  const confirmedRsvps = guests.filter((g) => g.rsvpStatus === 'ATTENDING').length;
  const pendingRsvps = guests.filter((g) => g.rsvpStatus === 'PENDING').length;
  const declinedRsvps = guests.filter((g) => g.rsvpStatus === 'DECLINED').length;
  const totalGuests = Math.max(guests.length, 1);

  const kpis = [
    { label: 'Purchased Themes', value: purchases.length, icon: <PaletteIcon /> },
    { label: 'Published Websites', value: publishedCount, icon: <PublicIcon /> },
    { label: 'Total Guests', value: guests.length, icon: <PeopleIcon /> },
    { label: 'Total Visitors', value: totalVisitors, icon: <TrendingUpIcon /> },
  ];

  const kidName =
    String(
      (selectedWebsite?.draftContent as Record<string, unknown> | null)?.childName ||
        (selectedWebsite?.draftContent as Record<string, unknown> | null)?.celebrantName ||
        user.name
    );

  return (
    <AdminShell
      key={selectedWebsite?.id || 'default'}
      userRole={user.role}
      userName={user.name}
      kidName={kidName}
      themeSlug={activeThemeSlug}
      websiteOptions={websites.map((w) => ({ id: w.id, label: `${w.title} (${w.theme.name})` }))}
      selectedWebsiteId={selectedWebsite?.id || ''}
    >
      <Stack spacing={4}>
        {/* Theme-Adaptive Welcome Banner */}
        <Card sx={{ background: bannerGradient, color: '#ffffff', border: 'none' }}>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
              spacing={2}
            >
              <Box>
                <Chip
                  size="small"
                  label={isBarbie ? 'Princess Theme Active' : 'Panda Theme Active'}
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#ffffff', mb: 1, fontWeight: 700 }}
                />
                <Typography variant="h4" fontWeight={800}>
                  Welcome, {user.name}!
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Purchased Websites (Top) */}
        <Box>
          <Typography variant="h5" fontWeight={700} mb={2}>
            My Purchased Websites
          </Typography>
          <Grid container spacing={3}>
            {visiblePurchases.map((purchase) => {
              const themeWebsites = websites.filter((w) => w.themeId === purchase.themeId);
              const primarySite = themeWebsites[0];
              const publicUrl = primarySite ? `/${user.customerSlug}/${primarySite.slug}` : null;

              return (
                <Grid key={purchase.id} size={{ xs: 12, md: 6 }}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardMedia
                      component="img"
                      height="190"
                      image={purchase.theme.previewImage}
                      alt={purchase.theme.name}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="h6" fontWeight={700}>
                          {purchase.theme.name}
                        </Typography>
                        <Chip
                          size="small"
                          label={primarySite ? primarySite.status : 'READY'}
                          color={primarySite?.status === 'PUBLISHED' ? 'success' : 'default'}
                        />
                      </Stack>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Purchased: {new Date(purchase.purchasedAt).toLocaleDateString()}
                      </Typography>
                      {publicUrl && (
                        <Stack direction="row" alignItems="center" spacing={0.5} mt={1}>
                          <Typography variant="body2" fontWeight={600} sx={{ color: themeAccent }}>
                            {publicUrl}
                          </Typography>
                          <QrCodeButton path={publicUrl} />
                        </Stack>
                      )}
                    </CardContent>
                    <CardActions sx={{ p: 2, pt: 0, gap: 1, flexWrap: 'wrap' }}>
                      {primarySite ? (
                        <>
                          <Button
                            component={Link}
                            href={`/preview/${purchase.theme.slug}?websiteId=${primarySite.id}`}
                            variant="outlined"
                            startIcon={<VisibilityIcon />}
                            fullWidth
                          >
                            Preview
                          </Button>
                          {primarySite.status === 'PUBLISHED' && publicUrl && (
                            <Button
                              component={Link}
                              href={publicUrl}
                              target="_blank"
                              variant="contained"
                              sx={{ bgcolor: themeAccent }}
                              startIcon={<LaunchIcon />}
                              fullWidth
                            >
                              Live
                            </Button>
                          )}
                        </>
                      ) : (
                        <CreateWebsiteButton
                          themeId={purchase.theme.id}
                          themeName={purchase.theme.name}
                        />
                      )}
                    </CardActions>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>

        {/* KPI Cards */}
        <Grid container spacing={3}>
          {kpis.map((stat) => (
            <Grid key={stat.label} size={{ xs: 12, sm: 6, md: 3 }}>
              <Card>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body2" color="text.secondary" fontWeight={600}>
                        {stat.label}
                      </Typography>
                      <Typography variant="h4" fontWeight={800} mt={0.5}>
                        {stat.value}
                      </Typography>
                    </Box>
                    <Avatar sx={{ bgcolor: themeAccent, width: 48, height: 48 }}>
                      {stat.icon}
                    </Avatar>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Analytics Chart + Recent Activity */}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" mb={3}>
                  <BarChartIcon sx={{ color: themeAccent }} />
                  <Typography variant="h6" fontWeight={700}>
                    RSVP &amp; Engagement Overview
                  </Typography>
                </Stack>
                <Stack spacing={2.5}>
                  {[
                    { label: 'Confirmed RSVPs', count: confirmedRsvps, pct: (confirmedRsvps / totalGuests) * 100 },
                    { label: 'Pending RSVPs', count: pendingRsvps, pct: (pendingRsvps / totalGuests) * 100 },
                    { label: 'Declined RSVPs', count: declinedRsvps, pct: (declinedRsvps / totalGuests) * 100 },
                    { label: 'Birthday Wishes Received', count: wishes, pct: Math.min(wishes * 10, 100) },
                  ].map((row) => (
                    <Box key={row.label}>
                      <Stack direction="row" justifyContent="space-between" mb={0.5}>
                        <Typography variant="body2" fontWeight={600}>
                          {row.label}
                        </Typography>
                        <Typography variant="body2" fontWeight={700}>
                          {row.count}
                        </Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={row.pct}
                        sx={{
                          height: 10,
                          borderRadius: 5,
                          bgcolor: 'var(--muted)',
                          '& .MuiLinearProgress-bar': { bgcolor: themeAccent, borderRadius: 5 },
                        }}
                      />
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  Recent Activity
                </Typography>
                {activities.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No recent activity yet.
                  </Typography>
                ) : (
                  <Stack divider={<Divider />} spacing={1.5}>
                    {activities.map((act) => (
                      <Stack key={act.id} direction="row" spacing={1.5} alignItems="center" py={0.5}>
                        <HistoryIcon sx={{ color: themeAccent }} fontSize="small" />
                        <Box>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {act.action.replace(/_/g, ' ')}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(act.createdAt).toLocaleString()}
                          </Typography>
                        </Box>
                      </Stack>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

      </Stack>
    </AdminShell>
  );
}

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
import HashtagPage from '@/app/admin/hashtag/page';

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
  if (section === 'hashtag') return <HashtagPage />;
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
        <Card
          sx={{
            background: bannerGradient,
            color: '#ffffff',
            border: 'none',
            borderRadius: 4,
            position: 'relative',
            overflow: 'hidden',
            boxShadow: isBarbie
              ? '0 14px 36px rgba(216, 27, 96, 0.22)'
              : '0 14px 36px rgba(46, 125, 50, 0.22)',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: -40,
              right: -40,
              width: 180,
              height: 180,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.12)',
              pointerEvents: 'none',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: -50,
              right: 120,
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              pointerEvents: 'none',
            }}
          />
          <CardContent sx={{ p: { xs: 3, md: 4 }, position: 'relative', zIndex: 1 }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
              spacing={2.5}
            >
              <Box>
                <Chip
                  size="small"
                  label={isBarbie ? '✨ Princess Theme Active' : '🐼 Panda Theme Active'}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.22)',
                    color: '#ffffff',
                    mb: 1.2,
                    fontWeight: 700,
                    backdropFilter: 'blur(6px)',
                  }}
                />
                <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
                  Welcome, {user.name}!
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)', mt: 0.5 }}>
                  Managing <strong>{kidName}&apos;s</strong> Birthday Celebration • {guests.length} Guests • {confirmedRsvps} Confirmed RSVPs
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Purchased Websites (Top) */}
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h5" fontWeight={800}>
              My Purchased Websites
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              {visiblePurchases.length} Active {visiblePurchases.length === 1 ? 'Theme' : 'Themes'}
            </Typography>
          </Stack>
          <Grid container spacing={3}>
            {visiblePurchases.map((purchase) => {
              const themeWebsites = websites.filter((w) => w.themeId === purchase.themeId);
              const primarySite = themeWebsites[0];
              const publicUrl = primarySite ? `/${user.customerSlug}/${primarySite.slug}` : null;

              return (
                <Grid key={purchase.id} size={{ xs: 12, md: 6 }}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 4,
                      overflow: 'hidden',
                      border: `1px solid ${isBarbie ? 'rgba(216,27,96,0.14)' : 'rgba(46,125,50,0.14)'}`,
                      transition: 'transform 0.22s ease, box-shadow 0.22s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: isBarbie
                          ? '0 14px 32px rgba(216, 27, 96, 0.14)'
                          : '0 14px 32px rgba(46, 125, 50, 0.14)',
                      },
                    }}
                  >
                    <Box sx={{ position: 'relative' }}>
                      <CardMedia
                        component="img"
                        height="200"
                        image={purchase.theme.previewImage}
                        alt={purchase.theme.name}
                        sx={{ objectFit: 'cover' }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)',
                          pointerEvents: 'none',
                        }}
                      />
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ position: 'absolute', top: 12, left: 12, right: 12 }}
                      >
                        <Chip
                          size="small"
                          label={primarySite ? primarySite.status : 'READY'}
                          color={primarySite?.status === 'PUBLISHED' ? 'success' : 'default'}
                          sx={{ fontWeight: 700, backdropFilter: 'blur(6px)' }}
                        />
                        {primarySite && (
                          <Chip
                            size="small"
                            label={`${primarySite.viewCount} views`}
                            sx={{
                              bgcolor: 'rgba(0,0,0,0.55)',
                              color: '#ffffff',
                              fontWeight: 600,
                              backdropFilter: 'blur(6px)',
                            }}
                          />
                        )}
                      </Stack>
                    </Box>
                    <CardContent sx={{ flexGrow: 1, pb: 1.5 }}>
                      <Typography variant="h6" fontWeight={800}>
                        {purchase.theme.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block" mt={0.3}>
                        Purchased: {new Date(purchase.purchasedAt).toLocaleDateString()}
                      </Typography>
                      {publicUrl && (
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={0.5}
                          mt={1.5}
                          sx={{
                            px: 1.5,
                            py: 0.75,
                            borderRadius: 2,
                            bgcolor: isBarbie ? 'rgba(216,27,96,0.06)' : 'rgba(46,125,50,0.06)',
                            width: 'fit-content',
                          }}
                        >
                          <Typography variant="body2" fontWeight={700} sx={{ color: themeAccent }}>
                            {publicUrl}
                          </Typography>
                          <QrCodeButton path={publicUrl} />
                        </Stack>
                      )}
                    </CardContent>
                    <CardActions sx={{ p: 2, pt: 1, gap: 1.2 }}>
                      {primarySite ? (
                        <>
                          <Button
                            component={Link}
                            href={`/preview/${purchase.theme.slug}?websiteId=${primarySite.id}`}
                            variant="outlined"
                            startIcon={<VisibilityIcon />}
                            sx={{ flex: 1, borderRadius: 2.5, fontWeight: 700 }}
                          >
                            Preview
                          </Button>
                          {primarySite.status === 'PUBLISHED' && publicUrl && (
                            <Button
                              component={Link}
                              href={publicUrl}
                              target="_blank"
                              variant="contained"
                              sx={{ flex: 1, bgcolor: themeAccent, borderRadius: 2.5, fontWeight: 700 }}
                              startIcon={<LaunchIcon />}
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
              <Card
                sx={{
                  borderRadius: 3.5,
                  border: `1px solid ${isBarbie ? 'rgba(216,27,96,0.12)' : 'rgba(46,125,50,0.12)'}`,
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: isBarbie
                      ? '0 10px 24px rgba(216, 27, 96, 0.12)'
                      : '0 10px 24px rgba(46, 125, 50, 0.12)',
                  },
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body2" color="text.secondary" fontWeight={600}>
                        {stat.label}
                      </Typography>
                      <Typography variant="h4" fontWeight={800} mt={0.5} sx={{ color: 'text.primary' }}>
                        {stat.value}
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: isBarbie ? 'rgba(216,27,96,0.12)' : 'rgba(46,125,50,0.12)',
                        color: themeAccent,
                        width: 52,
                        height: 52,
                      }}
                    >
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

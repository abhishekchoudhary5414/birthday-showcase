import React from 'react';
import { redirect } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Grid2 as Grid,
  Chip,
  Avatar,
} from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PeopleIcon from '@mui/icons-material/People';
import PublicIcon from '@mui/icons-material/Public';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SuperAdminShell } from '@/components/superadmin/SuperAdminShell';
import { EnquiriesTableClient } from '@/components/superadmin/EnquiriesTableClient';
import { PurchasesTableClient } from '@/components/superadmin/PurchasesTableClient';
import { SuperAdminCharts } from '@/components/superadmin/SuperAdminCharts';

export default async function SuperAdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'SUPER_ADMIN') {
    redirect('/superadmin/login');
  }

  const [purchases, totalCustomers, websites, enquiryLogs] = await Promise.all([
    prisma.themePurchase.findMany({
      include: {
        user: true,
        theme: true,
        order: true,
      },
      orderBy: { purchasedAt: 'desc' },
    }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.website.findMany({
      include: { theme: true, user: true },
      orderBy: { updatedAt: 'desc' },
      take: 10,
    }),
    prisma.activityLog.findMany({
      where: { action: 'ENQUIRY' },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  ]);
  const totalWebsites = websites.length;

  const totalInr =
    purchases
      .filter((p) => p.order?.currency === 'INR')
      .reduce((sum, p) => sum + (p.order?.amount || 0), 0) / 100;

  const revenueByDate = new Map<string, { revenue: number; purchases: number }>();
  const themeCounts = new Map<string, number>();

  for (const p of [...purchases].reverse()) {
    const label = new Date(p.purchasedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    const prev = revenueByDate.get(label) || { revenue: 0, purchases: 0 };
    const inr = p.order?.currency === 'INR' ? (p.order?.amount || 0) / 100 : 0;
    revenueByDate.set(label, { revenue: prev.revenue + inr, purchases: prev.purchases + 1 });

    const themeName = p.theme?.name || 'Other';
    themeCounts.set(themeName, (themeCounts.get(themeName) || 0) + 1);
  }

  const revenueSeries = Array.from(revenueByDate.entries()).map(([date, val]) => ({
    date,
    revenue: val.revenue,
    purchases: val.purchases,
  }));
  const themeBreakdown = Array.from(themeCounts.entries()).map(([theme, count]) => ({
    theme,
    count,
  }));

  const stats = [
    { label: 'Total Purchases', value: purchases.length, icon: <ReceiptLongIcon />, color: '#4f46e5' },
    { label: 'Total Revenue (INR)', value: `₹${totalInr}`, icon: <CurrencyRupeeIcon />, color: '#059669' },
    { label: 'Total Customers', value: totalCustomers, icon: <PeopleIcon />, color: '#0284c7' },
    { label: 'Total Websites', value: totalWebsites, icon: <PublicIcon />, color: '#d97706' },
  ];

  const purchasesSection = (
    <Stack spacing={3}>
      <Card
        sx={{
          borderRadius: 3.5,
          background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)',
          border: '1px solid #e0e7ff',
          boxShadow: 'none',
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Chip size="small" label="SUPER ADMIN CONSOLE" sx={{ bgcolor: '#4f46e5', color: '#fff', fontWeight: 800, mb: 1 }} />
          <Typography variant="h5" fontWeight={800} color="#0f172a">
            All Purchase Details
          </Typography>
          <Typography variant="body2" color="#475569" mt={0.5}>
            Track all theme purchases, customer websites, and payment statuses.
          </Typography>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        {stats.map((s) => (
          <Grid key={s.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ borderRadius: 3.5 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      {s.label}
                    </Typography>
                    <Typography variant="h4" fontWeight={800} mt={0.5} sx={{ color: s.color }}>
                      {s.value}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: `${s.color}18`, color: s.color, width: 48, height: 48 }}>
                    {s.icon}
                  </Avatar>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ borderRadius: 3.5 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={800} mb={2}>
            Purchase History ({purchases.length})
          </Typography>
          {purchases.length === 0 ? (
            <Typography variant="body2" color="text.secondary" py={4} textAlign="center">
              No theme purchases recorded yet.
            </Typography>
          ) : (
            <PurchasesTableClient
              purchases={purchases.map((p) => ({
                id: p.id,
                customerName: p.user.name,
                customerEmail: p.user.email,
                customerSlug: p.user.customerSlug,
                themeName: p.theme.name,
                themeSlug: p.theme.slug,
                gateway: p.order?.provider || '—',
                amount: p.order
                  ? `${p.order.currency === 'USD' ? '$' : '₹'}${(p.order.amount / 100).toFixed(0)}`
                  : '—',
                status: p.order?.status || 'PAID',
                purchasedAt: p.purchasedAt.toISOString(),
              }))}
            />
          )}
        </CardContent>
      </Card>
    </Stack>
  );

  const themeStats = [
    {
      label: 'Total Theme Purchases',
      value: purchases.length,
      color: '#4f46e5',
      bg: '#eef2ff',
    },
    {
      label: 'Panda Theme Sold',
      value: purchases.filter((p) => !/barbie|princess/i.test(p.theme.slug)).length,
      color: '#2e7d32',
      bg: '#f3f8f2',
    },
    {
      label: 'Barbie Theme Sold',
      value: purchases.filter((p) => /barbie|princess/i.test(p.theme.slug)).length,
      color: '#d81b60',
      bg: '#fff5f8',
    },
  ];

  const themesSection = (
    <Stack spacing={3}>
      <Grid container spacing={2.5}>
        {themeStats.map((s) => (
          <Grid key={s.label} size={{ xs: 12, sm: 4 }}>
            <Card sx={{ borderRadius: 3.5 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  {s.label}
                </Typography>
                <Typography variant="h4" fontWeight={800} mt={0.5} sx={{ color: s.color }}>
                  {s.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ borderRadius: 3.5 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={800} mb={2}>
            Theme Breakdown
          </Typography>
          <Stack spacing={1.5}>
            {[
              {
                label: '🐼 Panda Birthday Theme',
                count: purchases.filter((p) => !/barbie|princess/i.test(p.theme.slug)).length,
                color: '#2e7d32',
                bg: '#f3f8f2',
              },
              {
                label: '👑 Barbie & Royal Princess Theme',
                count: purchases.filter((p) => /barbie|princess/i.test(p.theme.slug)).length,
                color: '#d81b60',
                bg: '#fff5f8',
              },
            ].map((t) => (
              <Box
                key={t.label}
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  bgcolor: t.bg,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Typography variant="body2" fontWeight={700} color={t.color}>
                  {t.label}
                </Typography>
                <Chip size="small" label={`${t.count} sold`} sx={{ bgcolor: '#fff', color: t.color, fontWeight: 800 }} />
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );

  const websitesSection = (
    <Card sx={{ borderRadius: 3.5 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={800} mb={2}>
          Customer Websites ({websites.length})
        </Typography>
        <Stack spacing={1.2}>
          {websites.map((w) => (
            <Box
              key={w.id}
              sx={{
                p: 1.5,
                borderRadius: 2,
                border: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" fontWeight={700} noWrap>
                  {w.title}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {w.user.email} • {w.viewCount} views
                </Typography>
              </Box>
              <Chip size="small" label={w.status} color={w.status === 'PUBLISHED' ? 'success' : 'default'} />
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );

  const enquiryStats = [
    {
      label: 'Total Enquiries',
      value: enquiryLogs.length,
      color: '#4f46e5',
      bg: '#eef2ff',
    },
    {
      label: 'With Email',
      value: enquiryLogs.filter((e) => String(((e.details as Record<string, unknown>) || {}).email || '').trim()).length,
      color: '#059669',
      bg: '#ecfdf5',
    },
    {
      label: 'With Phone',
      value: enquiryLogs.filter((e) => String(((e.details as Record<string, unknown>) || {}).phone || '').trim()).length,
      color: '#0284c7',
      bg: '#eff6ff',
    },
  ];

  const enquiriesSection = (
    <Stack spacing={3}>
      <Grid container spacing={2.5}>
        {enquiryStats.map((s) => (
          <Grid key={s.label} size={{ xs: 12, sm: 4 }}>
            <Card sx={{ borderRadius: 3.5 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  {s.label}
                </Typography>
                <Typography variant="h4" fontWeight={800} mt={0.5} sx={{ color: s.color }}>
                  {s.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ borderRadius: 3.5 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={800} mb={2}>
            Enquiries &amp; Contact Leads ({enquiryLogs.length})
          </Typography>
          <EnquiriesTableClient
            enquiries={enquiryLogs.map((e) => {
              const m = (e.details as Record<string, unknown>) || {};
              return {
                id: e.id,
                name: String(m.name || ''),
                email: String(m.email || ''),
                phone: String(m.phone || ''),
                message: String(m.message || ''),
                createdAt: e.createdAt.toISOString(),
              };
            })}
          />
        </CardContent>
      </Card>
    </Stack>
  );

  return (
    <SuperAdminShell
      userName={user.name}
      userEmail={user.email}
      purchasesSection={purchasesSection}
      themesSection={themesSection}
      websitesSection={websitesSection}
      enquiriesSection={enquiriesSection}
    />
  );
}

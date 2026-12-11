import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SuperAdminShell } from '@/components/superadmin/SuperAdminShell';
import { PurchasesSection } from '@/components/superadmin/sections/PurchasesSection';
import { ThemesSection } from '@/components/superadmin/sections/ThemesSection';
import { WebsitesSection } from '@/components/superadmin/sections/WebsitesSection';
import { EnquiriesSection } from '@/components/superadmin/sections/EnquiriesSection';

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

  const totalInr =
    purchases
      .filter((p) => p.order?.currency === 'INR')
      .reduce((sum, p) => sum + (p.order?.amount || 0), 0) / 100;

  const purchaseRows = purchases.map((p) => ({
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
  }));

  const pandaCount = purchases.filter((p) => !/barbie|princess/i.test(p.theme.slug)).length;
  const barbieCount = purchases.filter((p) => /barbie|princess/i.test(p.theme.slug)).length;

  const websiteRows = websites.map((w) => ({
    id: w.id,
    title: w.title,
    userEmail: w.user.email,
    viewCount: w.viewCount,
    status: w.status,
  }));

  const enquiryRows = enquiryLogs.map((e) => {
    const m = (e.details as Record<string, unknown>) || {};
    return {
      id: e.id,
      name: String(m.name || ''),
      email: String(m.email || ''),
      phone: String(m.phone || ''),
      message: String(m.message || ''),
      status: String(m.status || 'NEW'),
      createdAt: e.createdAt.toISOString(),
    };
  });

  const withEmailCount = enquiryRows.filter((e) => e.email.trim()).length;
  const withPhoneCount = enquiryRows.filter((e) => e.phone.trim()).length;

  return (
    <SuperAdminShell
      userName={user.name}
      userEmail={user.email}
      purchasesSection={
        <PurchasesSection
          purchases={purchaseRows}
          totalInr={totalInr}
          totalCustomers={totalCustomers}
          totalWebsites={websites.length}
        />
      }
      themesSection={
        <ThemesSection
          totalPurchases={purchases.length}
          pandaCount={pandaCount}
          barbieCount={barbieCount}
        />
      }
      websitesSection={<WebsitesSection websites={websiteRows} />}
      enquiriesSection={
        <EnquiriesSection
          enquiries={enquiryRows}
          withEmailCount={withEmailCount}
          withPhoneCount={withPhoneCount}
        />
      }
    />
  );
}

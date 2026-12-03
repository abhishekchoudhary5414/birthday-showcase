import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const purchaseId = typeof body?.purchaseId === 'string' ? body.purchaseId : '';
  if (!purchaseId) {
    return NextResponse.json({ error: 'purchaseId is required' }, { status: 400 });
  }

  const purchase = await prisma.themePurchase.findUnique({
    where: { id: purchaseId },
    include: { order: true },
  });

  if (!purchase) {
    return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });
  }

  if (purchase.orderId) {
    await prisma.order.update({
      where: { id: purchase.orderId },
      data: { status: 'REFUNDED' },
    });
  }

  return NextResponse.json({ ok: true, status: 'REFUNDED' });
}

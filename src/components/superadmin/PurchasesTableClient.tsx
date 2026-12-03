'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { DataTableControls } from '@/components/admin/DataTableControls';

export interface PurchaseRow {
  id: string;
  customerName: string;
  customerEmail: string;
  customerSlug: string | null;
  themeName: string;
  themeSlug: string;
  gateway: string;
  amount: string;
  status: string;
  purchasedAt: string;
}

export function PurchasesTableClient({ purchases }: { purchases: PurchaseRow[] }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [refundingId, setRefundingId] = useState<string | null>(null);
  const [refundedIds, setRefundedIds] = useState<Record<string, boolean>>({});

  const handleRefund = async (purchaseId: string) => {
    setRefundingId(purchaseId);
    try {
      const res = await fetch('/api/superadmin/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ purchaseId }),
      });
      if (res.ok) {
        setRefundedIds((prev) => ({ ...prev, [purchaseId]: true }));
      }
    } finally {
      setRefundingId(null);
    }
  };

  const paged =
    pageSize === -1
      ? purchases
      : purchases.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      {purchases.length === 0 ? (
        <Typography variant="body2" color="text.secondary" py={4} textAlign="center">
          No theme purchases recorded yet.
        </Typography>
      ) : (
        <Box sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sl No</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Theme</TableCell>
                <TableCell>Gateway</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Customer Slug</TableCell>
                <TableCell>Purchased Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.map((p, idx) => (
                <TableRow key={p.id} hover>
                  <TableCell>{pageSize === -1 ? idx + 1 : (page - 1) * pageSize + idx + 1}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{p.customerName}</TableCell>
                  <TableCell>{p.customerEmail}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={p.themeName}
                      color={/barbie|princess/i.test(p.themeSlug) ? 'secondary' : 'success'}
                      variant="outlined"
                      sx={{ fontWeight: 700 }}
                    />
                  </TableCell>
                  <TableCell>{p.gateway}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{p.amount}</TableCell>
                  <TableCell>
                    <Chip size="small" label={p.status} color="success" />
                  </TableCell>
                  <TableCell>
                    {p.customerSlug ? (
                      <Link
                        href={`/${p.customerSlug}/${p.themeSlug}`}
                        target="_blank"
                        style={{ color: '#4f46e5', fontWeight: 600 }}
                      >
                        /{p.customerSlug}/{p.themeSlug}
                      </Link>
                    ) : '—'}
                  </TableCell>
                  <TableCell>{new Date(p.purchasedAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {purchases.length > 0 && (
        <DataTableControls
          totalItems={purchases.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </>
  );
}

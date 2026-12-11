'use client';

import React, { useState } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Stack,
  IconButton,
} from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import {
  DataTableControls,
  TableSearchExportBar,
} from '@/components/admin/DataTableControls';

export interface EnquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status?: string;
  createdAt: string;
}

const STATUS_OPTIONS = ['NEW', 'CONTACTED', 'CONVERTED', 'CLOSED'] as const;

export function EnquiriesTableClient({ enquiries }: { enquiries: EnquiryRow[] }) {
  const [statuses, setStatuses] = useState<Record<string, string>>({});

  const handleStatusChange = async (id: string, nextStatus: string) => {
    setStatuses((prev) => ({ ...prev, [id]: nextStatus }));
    await fetch('/api/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: nextStatus }),
    }).catch(() => {});
  };
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const filtered = enquiries.filter((e) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.phone.toLowerCase().includes(q) ||
      e.message.toLowerCase().includes(q)
    );
  });

  const paged =
    pageSize === -1
      ? filtered
      : filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <TableSearchExportBar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        placeholder="Search by name, email, phone..."
        exportFileName="superadmin-enquiries"
        exportHeaders={['Sl No', 'Name', 'Email', 'Phone', 'Message', 'Date']}
        exportRows={filtered.map((e, i) => [
          i + 1,
          e.name,
          e.email,
          e.phone,
          e.message,
          new Date(e.createdAt).toLocaleDateString(),
        ])}
      />

      {filtered.length === 0 ? (
        <Typography variant="body2" color="text.secondary" py={3} textAlign="center">
          No enquiries found.
        </Typography>
      ) : (
        <Box sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sl No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Message</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.map((e) => (
                <TableRow key={e.id} hover>
                  <TableCell>{filtered.indexOf(e) + 1}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{e.name || '—'}</TableCell>
                  <TableCell>{e.email || '—'}</TableCell>
                  <TableCell>{e.phone ? (e.phone.trim().startsWith('+') ? e.phone : `+91 ${e.phone}`) : '—'}</TableCell>
                  <TableCell>{e.message || '—'}</TableCell>
                  <TableCell>
                    <select
                      value={statuses[e.id] ?? e.status ?? 'NEW'}
                      onChange={(ev) => handleStatusChange(e.id, ev.target.value)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        backgroundColor: '#fff',
                        color: '#0f172a',
                        cursor: 'pointer',
                      }}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>{new Date(e.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      {e.phone && (
                        <IconButton size="small" color="primary" href={`tel:${e.phone}`} title="Call">
                          <PhoneIcon fontSize="small" />
                        </IconButton>
                      )}
                      {e.email && (
                        <IconButton size="small" color="secondary" href={`mailto:${e.email}`} title="Send Email">
                          <EmailOutlinedIcon fontSize="small" />
                        </IconButton>
                      )}
                      {e.phone && (
                        <IconButton
                          size="small"
                          color="success"
                          href={`https://wa.me/${e.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          title="WhatsApp"
                        >
                          <WhatsAppIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {filtered.length > 0 && (
        <DataTableControls
          totalItems={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      )}
    </>
  );
}

'use client';

import React from 'react';
import {
  Box,
  Stack,
  Typography,
  Select,
  MenuItem,
  Button,
  Pagination,
  FormControl,
  TextField,
  InputAdornment,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import SearchIcon from '@mui/icons-material/Search';

export type PageSizeOption = 10 | 20 | 30 | 'all';

interface ExportProps {
  search: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  placeholder?: string;
  exportFileName: string;
  exportHeaders: string[];
  exportRows: (string | number)[][];
}

export function TableSearchExportBar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search by name, phone, or email...',
  placeholder,
  exportFileName,
  exportHeaders,
  exportRows,
}: ExportProps) {
  const triggerDownload = (content: string, mime: string, ext: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exportFileName}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsv = () => {
    const escape = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      exportHeaders.map(escape).join(','),
      ...exportRows.map((r) => r.map(escape).join(',')),
    ];
    triggerDownload(lines.join('\n'), 'text/csv;charset=utf-8;', 'csv');
  };

  const handleXlsx = () => {
    const rowsHtml = [
      `<tr>${exportHeaders.map((h) => `<th>${h}</th>`).join('')}</tr>`,
      ...exportRows.map((r) => `<tr>${r.map((c) => `<td>${c ?? ''}</td>`).join('')}</tr>`),
    ].join('');
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><body><table>${rowsHtml}</table></body></html>`;
    triggerDownload(html, 'application/vnd.ms-excel', 'xls');
  };

  const handleDocx = () => {
    const rowsHtml = [
      `<tr>${exportHeaders.map((h) => `<th style="border:1px solid #ccc;padding:6px;">${h}</th>`).join('')}</tr>`,
      ...exportRows.map(
        (r) =>
          `<tr>${r.map((c) => `<td style="border:1px solid #ccc;padding:6px;">${c ?? ''}</td>`).join('')}</tr>`
      ),
    ].join('');
    const html = `<html><body><h2>${exportFileName}</h2><table style="border-collapse:collapse;width:100%;">${rowsHtml}</table></body></html>`;
    triggerDownload(html, 'application/msword', 'doc');
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'stretch', sm: 'center' }}
      spacing={2}
      mb={2}
    >
      <TextField
        size="small"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={placeholder || searchPlaceholder || 'Search by name, phone, or email...'}
        sx={{ minWidth: { xs: '100%', sm: 280 } }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" color="action" />
            </InputAdornment>
          ),
        }}
      />
      <Stack direction="row" spacing={1} flexWrap="wrap">
        <Button size="small" variant="outlined" startIcon={<DownloadIcon />} onClick={handleCsv}>
          CSV
        </Button>
        <Button size="small" variant="outlined" startIcon={<DownloadIcon />} onClick={handleXlsx}>
          XLSX
        </Button>
        <Button size="small" variant="outlined" startIcon={<DownloadIcon />} onClick={handleDocx}>
          DOCX
        </Button>
      </Stack>
    </Stack>
  );
}

interface DataTableControlsProps {
  totalItems: number;
  page: number;
  pageSize: number; // -1 means All
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  exportFileName?: string;
  exportHeaders?: string[];
  exportRows?: (string | number)[][];
}

export function DataTableControls({
  totalItems,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: DataTableControlsProps) {
  const effectiveSize = pageSize === -1 ? Math.max(totalItems, 1) : pageSize;
  const totalPages = Math.max(1, Math.ceil(totalItems / effectiveSize));

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      spacing={2}
      mt={2}
      pt={2}
      sx={{ borderTop: '1px solid var(--border)' }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Typography variant="body2" color="text.secondary">
          Rows:
        </Typography>
        <FormControl size="small">
          <Select
            value={pageSize}
            onChange={(e) => {
              onPageSizeChange(Number(e.target.value));
              onPageChange(1);
            }}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={20}>20</MenuItem>
            <MenuItem value={30}>30</MenuItem>
            <MenuItem value={-1}>All</MenuItem>
          </Select>
        </FormControl>
        <Typography variant="body2" color="text.secondary">
          Total: {totalItems}
        </Typography>
      </Stack>

      {pageSize !== -1 && totalPages > 1 && (
        <Box>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, p) => onPageChange(p)}
            size="small"
            color="primary"
          />
        </Box>
      )}
    </Stack>
  );
}

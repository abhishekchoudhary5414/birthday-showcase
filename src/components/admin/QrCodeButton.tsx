'use client';

import React, { useState } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Stack,
  Box,
  IconButton,
  Tooltip,
} from '@mui/material';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';

export function QrCodeButton({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const fullUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${path}` : path;
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    fullUrl
  )}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Tooltip title="Copy Website URL">
        <IconButton size="small" onClick={handleCopy} color={copied ? 'success' : 'default'}>
          {copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
        </IconButton>
      </Tooltip>
      <Tooltip title="Generate QR Code">
        <IconButton size="small" onClick={() => setOpen(true)} color="primary">
          <QrCode2Icon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Website QR Code</DialogTitle>
        <DialogContent>
          <Stack spacing={2} alignItems="center" py={1}>
            <Box
              component="img"
              src={qrSrc}
              alt="Website QR Code"
              sx={{ width: 220, height: 220, borderRadius: 2, border: '1px solid var(--border)' }}
            />
            <Typography variant="body2" color="text.secondary" textAlign="center">
              {fullUrl}
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Close</Button>
          <Button
            component="a"
            href={qrSrc}
            download="birthday-website-qr.png"
            target="_blank"
            variant="contained"
          >
            Download QR
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

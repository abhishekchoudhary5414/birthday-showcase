'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  Alert,
  Tooltip,
  IconButton,
  MenuItem,
} from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import CelebrationIcon from '@mui/icons-material/Celebration';
import CloseIcon from '@mui/icons-material/Close';

const COUNTRY_CODES = [
  { code: '+91', label: '🇮🇳 +91 (India)' },
  { code: '+1', label: '🇺🇸 +1 (US/Canada)' },
  { code: '+44', label: '🇬🇧 +44 (UK)' },
  { code: '+971', label: '🇦🇪 +971 (UAE)' },
  { code: '+61', label: '🇦🇺 +61 (Australia)' },
  { code: '+65', label: '🇸🇬 +65 (Singapore)' },
  { code: '+49', label: '🇩🇪 +49 (Germany)' },
  { code: '+33', label: '🇫🇷 +33 (France)' },
  { code: '+81', label: '🇯🇵 +81 (Japan)' },
  { code: '+966', label: '🇸🇦 +966 (Saudi Arabia)' },
];

export function MarketingFloatingWidgets() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 2000);
    return () => clearTimeout(timer);
  }, []);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, message, source: 'enquiry_popup' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit enquiry');
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Bottom-Right Floating Buttons */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          zIndex: 1300,
        }}
      >
        <Tooltip title="Quick Enquiry" placement="left">
          <Fab
            color="primary"
            aria-label="Enquiry"
            onClick={() => {
              setSent(false);
              setOpen(true);
            }}
            sx={{ bgcolor: '#4f46e5', '&:hover': { bgcolor: '#4338ca' } }}
          >
            <SupportAgentIcon />
          </Fab>
        </Tooltip>
        <Tooltip title="Chat on WhatsApp" placement="left">
          <Fab
            aria-label="WhatsApp"
            href="https://wa.me/919264248504?text=Hi!%20I%20would%20like%20to%20know%20more%20about%20BirthdayShowcase%20themes."
            target="_blank"
            rel="noopener noreferrer"
            sx={{ bgcolor: '#25D366', color: '#ffffff', '&:hover': { bgcolor: '#1ebe5d' } }}
          >
            <WhatsAppIcon />
          </Fab>
        </Tooltip>
      </Box>

      {/* Enquiry Popup */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 4, overflow: 'hidden' } }}>
        <DialogTitle
          sx={{
            background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
            color: '#ffffff',
            fontWeight: 800,
            py: 2.2,
            px: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>🎉 Plan Your Birthday Website</span>
          <IconButton
            aria-label="Close"
            onClick={() => setOpen(false)}
            size="small"
            sx={{ color: '#ffffff' }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ p: 3 }}>
            <Stack spacing={2}>
              {sent && (
                <Alert severity="success">
                  Thank you! Your enquiry has been saved. Our team will reach out shortly.
                </Alert>
              )}
              {error && <Alert severity="error">{error}</Alert>}
              <TextField label="Your Name *" value={name} onChange={(e) => setName(e.target.value)} required fullWidth size="small" />
              <TextField label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth size="small" />
              <Stack direction="row" spacing={1}>
                <TextField
                  select
                  label="Code"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  size="small"
                  sx={{ minWidth: 115 }}
                >
                  {COUNTRY_CODES.map((c) => (
                    <MenuItem key={c.code} value={c.code}>{c.label}</MenuItem>
                  ))}
                </TextField>
                <TextField label="Phone / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} fullWidth size="small" />
              </Stack>
              <TextField
                label="Message / Enquiry *"
                multiline
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setOpen(false)} color="inherit">
              Close
            </Button>
            <Button type="submit" variant="contained" disabled={submitting} sx={{ bgcolor: '#4f46e5', fontWeight: 700, borderRadius: 2 }}>
              {submitting ? 'Sending...' : 'Submit Enquiry'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}

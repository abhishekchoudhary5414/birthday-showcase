'use client';

import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Stack,
  Alert,
  Grid2 as Grid,
  MenuItem,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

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

export function ContactEnquirySection() {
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
    setSent(false);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone: phone.trim() ? `${countryCode} ${phone.trim()}` : '',
          message,
          source: 'contact_section',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit');
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box id="contact" sx={{ py: { xs: 7, md: 9 }, background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)' }}>
      <Container maxWidth="md">
        <Card sx={{ borderRadius: 4, overflow: 'hidden', border: '1px solid #e0e7ff', boxShadow: '0 20px 44px rgba(79,70,229,0.08)' }}>
          <Box sx={{ background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)', color: '#ffffff', py: 3, px: { xs: 3, md: 4.5 }, textAlign: 'center' }}>
            <SupportAgentIcon sx={{ fontSize: 36, mb: 0.5, opacity: 0.95 }} />
            <Typography variant="h4" fontWeight={800} gutterBottom>
              Have Questions? Contact Us
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)' }}>
              Send us an enquiry about custom birthday themes, pricing, or setup — we&apos;ll reply right away.
            </Typography>
          </Box>
          <CardContent sx={{ p: { xs: 3, md: 4.5 } }}>
            {sent && (
              <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
                Thank you! Your message has been received.
              </Alert>
            )}
            {error && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                {error}
              </Alert>
            )}
            <form onSubmit={handleSubmit}>
              <Stack spacing={2.2}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField label="Your Name" value={name} onChange={(e) => setName(e.target.value)} required fullWidth size="small" />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth size="small" />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Stack direction="row" spacing={1}>
                      <TextField
                        select
                        label="Code"
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        size="small"
                        sx={{ minWidth: 110 }}
                      >
                        {COUNTRY_CODES.map((c) => (
                          <MenuItem key={c.code} value={c.code}>{c.label}</MenuItem>
                        ))}
                      </TextField>
                      <TextField label="Phone / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} fullWidth size="small" />
                    </Stack>
                  </Grid>
                </Grid>
                <TextField
                  label="Your Message"
                  multiline
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  fullWidth
                />
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={submitting}
                  startIcon={<SendIcon />}
                  sx={{ alignSelf: 'center', background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)', borderRadius: 2.5, px: 4, fontWeight: 700 }}
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </Button>
              </Stack>
            </form>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}

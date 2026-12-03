'use client';

import React, { useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Stack,
  IconButton,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import CloseIcon from '@mui/icons-material/Close';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PlaceIcon from '@mui/icons-material/Place';
import { toPng } from 'html-to-image';

interface PrincessECardProps {
  open: boolean;
  onClose: () => void;
  guestName: string;
  childName: string;
  age: number;
  eventDate: string;
  eventTime: string;
  venueName: string;
  childPhotoUrl?: string;
  mode?: 'invite' | 'thankyou';
}

export function PrincessECardModal({
  open,
  onClose,
  guestName,
  childName,
  age,
  eventDate,
  eventTime,
  venueName,
  childPhotoUrl,
  mode = 'invite',
}: PrincessECardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const formattedDate = (() => {
    const d = new Date(`${eventDate}T00:00:00`);
    return Number.isNaN(d.getTime())
      ? eventDate
      : d.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        });
  })();

  const formattedTime = (() => {
    const [h, m] = eventTime.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return eventTime;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${ampm}`;
  })();

  const handleDownload = async () => {
    if (!cardRef.current) return;
    const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${guestName.replace(/\s+/g, '-')}-princess-invite.png`;
    a.click();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Princess Royal E-Card
        <IconButton
          onClick={onClose}
          size="small"
          aria-label="Close"
          sx={{ bgcolor: 'error.main', color: '#ffffff', '&:hover': { bgcolor: 'error.dark' } }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Box
          ref={cardRef}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            p: 3.5,
            borderRadius: 3,
            textAlign: 'center',
            background: 'linear-gradient(145deg, #fdf2f8 0%, #fce7f3 55%, #fef3c7 100%)',
            border: '2px solid #d4af37',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'url(/fairy-castle.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.16,
              pointerEvents: 'none',
            }}
          />
          <Stack direction="row" justifyContent="center" alignItems="center" spacing={1.5} mb={2}>
            <Box
              component="img"
              src="/aurora-full.png"
              alt="Princess Aurora"
              sx={{ width: 58, height: 68, objectFit: 'contain' }}
            />
            <Box
              component="img"
              src={childPhotoUrl || '/princess-aurelia.jpg'}
              alt={childName}
              sx={{
                width: 82,
                height: 82,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid #d4af37',
                boxShadow: '0 4px 14px rgba(212, 175, 55, 0.35)',
              }}
            />
            <Box
              component="img"
              src="/cinderella-full.png"
              alt="Princess Cinderella"
              sx={{ width: 58, height: 68, objectFit: 'contain' }}
            />
          </Stack>

          <Typography
            variant="subtitle1"
            sx={{ color: '#6b1d3a', fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic', fontWeight: 600 }}
          >
            {mode === 'thankyou' ? 'With Royal Gratitude, Thank You' : 'By Royal Decree, You Are Invited to'}
          </Typography>
          <Typography
            variant="h4"
            sx={{
              color: '#7a0e36',
              fontFamily: '"Brush Script MT", "Segoe Script", Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 700,
              lineHeight: 1.1,
              mt: 0.5,
            }}
          >
            {childName}&apos;s {age}
            {age === 1 ? 'st' : age === 2 ? 'nd' : age === 3 ? 'rd' : 'th'} Royal
          </Typography>
          <Typography
            variant="h3"
            sx={{
              color: '#c68b1f',
              fontFamily: '"Brush Script MT", "Segoe Script", Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 700,
              lineHeight: 1.05,
              mb: 1.5,
            }}
          >
            Birthday
          </Typography>

          <Typography variant="caption" sx={{ color: '#7a0e36', letterSpacing: 2.5, fontWeight: 700, fontFamily: 'Georgia, serif' }}>
            HONORED GUEST
          </Typography>
          <Typography variant="h6" fontWeight={800} sx={{ color: '#6b0f32', fontFamily: 'Georgia, "Times New Roman", serif', mb: 1.5 }}>
            {guestName}
          </Typography>

          <Typography variant="body2" sx={{ color: '#6b1d3a', fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic', mb: 2 }}>
            {mode === 'thankyou'
              ? `Thank you for gracing ${childName}'s royal celebration with your presence and blessings!`
              : `Join us for an enchanting evening of royal elegance, music, and fairytale magic!`}
          </Typography>

          <Box
            sx={{
              bgcolor: 'rgba(255,255,255,0.95)',
              borderRadius: 3,
              p: 2.2,
              textAlign: 'left',
              border: '1.5px solid #d4af37',
              boxShadow: '0 6px 20px rgba(212, 175, 55, 0.16)',
              mb: 2.5,
            }}
          >
            <Stack spacing={1.2}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <CalendarTodayIcon fontSize="small" sx={{ color: '#be185d' }} />
                <Typography variant="body2" fontWeight={600} color="#4a044e">{formattedDate}</Typography>
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <AccessTimeIcon fontSize="small" sx={{ color: '#be185d' }} />
                <Typography variant="body2" fontWeight={600} color="#4a044e">{formattedTime}</Typography>
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <PlaceIcon fontSize="small" sx={{ color: '#be185d' }} />
                <Typography variant="body2" fontWeight={600} color="#4a044e">{venueName}</Typography>
              </Stack>
            </Stack>
          </Box>

          <Box
            sx={{
              display: 'inline-block',
              px: 3.5,
              py: 1,
              borderRadius: '999px',
              background: 'linear-gradient(135deg, #881337 0%, #9f1239 50%, #881337 100%)',
              border: '1.5px solid #d4af37',
              boxShadow: '0 6px 16px rgba(136, 19, 55, 0.28)',
              mt: 0.5,
            }}
          >
            <Typography variant="subtitle2" sx={{ color: '#fff8e7', fontStyle: 'italic', fontWeight: 700, letterSpacing: 0.4 }}>
              Warmly, {childName} &amp; Royal Family
            </Typography>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" color="secondary" startIcon={<DownloadIcon />} onClick={handleDownload}>
          Download E-Card
        </Button>
      </DialogActions>
    </Dialog>
  );
}

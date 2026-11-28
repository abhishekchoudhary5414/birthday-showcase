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
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PlaceIcon from '@mui/icons-material/Place';
import { toPng } from 'html-to-image';
import { PartyPanda, BambooStalkDecoration } from '@/themes/panda/components/PandaIllustrations';

interface PandaECardProps {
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

export function PandaECardModal({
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
}: PandaECardProps) {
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
    a.download = `${guestName.replace(/\s+/g, '-')}-panda-invite.png`;
    a.click();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Panda Invitation E-Card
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
            backgroundColor: '#f7f2e7',
            backgroundImage: 'url(/themes/panda/images/card-bg-paws.jpg)',
            backgroundSize: 'cover',
            border: '2px solid #d4c4a8',
          }}
        >
          {/* Left & Right Bamboo Stalks */}
          <Box
            aria-hidden="true"
            sx={{ position: 'absolute', left: 2, top: 36, bottom: 36, pointerEvents: 'none', opacity: 0.35 }}
          >
            <BambooStalkDecoration />
          </Box>
          <Box
            aria-hidden="true"
            sx={{ position: 'absolute', right: 2, top: 36, bottom: 36, pointerEvents: 'none', opacity: 0.35, transform: 'scaleX(-1)' }}
          >
            <BambooStalkDecoration />
          </Box>

          <Stack direction="row" justifyContent="center" alignItems="center" spacing={1.5} mb={2}>
            <Box sx={{ width: 64, height: 64, flexShrink: 0, overflow: 'hidden', '& svg': { width: '100%', height: '100%', display: 'block' } }}>
              <PartyPanda />
            </Box>
            <Box
              component="img"
              src={childPhotoUrl || '/themes/panda/images/card-bg-panda.png'}
              alt={childName}
              sx={{
                width: 78,
                height: 78,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid #d4af37',
                flexShrink: 0,
              }}
            />
            <Box sx={{ width: 64, height: 64, flexShrink: 0, overflow: 'hidden', transform: 'scaleX(-1)', '& svg': { width: '100%', height: '100%', display: 'block' } }}>
              <PartyPanda />
            </Box>
          </Stack>

          <Typography variant="subtitle1" sx={{ color: '#5a7d4c', fontStyle: 'italic', fontWeight: 600 }}>
            {mode === 'thankyou' ? 'With Heartfelt Gratitude' : 'You Are Invited to'}
          </Typography>
          <Typography variant="h5" fontWeight={800} sx={{ color: '#2b4528', mb: 1.5 }}>
            {mode === 'thankyou' ? (
              <>
                Thank You for{' '}
                <span style={{ color: '#c4963c' }}>Celebrating!</span>
              </>
            ) : (
              <>
                {childName}&apos;s {age}
                {age === 1 ? 'st' : age === 2 ? 'nd' : age === 3 ? 'rd' : 'th'} Birthday{' '}
                <span style={{ color: '#c4963c' }}>Party</span>
              </>
            )}
          </Typography>

          <Typography variant="caption" sx={{ color: '#8a6d3b', letterSpacing: 1.5, fontWeight: 700 }}>
            {mode === 'thankyou' ? 'BELOVED GUEST' : 'INVITED GUEST'}
          </Typography>
          <Typography variant="h6" fontWeight={800} sx={{ color: '#1f2937', mb: 1.5 }}>
            {guestName}
          </Typography>

          <Typography variant="body2" sx={{ color: '#4b5563', mb: 2 }}>
            {mode === 'thankyou'
              ? `Thank you for joining us to celebrate ${childName}'s ${age}${
                  age === 1 ? 'st' : age === 2 ? 'nd' : age === 3 ? 'rd' : 'th'
                } birthday! Your presence, warm wishes, and love made this bamboo celebration truly unforgettable.`
              : `Please join us for a fun afternoon celebrating ${childName}'s birthday with family, friends, and treats!`}
          </Typography>

          {mode === 'thankyou' ? (
            <Box
              sx={{
                bgcolor: 'rgba(240, 249, 238, 0.92)',
                borderRadius: 2.5,
                p: 2,
                border: '1px solid #c5dec0',
                mb: 2,
              }}
            >
              <Typography variant="caption" sx={{ color: '#5a7d4c', fontWeight: 700, letterSpacing: 1, display: 'block', mb: 0.5 }}>
                CELEBRATION MEMORY
              </Typography>
              <Typography variant="body2" fontWeight={700} color="#2b4528">
                {childName}&apos;s {age}
                {age === 1 ? 'st' : age === 2 ? 'nd' : age === 3 ? 'rd' : 'th'} Birthday • {formattedDate}
              </Typography>
              <Typography variant="caption" color="#5a7d4c" display="block" mt={0.3}>
                {venueName}
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                bgcolor: 'rgba(255,255,255,0.9)',
                borderRadius: 2.5,
                p: 2,
                textAlign: 'left',
                border: '1px solid #e5e7eb',
                mb: 2,
              }}
            >
              <Stack spacing={1.2}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <CalendarTodayIcon fontSize="small" sx={{ color: '#5a7d4c' }} />
                  <Typography variant="body2" fontWeight={600} color="#2b4528">{formattedDate}</Typography>
                </Stack>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <AccessTimeIcon fontSize="small" sx={{ color: '#5a7d4c' }} />
                  <Typography variant="body2" fontWeight={600} color="#2b4528">{formattedTime}</Typography>
                </Stack>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <PlaceIcon fontSize="small" sx={{ color: '#5a7d4c' }} />
                  <Typography variant="body2" fontWeight={600} color="#2b4528">{venueName}</Typography>
                </Stack>
              </Stack>
            </Box>
          )}

          <Typography variant="subtitle2" sx={{ color: '#5a7d4c', fontStyle: 'italic', fontWeight: 700 }}>
            Warmly, {childName} &amp; Family
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
            {mode === 'thankyou'
              ? 'Forever grateful for your love & blessings 🐼💚'
              : 'Please present this invitation at arrival'}
          </Typography>

          {/* Horizontal Bottom Bamboo with Leaves */}
          <Box
            aria-hidden="true"
            sx={{
              position: 'relative',
              height: 10,
              width: '85%',
              mx: 'auto',
              borderRadius: 5,
              background: 'repeating-linear-gradient(90deg, #9ec48f 0px, #9ec48f 42px, #7ba36c 42px, #7ba36c 46px)',
              opacity: 0.35,
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                left: '22%',
                top: -8,
                width: 14,
                height: 8,
                bgcolor: '#7ba36c',
                borderRadius: '50% 0 50% 0',
                transform: 'rotate(-20deg)',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                right: '24%',
                top: -8,
                width: 14,
                height: 8,
                bgcolor: '#7ba36c',
                borderRadius: '0 50% 0 50%',
                transform: 'rotate(20deg)',
              }}
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" startIcon={<DownloadIcon />} onClick={handleDownload}>
          Download E-Card
        </Button>
      </DialogActions>
    </Dialog>
  );
}

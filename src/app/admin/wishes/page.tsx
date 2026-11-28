'use client';

import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';
import { WebsiteModuleShell } from '@/components/admin/WebsiteModuleShell';

export default function WishesPage() {
  return (
    <WebsiteModuleShell
      title="Birthday Wishes"
      subtitle="Approve, hide, or export heartfelt birthday wishes submitted by guests."
    >
      {() => (
        <Card>
          <CardContent sx={{ py: 5, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              Birthday wishes submitted by guests on your published website will appear here for moderation.
            </Typography>
          </CardContent>
        </Card>
      )}
    </WebsiteModuleShell>
  );
}

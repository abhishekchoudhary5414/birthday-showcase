'use client';

import React, { useState } from 'react';
import { AppBar, Box, Drawer, IconButton, Toolbar, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { SuperAdminSidebar, type SectionKey } from './SuperAdminSidebar';

const DRAWER_WIDTH = 250;

export function SuperAdminShell({
  userName,
  userEmail,
  purchasesSection,
  transactionsSection,
  themesSection,
  websitesSection,
  enquiriesSection,
}: {
  userName: string;
  userEmail: string;
  purchasesSection: React.ReactNode;
  transactionsSection?: React.ReactNode;
  themesSection: React.ReactNode;
  websitesSection: React.ReactNode;
  enquiriesSection: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionKey>('purchases');

  const sidebar = (
    <SuperAdminSidebar
      userEmail={userEmail}
      activeSection={activeSection}
      onSelect={(key) => {
        setActiveSection(key);
        setMobileOpen(false);
      }}
    />
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          display: { md: 'none' },
          bgcolor: '#ffffff',
          color: '#0f172a',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <Toolbar>
          <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ mr: 1.5 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="subtitle1" fontWeight={800} sx={{ flexGrow: 1 }}>
            Super Admin
          </Typography>
          <Typography variant="caption" color="#64748b" fontWeight={600}>
            {userName}
          </Typography>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
          }}
        >
          {sidebar}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', border: 'none' },
          }}
        >
          {sidebar}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3, md: 4 },
          pt: { xs: 10, md: 4 },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          minWidth: 0,
        }}
      >
        {activeSection === 'purchases' && purchasesSection}
        {activeSection === 'transactions' && (transactionsSection || purchasesSection)}
        {activeSection === 'themes' && themesSection}
        {activeSection === 'websites' && websitesSection}
        {activeSection === 'enquiries' && enquiriesSection}
      </Box>
    </Box>
  );
}

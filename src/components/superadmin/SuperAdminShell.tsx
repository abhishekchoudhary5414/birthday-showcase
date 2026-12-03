'use client';

import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Button,
  Stack,
  Avatar,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import LogoutIcon from '@mui/icons-material/Logout';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PaletteIcon from '@mui/icons-material/Palette';
import PublicIcon from '@mui/icons-material/Public';
import ContactMailIcon from '@mui/icons-material/ContactMail';

const DRAWER_WIDTH = 250;

type SectionKey = 'purchases' | 'transactions' | 'themes' | 'websites' | 'enquiries';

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

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#ffffff', borderRight: '1px solid #e2e8f0' }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 2.5, borderBottom: '1px solid #e2e8f0' }}>
        <Avatar sx={{ bgcolor: '#4f46e5', width: 40, height: 40 }}>
          <AdminPanelSettingsIcon fontSize="small" />
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={800} color="#0f172a" noWrap>
            Super Admin
          </Typography>
          <Typography variant="caption" color="#64748b" display="block" noWrap>
            {userEmail}
          </Typography>
        </Box>
      </Stack>

      <List sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        {(
          [
            { key: 'purchases', label: 'All Purchases', icon: <ReceiptLongIcon fontSize="small" /> },
            { key: 'transactions', label: 'Transactions & Refunds', icon: <ReceiptLongIcon fontSize="small" /> },
            { key: 'themes', label: 'Theme Breakdown', icon: <PaletteIcon fontSize="small" /> },
            { key: 'websites', label: 'Customer Websites', icon: <PublicIcon fontSize="small" /> },
            { key: 'enquiries', label: 'Enquiries & Leads', icon: <ContactMailIcon fontSize="small" /> },
          ] as const
        ).map((item) => {
          const isActive = activeSection === item.key;
          return (
            <ListItemButton
              key={item.key}
              onClick={() => {
                setActiveSection(item.key);
                setMobileOpen(false);
              }}
              selected={isActive}
              sx={{
                borderRadius: 2.5,
                mb: 0.5,
                ...(isActive
                  ? { bgcolor: 'rgba(79, 70, 229, 0.1) !important', color: '#4f46e5' }
                  : { color: '#334155' }),
              }}
            >
              <ListItemIcon sx={{ color: isActive ? '#4f46e5' : '#64748b', minWidth: 38 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 700, fontSize: 14 }} />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ p: 2, borderTop: '1px solid #e2e8f0' }}>
        <form action="/api/auth/logout" method="POST">
          <Button
            type="submit"
            fullWidth
            variant="outlined"
            startIcon={<LogoutIcon />}
            sx={{ borderRadius: 2.5, fontWeight: 700, borderColor: '#cbd5e1', color: '#334155' }}
          >
            Sign Out
          </Button>
        </form>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
      {/* Mobile AppBar */}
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

      {/* Sidebar */}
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
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', border: 'none' },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content */}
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
        {activeSection === 'purchases' && (
          <>
            {purchasesSection}
          </>
        )}
        {activeSection === 'transactions' && (transactionsSection || purchasesSection)}
        {activeSection === 'themes' && themesSection}
        {activeSection === 'websites' && websitesSection}
        {activeSection === 'enquiries' && enquiriesSection}
      </Box>
    </Box>
  );
}

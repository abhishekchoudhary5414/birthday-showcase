'use client';

import React, { useEffect, useState, createContext, useContext } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import EventDetailsPage from '@/app/admin/event-details/page';
import GuestsPage from '@/app/admin/guests/page';
import RsvpManagementPage from '@/app/admin/rsvp/page';
import GiftRegistryPage from '@/app/admin/gifts/page';
import LivestreamPage from '@/app/admin/livestream/page';
import InvitationsPage from '@/app/admin/invitations/page';
import WishesPage from '@/app/admin/wishes/page';
import QuizPage from '@/app/admin/quiz/page';
import TimelinePage from '@/app/admin/timeline/page';
import GalleryPage from '@/app/admin/gallery/page';
import MediaLibraryPage from '@/app/admin/media/page';
import SettingsPage from '@/app/admin/settings/page';
import HashtagPage from '@/app/admin/hashtag/page';
import { IntegrationsSection } from './IntegrationsSection';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Divider,
  Button,
  Stack,
  Chip,
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ExtensionIcon from '@mui/icons-material/Extension';
import EventNoteIcon from '@mui/icons-material/EventNote';
import PeopleIcon from '@mui/icons-material/People';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import VideocamIcon from '@mui/icons-material/Videocam';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import CollectionsBookmarkIcon from '@mui/icons-material/CollectionsBookmark';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import CelebrationIcon from '@mui/icons-material/Celebration';
import LanguageIcon from '@mui/icons-material/Language';
import TagRoundedIcon from '@mui/icons-material/TagRounded';
import { WebsiteSwitcher } from './WebsiteSwitcher';

const AdminShellContext = createContext(false);
export const useInsideAdminShell = () => useContext(AdminShellContext);

const DRAWER_WIDTH = 260;

interface AdminShellProps {
  children: React.ReactNode;
  userRole?: 'CUSTOMER' | 'SUPER_ADMIN';
  userName?: string;
  kidName?: string;
  themeSlug?: string;
  websiteOptions?: { id: string; label: string }[];
  selectedWebsiteId?: string;
}

export function AdminShell({
  children,
  userName = 'Customer',
  themeSlug = 'panda-theme',
  websiteOptions = [],
  selectedWebsiteId = '',
}: AdminShellProps) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const drawerWidth = desktopOpen ? DRAWER_WIDTH : 72;

  const isBarbie = themeSlug === 'barbie-theme';
  const accentColor = isBarbie ? '#ec4899' : '#2e7d32';
  const accentDark = isBarbie ? '#be185d' : '#1b5e20';
  const sidebarBg = isBarbie ? '#fdf2f8' : '#f4f9f4';

  const dynamicTheme = createTheme({
    palette: {
      primary: { main: accentColor, dark: accentDark, contrastText: '#ffffff' },
      secondary: { main: isBarbie ? '#9d174d' : '#52b788', contrastText: '#ffffff' },
      background: {
        default: isBarbie ? '#fff5f9' : '#f4f9f4',
        paper: '#ffffff',
      },
    },
    shape: { borderRadius: 12 },
    typography: {
      button: { textTransform: 'none', fontWeight: 600 },
    },
  });

  const navItems = [
    { label: 'Overview', key: 'overview', icon: <DashboardIcon /> },
    { label: 'Connect Accounts', key: 'integrations', icon: <ExtensionIcon /> },
    { label: 'Event Details', key: 'event-details', icon: <EventNoteIcon /> },
    { label: 'Guest List', key: 'guests', icon: <PeopleIcon /> },
    { label: 'RSVP Management', key: 'rsvp', icon: <HowToRegIcon /> },
    { label: 'Gift Registry', key: 'gifts', icon: <CardGiftcardIcon /> },
    { label: 'Live Streaming', key: 'livestream', icon: <VideocamIcon /> },
    { label: 'Email Invitations', key: 'invitations', icon: <EmailOutlinedIcon /> },
    { label: 'Birthday Wishes', key: 'wishes', icon: <FavoriteIcon /> },
    { label: 'Birthday Quiz', key: 'quiz', icon: <SportsEsportsIcon /> },
    { label: 'Timeline Photos', key: 'timeline', icon: <CollectionsBookmarkIcon /> },
    { label: 'Gallery Management', key: 'gallery', icon: <PhotoLibraryIcon /> },
    { label: 'Instagram Hashtag', key: 'hashtag', icon: <TagRoundedIcon /> },
    { label: 'Photo Uploads', key: 'media', icon: <CloudUploadIcon /> },
    { label: 'Settings', key: 'settings', icon: <SettingsIcon /> },
  ];

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: sidebarBg }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Stack direction="row" spacing={1.2} alignItems="center">
          <Box
            component="img"
            src={isBarbie ? '/themes/barbie/princess-aurelia.jpg' : '/themes/panda/images/card-bg-panda.png'}
            alt={isBarbie ? 'Princess' : 'Panda'}
            sx={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              objectFit: 'cover',
              border: `2px solid ${accentColor}`,
            }}
          />
          {desktopOpen && (
            <Typography variant="h6" fontWeight={800}>
              {isBarbie ? 'Princess' : 'Panda'}
            </Typography>
          )}
        </Stack>
        <IconButton
          onClick={() => setDesktopOpen((prev) => !prev)}
          sx={{ display: { xs: 'none', md: 'inline-flex' } }}
          aria-label="Toggle sidebar"
        >
          {desktopOpen ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </IconButton>
        <IconButton
          onClick={() => setMobileOpen(false)}
          sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          aria-label="Close sidebar"
        >
          <CloseIcon />
        </IconButton>
      </Toolbar>
      <Divider />
      <List
        sx={{
          flexGrow: 1,
          px: 1.5,
          py: 1.5,
          overflowY: 'auto',
          overflowX: 'hidden',
          scrollbarWidth: 'thin',
          scrollbarColor: `${isBarbie ? 'rgba(236,72,153,.38)' : 'rgba(46,125,50,.38)'} transparent`,
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent', mx: '4px' },
          '&::-webkit-scrollbar-thumb': {
            borderRadius: 99,
            border: '2px solid transparent',
            backgroundClip: 'padding-box',
            backgroundColor: isBarbie ? 'rgba(236,72,153,.42)' : 'rgba(46,125,50,.42)',
            transition: 'background-color .2s ease',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: isBarbie ? 'rgba(190,24,93,.68)' : 'rgba(27,94,32,.68)',
          },
          '&::-webkit-scrollbar-corner': { bgcolor: 'transparent' },
        }}
      >
        {navItems.map((item) => {
          const active = activeSection === item.key;
          return (
            <ListItemButton
              key={item.key}
              selected={active}
              onClick={() => {
                setActiveSection(item.key);
                window.localStorage.setItem('admin_active_section', item.key);
                setMobileOpen(false);
                router.push('/admin/dashboard');
              }}
              sx={{
                borderRadius: 2.5,
                mb: 0.5,
                py: 1,
                '&.Mui-selected': {
                  bgcolor: accentColor,
                  color: '#ffffff',
                  '& .MuiListItemIcon-root': { color: '#ffffff' },
                  '&:hover': { bgcolor: accentDark },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: desktopOpen ? 38 : 0, justifyContent: 'center' }}>{item.icon}</ListItemIcon>
              {desktopOpen && (
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: active ? 700 : 500 }}
                />
              )}
            </ListItemButton>
          );
        })}
      </List>
      <Divider />
      <Box sx={{ p: 2 }}>
        <Button
          variant="outlined"
          color="inherit"
          fullWidth
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
        >
          Sign Out
        </Button>
      </Box>
    </Box>
  );

  useEffect(() => {
    const savedSection = window.localStorage.getItem('admin_active_section');
    if (savedSection) setActiveSection(savedSection);
  }, []);

  useEffect(() => {
    window.localStorage.setItem('admin_active_section', activeSection);
  }, [activeSection]);

  return (
    <AdminShellContext.Provider value={true}>
      <ThemeProvider theme={dynamicTheme}>
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          borderBottom: '1px solid var(--border)',
          bgcolor: 'background.paper',
          transition: 'width 0.2s ease, margin-left 0.2s ease',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', gap: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setMobileOpen(!mobileOpen)}
              sx={{ display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ display: { xs: 'none', sm: 'block' } }}>
              Welcome, {userName}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            {websiteOptions.length > 0 && (
              <WebsiteSwitcher options={websiteOptions} selectedId={selectedWebsiteId} />
            )}
            <Button
              component={Link}
              href="/"
              size="small"
              startIcon={<LanguageIcon />}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              Showcase
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 }, transition: 'width 0.2s ease' }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', overflowX: 'hidden' },
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              borderRight: '1px solid var(--border)',
              transition: 'width 0.2s ease',
              overflowX: 'hidden',
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          overflowX: 'hidden',
          p: { xs: 2, sm: 3, md: 4 },
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
          transition: 'width 0.2s ease',
        }}
      >
        {activeSection === 'overview' && children}
        {activeSection === 'integrations' && <IntegrationsSection />}
        {activeSection === 'event-details' && <EventDetailsPage />}
        {activeSection === 'guests' && <GuestsPage />}
        {activeSection === 'rsvp' && <RsvpManagementPage />}
        {activeSection === 'gifts' && <GiftRegistryPage />}
        {activeSection === 'livestream' && <LivestreamPage />}
        {activeSection === 'invitations' && <InvitationsPage />}
        {activeSection === 'wishes' && <WishesPage />}
        {activeSection === 'quiz' && <QuizPage />}
        {activeSection === 'timeline' && <TimelinePage />}
        {activeSection === 'gallery' && <GalleryPage />}
        {activeSection === 'hashtag' && <HashtagPage />}
        {activeSection === 'media' && <MediaLibraryPage />}
        {activeSection === 'settings' && <SettingsPage />}
      </Box>
    </Box>
    </ThemeProvider>
    </AdminShellContext.Provider>
  );
}

import React from 'react';
import { Box } from '@mui/material';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { MarketingFloatingWidgets } from '@/components/marketing/MarketingFloatingWidgets';
import { ContactEnquirySection } from '@/components/marketing/ContactEnquirySection';
import { FeaturesSection } from '@/components/marketing/home/FeaturesSection/FeaturesSection';
import { HowItWorksSection } from '@/components/marketing/home/HowItWorksSection/HowItWorksSection';
import { TestimonialsSection } from '@/components/marketing/home/TestimonialsSection/TestimonialsSection';
import { FaqSection } from '@/components/marketing/home/FaqSection/FaqSection';
import { BlogSection } from '@/components/marketing/home/BlogSection/BlogSection';
import { FooterSection } from '@/components/marketing/home/FooterSection/FooterSection';
import HeroSection from '@/components/marketing/home/HeroSection/HeroSection';
import { ThemesSection } from '@/components/marketing/home/ThemesSection/ThemesSection';

export default function ShowcaseHomePage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <ShowcaseNavbar />
      <HeroSection />
      <ThemesSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <FaqSection />
      <BlogSection />
      <ContactEnquirySection />
      <FooterSection />
      <MarketingFloatingWidgets />
    </Box>
  );
}

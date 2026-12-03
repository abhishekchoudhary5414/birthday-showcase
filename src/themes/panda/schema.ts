import { ThemeDefinition } from '../types';
import { getThemePricing } from '../pricing';

const pricing = getThemePricing('panda-theme', { priceUsd: 49, priceInr: 4999 });

export const pandaThemeDefinition: ThemeDefinition = {
  id: 'panda',
  slug: 'panda-theme',
  name: 'Panda Birthday Theme',
  tagline: 'Cute Bamboo Grove & Interactive Panda Celebration',
  description:
    'A heartwarming bamboo forest birthday experience featuring floating bamboo leaves, interactive panda games, a fortune jar, wish wall, RSVP, gift registry, and live stream support.',
  priceInr: pricing.priceInr,
  priceUsd: pricing.priceUsd,
  previewImage: '/themes/panda-theme-preview.jpg',
  accentToken: '--success',
  features: [
    'Animated Panda Welcome Loader & Floating Bamboo Leaves',
    '4 Interactive Panda Games: Memory, Catch, Quiz & Find Panda',
    'Bamboo Fortune Jar & Digital Wish Wall',
    'RSVP, Guest Invitations & Guest Upload Gallery',
    'Photo & Video Gallery with Live Celebration Stream',
    'Countdown Timer, Gift Registry & Google Maps Venue',
    'Custom Birthday Star Profile, Welcome Message & Background Music',
    'Personalized Event Date, Time, Venue, Contact Details & Social Links',
  ],
  sections: [
    {
      id: 'celebrant',
      title: 'Birthday Star Details',
      description: 'Core details about the birthday celebrant.',
      fields: [
        { key: 'childName', label: "Birthday Star's Name", type: 'text', required: true },
        { key: 'age', label: 'Turning Age', type: 'number', required: true },
        { key: 'tagline', label: 'Hero Tagline', type: 'text', placeholder: '1st Birthday in the Bamboo Grove' },
        { key: 'welcomeMessage', label: 'Welcome Message', type: 'textarea' },
        { key: 'childPhotoUrl', label: 'Profile Photo URL', type: 'image' },
      ],
    },
    {
      id: 'event',
      title: 'Event & Venue',
      description: 'Date, time, and location for the celebration.',
      fields: [
        { key: 'eventDate', label: 'Event Date', type: 'date', required: true },
        { key: 'eventTime', label: 'Event Time', type: 'time', required: true },
        { key: 'venueName', label: 'Venue Name', type: 'text', required: true },
        { key: 'venueAddress', label: 'Venue Address', type: 'textarea' },
        { key: 'googleMapsUrl', label: 'Google Maps Link', type: 'url' },
        { key: 'contactPhone', label: 'Contact Phone', type: 'text' },
        { key: 'contactEmail', label: 'Contact Email', type: 'text' },
      ],
    },
    {
      id: 'features',
      title: 'Interactive Features & Media',
      description: 'Toggle Panda-specific sections and background music.',
      fields: [
        { key: 'musicUrl', label: 'Background Music URL', type: 'url' },
        { key: 'liveStreamUrl', label: 'Live Stream URL', type: 'url' },
        { key: 'enableGames', label: 'Enable Panda Mini-Games', type: 'boolean' },
        { key: 'enableFortuneJar', label: 'Enable Bamboo Fortune Jar', type: 'boolean' },
        { key: 'enableWishWall', label: 'Enable Digital Wish Wall', type: 'boolean' },
        { key: 'enableGiftRegistry', label: 'Enable Gift Registry', type: 'boolean' },
      ],
    },
  ],
  defaultContent: {
    childName: 'Aarav',
    age: 1,
    tagline: '1st Birthday in the Bamboo Grove',
    welcomeMessage:
      'Join us for a magical day filled with happiness, laughter, bamboo treats, and unforgettable memories!',
    childPhotoUrl: '/themes/panda/images/card-bg-panda.png',
    eventDate: '2026-12-20',
    eventTime: '17:00',
    venueName: 'The Bamboo Garden Pavilion',
    venueAddress: '123 Emerald Park Avenue, Indiranagar, Bengaluru',
    googleMapsUrl: 'https://maps.google.com',
    contactPhone: '+91 98765 43210',
    contactEmail: 'celebrate@pandabirthday.com',
    musicUrl: '',
    liveStreamUrl: '',
    enableGames: true,
    enableFortuneJar: true,
    enableWishWall: true,
    enableGiftRegistry: true,
  },
};

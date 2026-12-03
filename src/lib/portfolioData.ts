export const WHATSAPP_CONFIG = {
  phoneRaw: '919390953916',
  phoneDisplay: '+91 9390953916',
  baseUrl: 'https://wa.me/919390953916',
  defaultMessage:
    "Hi Mani! I visited your portfolio website. I'm interested in your MK Web Studio services. Can you share more details?",
} as const;

export const IDENTITY = {
  name: 'MANI',
  studio: 'MK Web Studio',
  role: 'Founder – MK Web Studio',
  heroHeadline: "HEY, I'M MANI",
  heroSubheadline:
    'Founder of MK Web Studio. Building digital experiences that help businesses grow.',
  aboutHeading: 'ABOUT ME',
  aboutParagraph:
    "I'm Mani, the founder of MK Web Studio. I help businesses establish a strong digital presence through modern website development, AI-powered promotional videos, creative advertising and digital marketing solutions.",
  servicesHeading: 'WHAT I DO',
  projectsHeading: 'SELECTED PROJECTS',
  contactHeading: "LET'S BUILD SOMETHING GREAT.",
  contactDescription:
    "Have a business idea or need a powerful online presence? Let's discuss your project.",
  contactCta: 'CONTACT ME ON WHATSAPP',
  copyright: '© 2026 Mani | MK Web Studio. All Rights Reserved.',
} as const;

export const HEADER_NAV_LINKS = [
  { label: 'About', href: '#about', external: false },
  { label: 'Services', href: '#services', external: false },
  { label: 'Projects', href: '#projects', external: false },
  { label: 'Contact', href: 'whatsapp', external: true },
] as const;

export const FOOTER_NAV_LINKS = [
  { label: 'About', href: '#about', external: false },
  { label: 'Services', href: '#services', external: false },
  { label: 'Projects', href: '#projects', external: false },
  { label: 'Contact', href: 'whatsapp', external: true },
] as const;

/**
 * Editable Social Media Placeholders
 * Replace the `href` values below with your actual profile URLs when ready.
 */
export interface SocialLink {
  label: string;
  handle: string;
  href: string;
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    label: 'Instagram',
    handle: '@mkwebstudio',
    href: 'https://instagram.com/',
  },
  {
    label: 'YouTube',
    handle: 'MK Web Studio',
    href: 'https://youtube.com/',
  },
  {
    label: 'LinkedIn',
    handle: 'Mani — MK Web Studio',
    href: 'https://linkedin.com/',
  },
  {
    label: 'Behance',
    handle: 'MK Web Studio',
    href: 'https://behance.net/',
  },
];

export interface ServiceItem {
  num: string;
  title: string;
  description: string;
  highlight: string;
  whatsappPrompt: string;
}

export const SERVICES: readonly ServiceItem[] = [
  {
    num: '01',
    title: 'WEBSITE DESIGN',
    description:
      'Modern, responsive and conversion-focused websites for businesses.',
    highlight: 'Custom UI · Fast Performance · Mobile-First',
    whatsappPrompt:
      "Hi Mani! I visited your portfolio website. I'm interested in your MK Web Studio Website Design service. Can you share more details?",
  },
  {
    num: '02',
    title: 'AI PROMOTIONAL VIDEOS',
    description:
      'AI-powered advertisements, product videos and cinematic promotional content.',
    highlight: 'Commercial Spots · Product Reveals · AI Cinematography',
    whatsappPrompt:
      "Hi Mani! I visited your portfolio website. I'm interested in your MK Web Studio AI Promotional Videos service. Can you share more details?",
  },
  {
    num: '03',
    title: 'SOCIAL MEDIA MARKETING',
    description:
      'Instagram Reels, UGC advertisements, social media creatives and content management.',
    highlight: 'Reels Production · UGC Ads · Brand Growth',
    whatsappPrompt:
      "Hi Mani! I visited your portfolio website. I'm interested in your MK Web Studio Social Media Marketing service. Can you share more details?",
  },
  {
    num: '04',
    title: 'SEO & GOOGLE BUSINESS PROFILE',
    description:
      'Search engine optimization, Google Maps visibility and local business growth.',
    highlight: 'Local Maps Ranking · Technical SEO · Lead Visibility',
    whatsappPrompt:
      "Hi Mani! I visited your portfolio website. I'm interested in your MK Web Studio SEO & Google Business Profile service. Can you share more details?",
  },
  {
    num: '05',
    title: 'MK WEDDING STUDIO',
    description:
      'Premium digital wedding invitation websites with interactive experiences.',
    highlight: 'Interactive Invites · Event Itinerary · RSVP Experience',
    whatsappPrompt:
      "Hi Mani! I visited your portfolio website. I'm interested in MK Wedding Studio digital wedding invitation websites. Can you share more details?",
  },
];

export const PROJECT_CATEGORIES = [
  'All',
  'Business Websites',
  'MK Wedding Studio',
  'AI Promotional Videos',
  'Social Media Campaigns',
  'Creative Website Designs',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

/**
 * Easy-to-update Project Portfolio Entries.
 * Swap `previewImage`, add an optional `previewVideoUrl` (.mp4/.webm),
 * or set `liveUrl` to point directly to deployed client websites.
 */
export interface PortfolioProject {
  id: string;
  num: string;
  name: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  clientType: string;
  summary: string;
  deliverables: readonly string[];
  previewImage: string;
  previewVideoUrl?: string;
  liveUrl?: string;
  whatsappPrompt: string;
}

export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = [
  {
    id: 'obsidian-estates',
    num: '01',
    name: 'Obsidian Estates',
    category: 'Business Websites',
    year: '2026',
    clientType: 'Luxury Real Estate',
    summary:
      'High-converting architectural property showcase engineered with crisp editorial layouts, instant mobile browsing, and direct WhatsApp lead capture.',
    deliverables: ['Responsive Web Design', 'Lead Funnel UX', 'Local SEO Setup'],
    previewImage: '/src/assets/images/proj_business_website_1796143963831.jpg',
    whatsappPrompt:
      "Hi Mani! I saw the Obsidian Estates project on your portfolio. I'm interested in a Business Website from MK Web Studio. Can you share more details?",
  },
  {
    id: 'priya-rahan-royal-invite',
    num: '02',
    name: 'Priya & Rahan — Royal Invite',
    category: 'MK Wedding Studio',
    year: '2026',
    clientType: 'Digital Wedding Invite',
    summary:
      'Bespoke interactive digital wedding invitation experience featuring royal gold calligraphy motifs, multi-event itinerary, venue maps, and seamless mobile sharing.',
    deliverables: ['Interactive Wedding Site', 'Custom Gold Art Direction', 'Mobile Guest Experience'],
    previewImage: '/src/assets/images/proj_mk_wedding_studio_1796143955673.jpg',
    whatsappPrompt:
      "Hi Mani! I loved the Priya & Rahan digital wedding invite from MK Wedding Studio. Can you share pricing and details?",
  },
  {
    id: 'velocity-egt-launch',
    num: '03',
    name: 'Velocity E-GT — AI Launch Film',
    category: 'AI Promotional Videos',
    year: '2026',
    clientType: 'Commercial Advertisement',
    summary:
      'Cinematic AI-powered promotional commercial crafted with volumetric lighting, dynamic product pacing, and scroll-stopping hooks for high-impact ad campaigns.',
    deliverables: ['AI Commercial Film', 'Sound & Motion Edit', 'Ad-Ready Formats'],
    previewImage: '/src/assets/images/proj_ai_promo_video_1796143957818.jpg',
    whatsappPrompt:
      "Hi Mani! I saw the Velocity E-GT AI Promotional Video on your portfolio. I'd like to discuss an AI promo video for my business.",
  },
  {
    id: 'luna-astra-reels',
    num: '04',
    name: 'Luna & Astra — Reels Engine',
    category: 'Social Media Campaigns',
    year: '2026',
    clientType: 'D2C Brand Campaign',
    summary:
      'End-to-end Instagram Reels and UGC ad creative system designed to elevate brand aesthetic while maximizing retention and direct enquiries.',
    deliverables: ['Instagram Reels', 'UGC Ad Creatives', 'Content Direction'],
    previewImage: '/src/assets/images/proj_social_media_campaign_1796143956439.jpg',
    whatsappPrompt:
      "Hi Mani! I saw the Luna & Astra social media campaign on your portfolio. I'm interested in MK Web Studio Social Media Marketing.",
  },
  {
    id: 'aethel-audio-flagship',
    num: '05',
    name: 'Aethel Audio — 3D Flagship',
    category: 'Creative Website Designs',
    year: '2026',
    clientType: 'Interactive Brand Site',
    summary:
      'Bold avant-garde product flagship pairing oversized chrome typography, spatial 3D product storytelling, and fluid scroll choreography.',
    deliverables: ['3D Hero Experience', 'Creative Direction', 'Interactive Motion'],
    previewImage: '/src/assets/images/proj_creative_web_design_1796143957570.jpg',
    whatsappPrompt:
      "Hi Mani! I saw the Aethel Audio creative website design on your portfolio. I'd love to build a standout website with MK Web Studio.",
  },
];

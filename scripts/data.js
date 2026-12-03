// All copy sourced from James Ackah's Marqetise content document.
export const brand = {
  name: 'Marqetise',
  tagline: 'Beyond Marketing',
  about:
    'Marqetise is a storytelling-led digital solutions business established to help businesses grow, equip people with practical digital skills and progressively build capabilities in responsible digital practices and cybersecurity.',
  positioning:
    'Marqetise is a storytelling-led digital solutions company helping businesses grow, equipping people with practical digital skills, and developing capabilities that help organizations navigate digital risks.',
  principle:
    'Its distinguishing principle is to look beyond individual deliverables and consider the strategy, systems, skills and responsible practices needed to achieve meaningful outcomes.',
  vision:
    'To become a trusted African digital solutions company with global reach, recognized for driving business growth, developing digital talent and advancing responsible digital practices.',
  mission:
    'To help businesses grow, empower people through practical digital education, and enable organizations to navigate the digital landscape with greater confidence through strategic, creative and responsible solutions.',
  ambition: 'The business’ longer-term ambition is to become a trusted African digital solutions company with global reach.',
}

export const units = [
  {
    key: 'growth',
    name: 'Marqetise Digital Growth',
    short: 'Digital Growth',
    desc: 'Digital marketing, brand strategy, content creation, advertising and related growth services.',
    focus: 'Our immediate commercial priority: strengthening Digital Growth, increasing recurring client revenue and establishing more predictable operations.',
    to: '/services',
    status: 'Active',
    img: '/img/svc-social.webp',
  },
  {
    key: 'academy',
    name: 'Marqetise Academy',
    short: 'Academy',
    desc: 'Practical digital skills education and professional training.',
    focus: 'The Academy focuses on repeatable training delivery and reliable enrolment processes.',
    to: '/academy',
    status: 'Enrolling',
    img: '/img/academy-class.webp',
  },
  {
    key: 'cyber',
    name: 'Marqetise Cybersecurity',
    short: 'Cybersecurity',
    desc: 'A developing business unit focused on building competence and validating demand for digital safety, cybersecurity awareness and, in later stages, appropriate governance, risk and compliance support.',
    focus: 'Cybersecurity is being developed progressively, with services introduced only when the necessary knowledge, experience, demand and delivery capacity have been established.',
    to: '/cybersecurity',
    status: 'In development',
    img: '/img/cyber.webp',
  },
]

export const timeline = [
  { date: '19 March 2025', name: 'DigiGrowth Hub', text: 'The business begins as DigiGrowth Hub.' },
  { date: '2025', name: 'Alira Digital', text: 'The brand evolves as Alira Digital.' },
  { date: '2025', name: 'Akéya Digital', text: 'A further evolution as Akéya Digital.' },
  { date: 'September 2025', name: 'Marqetise', text: 'The Marqetise brand is adopted, moving beyond individual marketing services towards an integrated digital solutions company with training and cybersecurity capabilities.' },
]

export const values = [
  { name: 'Excellence', icon: 'Gem', text: 'Deliver thoughtful, high-quality work and continually improve standards.' },
  { name: 'Growth', icon: 'TrendingUp', text: 'Pursue sustainable business growth while helping clients and learners progress.' },
  { name: 'Integrity', icon: 'ShieldCheck', text: 'Communicate honestly, honour commitments and represent capabilities accurately.' },
  { name: 'Innovation', icon: 'Lightbulb', text: 'Explore useful ideas, tools and methods that solve real problems.' },
  { name: 'Impact', icon: 'Target', text: 'Prioritize measurable value for clients, learners and the wider community.' },
  { name: 'Lifelong learning', icon: 'BookOpen', text: 'Build knowledge continuously and adapt to changing digital environments.' },
]

export const services = [
  {
    slug: 'social', icon: 'MessagesSquare', title: 'Social media strategy and management', img: '/img/svc-social.webp',
    blurb: 'Platform-specific strategy, planned content and steady community engagement — measured and improved.',
    items: ['Social media audits', 'Platform-specific strategies', 'Content planning and calendar development', 'Caption writing and content publishing', 'Community engagement planning', 'Performance reporting and recommendations'],
  },
  {
    slug: 'brand', icon: 'Palette', title: 'Brand strategy and identity', img: '/img/svc-brand.webp',
    blurb: 'Positioning, voice and a visual identity that hold together everywhere your brand shows up.',
    items: ['Brand positioning and messaging', 'Brand voice development', 'Logo and visual identity services', 'Brand consistency guidance', 'Strategic brand communication'],
  },
  {
    slug: 'content', icon: 'Clapperboard', title: 'Content creation and copywriting', img: '/img/svc-content.webp',
    blurb: 'Storytelling-led content and copy — from short-form video scripts to website words.',
    items: ['Social media content', 'Short-form video concepts and scripts', 'Campaign messaging', 'Website and promotional copy', 'Storytelling-led brand content'],
  },
  {
    slug: 'ads', icon: 'Megaphone', title: 'Paid advertising', img: '/img/svc-ads.webp',
    blurb: 'Campaigns across Meta, Google, LinkedIn and TikTok, planned and optimized within the agreed scope.',
    items: ['Meta advertising', 'Google advertising', 'LinkedIn advertising', 'TikTok advertising, where suitable', 'Campaign planning, execution and optimization within the agreed scope'],
  },
  {
    slug: 'campaigns', icon: 'ChartNoAxesCombined', title: 'Digital campaigns and optimization', img: '/img/svc-campaigns.webp',
    blurb: 'Email, SEO and conversion work, with honest performance analysis.',
    items: ['Email and digital campaigns', 'Search engine optimization', 'Website content and conversion optimization', 'Campaign performance analysis'],
  },
  {
    slug: 'workshops', icon: 'Presentation', title: 'Workshops and consultations', img: '/img/svc-workshops.webp',
    blurb: 'Hands-on sessions and consultations for teams and professionals.',
    items: ['Digital marketing workshops', 'Brand and social media consultations', 'Content creation training for teams and professionals'],
  },
]

export const courses = [
  {
    slug: 'digital-marketing-starters-class',
    code: 'DMS',
    title: 'Digital Marketing Starter’s Class',
    price: 'GHS 1,200',
    purpose: 'Equip learners with foundational practical digital marketing skills.',
    delivery: 'In-person & Online',
    duration: '8 Weeks',
    img: '/img/course-dm.webp',
    unitLabel: 'Week',
    modules: [
      { title: 'Digital Marketing Foundations', items: ['Introduction to Digital Marketing', 'Digital Marketing Channels', 'Branding Fundamentals', 'Consumer Psychology Basics', 'Content Pillars & Messaging'] },
      { title: 'Social Media Marketing', items: ['Platform Essentials (TikTok, IG, FB, LinkedIn, X)', 'Understanding Algorithms', 'Audience Research', 'Content Types & Formats', 'Building Content Pillars (Practical)'] },
      { title: 'Content Creation', items: ['Writing for Digital', 'Hooks, Storytelling, CTA', 'Caption Writing', 'Scriptwriting for TikTok/Reels', 'Video Production Basics (Phone Editing)', 'Practical Video Creation'] },
      { title: 'Design Essentials', items: ['Canva: Beginner → Intermediate', 'Principles of Good Design', 'Social Media Design (Posters, Carousels, Flyers)', 'Practical: Branded Content Pack'] },
      { title: 'Ads & Paid Promotion', items: ['Introduction to Paid Ads', 'Facebook/Meta Ads Structure', 'Audience Targeting', 'Ad Creatives', 'Practical: Live Ad Setup Demo'] },
      { title: 'Analytics & Reporting', items: ['Metrics That Matter', 'Reading Meta, IG & TikTok Insights', 'Monthly Reporting Structure', 'Data Interpretation & Recommendations', 'Practical: Build a Sample Report'] },
      { title: 'SEO & Website Basics', items: ['How Search Engines Work', 'On-Page SEO', 'Keyword Research', 'Essential Website Pages & Best Practices', 'Practical: Optimize a Page for SEO'] },
      { title: 'Portfolio & Career Development', items: ['Packaging Your Skills', 'Building a Beginner Portfolio', 'Client Management & Communication', 'Pricing & Invoicing', 'Interview Preparation', 'Practical: Portfolio Presentation + Mock Interview'] },
    ],
  },
  {
    slug: 'storytelling-content-creation',
    code: 'STC',
    title: 'Storytelling Content Creation',
    price: 'GHS 500',
    purpose: 'Help learners use storytelling to develop more engaging and purposeful content.',
    delivery: 'Hybrid',
    duration: '1 Week',
    img: '/img/course-story.webp',
    unitLabel: 'Part',
    modules: [
      { title: 'The Story-First Mindset', items: ['Chapter 1: Why Stories Matter', 'Chapter 2: Becoming a Story-First Creator', 'Chapter 3: Finding Stories Hidden in Your Skill'] },
      { title: 'Creating Stories That Sell', items: ['Chapter 4: The Anatomy of a Great Story', 'Chapter 5: Understanding Your Audience', 'Chapter 6: Writing Hooks That Stop the Scroll', 'Chapter 7: Script writing for Short-Form Content', 'Chapter 8: Storyboarding Your Vision'] },
      { title: 'Bringing Stories to Life', items: ['Chapter 9: Smartphone Videography', 'Chapter 10: Lighting and Composition', 'Chapter 11: Audio That Builds Trust', 'Chapter 12: Capturing B-Roll'] },
      { title: 'Editing Psychology', items: ['Chapter 13: Editing with Purpose', 'Chapter 14: CapCut Workflow', 'Chapter 15: Music, Captions & Pacing'] },
      { title: 'Becoming a Creator', items: ['Chapter 16: Building Your Personal Brand', 'Chapter 17: Publishing Strategy', 'Chapter 18: The 30-Day Challenge', 'Chapter 19: Becoming a Lifelong Story-First Creator'] },
    ],
  },
]

// Placeholders: replace with James's real details.
export const contact = {
  email: '[email address — to be provided]',
  phone: '[phone / WhatsApp — to be provided]',
  location: '[office location — to be provided]',
  hours: '[business hours — to be provided]',
  socials: ['Instagram', 'TikTok', 'LinkedIn', 'X', 'Facebook'],
}

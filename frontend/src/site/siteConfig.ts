// Public website configuration. Everything institute-specific comes from build-time env variables so the
// copy can be changed without touching components. Optional contact details are simply hidden when unset.
const env = import.meta.env;

export const siteConfig = {
  name: env.VITE_SITE_NAME || 'Digixperts Institute',
  tagline: env.VITE_SITE_TAGLINE || 'Practical, career-focused training',
  // Origin of the CRM / student portal (login lives at <crmUrl>/login). Empty = same origin (local development).
  crmUrl: (env.VITE_CRM_URL ?? 'https://crm.digixpertsinstitute.com').replace(/\/$/, ''),
  phone: env.VITE_SITE_PHONE || '',
  email: env.VITE_SITE_EMAIL || '',
  address: env.VITE_SITE_ADDRESS || '',
};

/** Paths served by the public website (the combined dev build uses this to tell site pages from CRM pages). */
export const SITE_PATHS = ['/', '/courses', '/about', '/contact'];

export const loginUrl = `${siteConfig.crmUrl}/login`;

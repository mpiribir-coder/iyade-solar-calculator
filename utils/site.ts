// utils/site.ts — site-wide constants

export const SITE_NAME = "Iyade";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://iyade.com"
).replace(/\/$/, "");

// Make sure these mailboxes exist on your domain before launch.
export const SUPPORT_EMAIL = "support@iyade.com";
export const PRIVACY_EMAIL = "privacy@iyade.com";

export const LEGAL_LAST_UPDATED = "December 12, 2026";

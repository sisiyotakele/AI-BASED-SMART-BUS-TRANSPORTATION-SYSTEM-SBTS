export interface BrandConfig {
  name: string;
  shortName: string;
  tagline: string;
  supportEmail: string;
  primaryColor: string;
  oceanColor: string;
  accentColor: string;
}

export const brand: BrandConfig = {
  name: import.meta.env.VITE_APP_NAME || 'SEREGELA',
  shortName: import.meta.env.VITE_APP_SHORT_NAME || 'SEREGELA',
  tagline: import.meta.env.VITE_APP_TAGLINE || 'Smart Bus Transportation System',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || 'support@seregela.io',
  primaryColor: import.meta.env.VITE_PRIMARY_COLOR || '#0A2259',
  oceanColor: '#0A66A6',
  accentColor: import.meta.env.VITE_ACCENT_COLOR || '#0AA8E8',
};

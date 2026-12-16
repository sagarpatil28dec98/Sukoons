const env = require('../config/env');

function buildSeo({
  title,
  description,
  path = '/',
  ogType = 'website',
  noindex = false,
  jsonLd = null,
}) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${env.SITE_URL}${cleanPath}`;
  return {
    title,
    description,
    canonicalUrl,
    ogType,
    ogImage: `${env.SITE_URL}/assets/og-card.svg`,
    noindex,
    jsonLd,
  };
}

function organizationSchema(settings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: settings.site_name || env.SITE_NAME,
    url: env.SITE_URL,
    description:
      settings.site_tagline ||
      'English Grammar Learning, Spoken English, and 1-on-1 Communication Coaching Platform',
    email: settings.contact_email_primary || 'info@findsukoon.com',
    telephone: settings.contact_phone || '+91 9274057203',
  };
}

module.exports = { buildSeo, organizationSchema };

import React, { useEffect } from 'react';

const SITE_ORIGIN = 'https://plussixty.in';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/images/doctor-profile.jpeg`;

interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string;
  imageUrl?: string;
  noindex?: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  canonicalPath,
  keywords,
  imageUrl,
  noindex = false,
}) => {
  useEffect(() => {
    const rawPath = canonicalPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
    const normalizedPath = rawPath === '/' ? '/' : `/${rawPath.replace(/^\/+|\/+$/g, '')}`;
    const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;
    const resolvedImage = imageUrl
      ? imageUrl.startsWith('http')
        ? imageUrl
        : `${SITE_ORIGIN}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
      : DEFAULT_IMAGE;

    document.title = title;

    upsertMeta('name', 'description', description);
    if (keywords) {
      upsertMeta('name', 'keywords', keywords);
    }
    upsertMeta(
      'name',
      'robots',
      noindex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );

    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:image', resolvedImage);

    upsertMeta('name', 'twitter:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedImage);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);
  }, [title, description, canonicalPath, keywords, imageUrl, noindex]);

  return null;
};

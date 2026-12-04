import React, { useEffect, useState } from 'react';
import { subscribeContactSettings } from '../services/api';
import { getUploadUrl } from '../config/api';

const DEFAULT_DOMAIN = 'https://mpsa-home-page.vercel.app';
const DEFAULT_OG_IMAGE = `${DEFAULT_DOMAIN}/images/og-preview.jpg`;
const DEFAULT_OG_IMAGE_ALT = 'Maharana Pratap Science Academy Inter College (MPSA), Jalaun — Official Website Preview';

const toAbsoluteSocialUrl = (imgUrl) => {
  if (!imgUrl) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(imgUrl)) return imgUrl;
  const cleanPath = imgUrl.startsWith('/') ? imgUrl : `/${imgUrl}`;
  return `${DEFAULT_DOMAIN}${cleanPath}`;
};

const cleanUrl = (urlStr) => {
  if (!urlStr || typeof urlStr !== 'string') return urlStr;
  let cleaned = urlStr.trim();

  const mdMatch = cleaned.match(/\[.*?\]\((https?:\/\/[^\s)]+)\)/i);
  if (mdMatch) {
    cleaned = mdMatch[1];
  } else {
    cleaned = cleaned.replace(/^\[+|\]+$|^\(+|\)+$/g, '').trim();
  }

  if (cleaned === 'https://schema.org/' || cleaned === 'http://schema.org/' || cleaned === 'http://schema.org') {
    cleaned = 'https://schema.org';
  }

  return cleaned;
};

const cleanSchema = (obj) => {
  if (!obj) return obj;
  if (typeof obj === 'string') return cleanUrl(obj);
  if (Array.isArray(obj)) return obj.map(cleanSchema);
  if (typeof obj === 'object') {
    const cleaned = {};
    for (const key of Object.keys(obj)) {
      cleaned[key] = cleanSchema(obj[key]);
    }
    return cleaned;
  }
  return obj;
};

function resolvePageKey(canonicalUrl) {
  const path = String(canonicalUrl || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!path) return 'home';
  if (path === 'principal-message') return 'principal';
  return path.split('/')[0];
}

export default function SEO({
  title,
  description,
  keywords,
  canonicalUrl,
  ogType = 'website',
  ogImage,
  schema
}) {
  const [siteSettings, setSiteSettings] = useState(null);

  useEffect(() => {
    return subscribeContactSettings((data) => {
      if (data) setSiteSettings(data);
    });
  }, []);

  const pageKey = resolvePageKey(canonicalUrl);
  const pageOverride = siteSettings?.pageSeo?.[pageKey] || {};

  const effectiveTitle = pageOverride.seoTitle || title || siteSettings?.seoTitle;
  const effectiveDescription =
    pageOverride.seoDescription || description || siteSettings?.seoDescription;
  const effectiveKeywords = pageOverride.keywords || keywords || siteSettings?.seoKeywords;
  const effectiveOgTitle = pageOverride.ogTitle || effectiveTitle;
  const effectiveOgDesc = pageOverride.ogDescription || effectiveDescription;
  const rawOgImg = pageOverride.ogImage || ogImage || siteSettings?.ogImage || '';
  const resolvedOgImg = rawOgImg ? getUploadUrl(rawOgImg) : '';
  const effectiveOgImg = toAbsoluteSocialUrl(resolvedOgImg);
  const effectiveOgAlt = effectiveOgTitle
    ? `${effectiveOgTitle} — Official Website Preview`
    : DEFAULT_OG_IMAGE_ALT;

  useEffect(() => {
    if (effectiveTitle) {
      document.title = effectiveTitle;
    }

    const updateMetaTag = (selector, attributeName, attributeValue, content) => {
      if (!content) return;
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attributeName, attributeValue);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    if (effectiveDescription) {
      updateMetaTag('meta[name="description"]', 'name', 'description', effectiveDescription);
    }
    if (effectiveKeywords) {
      updateMetaTag('meta[name="keywords"]', 'name', 'keywords', effectiveKeywords);
    }
    if (effectiveOgTitle) {
      updateMetaTag('meta[property="og:title"]', 'property', 'og:title', effectiveOgTitle);
      updateMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', effectiveOgTitle);
    }
    if (effectiveOgDesc) {
      updateMetaTag('meta[property="og:description"]', 'property', 'og:description', effectiveOgDesc);
      updateMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', effectiveOgDesc);
    }
    if (effectiveOgImg) {
      updateMetaTag('meta[property="og:image"]', 'property', 'og:image', effectiveOgImg);
      updateMetaTag('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', effectiveOgImg);
      updateMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', effectiveOgAlt);
      updateMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', effectiveOgImg);
      updateMetaTag('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', effectiveOgAlt);
    }
    updateMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
    updateMetaTag('meta[property="og:locale"]', 'property', 'og:locale', 'en_IN');
    updateMetaTag(
      'meta[property="og:site_name"]',
      'property',
      'og:site_name',
      siteSettings?.schoolFullName || 'Maharana Pratap Science Academy (MPSA)'
    );
    updateMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');

    const rawCanonical = cleanUrl(canonicalUrl);
    const baseDomain = cleanUrl(DEFAULT_DOMAIN);

    let fullCanonical;
    if (rawCanonical) {
      if (rawCanonical.startsWith('http')) {
        fullCanonical = rawCanonical;
      } else {
        const path = rawCanonical.startsWith('/') ? rawCanonical : `/${rawCanonical}`;
        fullCanonical = `${baseDomain}${path}`;
      }
    } else {
      fullCanonical = baseDomain;
    }

    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', fullCanonical);
    updateMetaTag('meta[property="og:url"]', 'property', 'og:url', fullCanonical);
    updateMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', fullCanonical);

    // Sync browser tab icon cleanly with CMS logo if uploaded
    if (siteSettings?.logoUrl) {
      const iconHref = getUploadUrl(siteSettings.logoUrl);
      if (iconHref) {
        let iconLink = document.querySelector('link[rel="icon"]');
        if (iconLink) iconLink.setAttribute('href', iconHref);
      }
    }

    if (schema) {
      const sanitizedSchema = cleanSchema(schema);
      let scriptTag = document.getElementById('json-ld-schema');
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'json-ld-schema';
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.text = JSON.stringify(sanitizedSchema);
    }
  }, [
    effectiveTitle,
    effectiveDescription,
    effectiveKeywords,
    effectiveOgTitle,
    effectiveOgDesc,
    effectiveOgImg,
    effectiveOgAlt,
    canonicalUrl,
    ogType,
    schema,
    siteSettings?.schoolFullName,
    siteSettings?.logoUrl
  ]);

  return null;
}

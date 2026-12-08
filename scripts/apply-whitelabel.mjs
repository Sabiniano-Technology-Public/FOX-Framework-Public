import fs from 'node:fs';
import { p, writeJSON } from './lib/paths.mjs';
import { loadConfig } from './lib/config.mjs';

function logoSVG(theme, initial) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${theme.bg_dark}"/>
  <path d="M32 10 L50 24 L50 54 L14 54 L14 24 Z" fill="${theme.primary_color}"/>
  <circle cx="32" cy="34" r="8" fill="${theme.accent_color}"/>
  <text x="32" y="39" font-family="monospace" font-size="10" fill="${theme.bg_dark}" text-anchor="middle">${initial}</text>
</svg>`;
}

function faviconSVG(theme, initial) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="${theme.primary_color}"/>
  <text x="16" y="21" font-family="monospace" font-size="14" fill="${theme.bg_dark}" text-anchor="middle">${initial}</text>
</svg>`;
}

function socialPreviewSVG(theme, name, tagline) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 640">
  <rect width="1280" height="640" fill="${theme.bg_dark}"/>
  <rect x="0" y="0" width="1280" height="12" fill="${theme.primary_color}"/>
  <text x="80" y="320" font-family="sans-serif" font-size="72" fill="${theme.bg_light}" font-weight="bold">${name}</text>
  <text x="80" y="380" font-family="sans-serif" font-size="30" fill="${theme.accent_color}">${tagline}</text>
</svg>`;
}

export function applyWhitelabel(cfg = loadConfig()) {
  const { whitelabel } = cfg;
  const theme = whitelabel.theme;
  const initial = (whitelabel.short_prefix || 'FX').slice(0, 2).toUpperCase();

  fs.mkdirSync(p('docs/assets'), { recursive: true });
  fs.writeFileSync(p('docs/assets/logo.svg'), logoSVG(theme, initial));
  fs.writeFileSync(p('docs/assets/favicon.svg'), faviconSVG(theme, initial));
  fs.writeFileSync(p('docs/assets/social-preview.svg'), socialPreviewSVG(theme, whitelabel.product_name, whitelabel.tagline));

  writeJSON(p('docs/data.json'), {
    product_name: whitelabel.product_name,
    short_prefix: whitelabel.short_prefix,
    tagline: whitelabel.tagline,
    theme,
    socials: cfg.socials,
    generated: new Date().toISOString(),
  });

  if (whitelabel.custom_domain) {
    fs.writeFileSync(p('docs/CNAME'), whitelabel.custom_domain + '\n');
  }

  return { ok: true };
}

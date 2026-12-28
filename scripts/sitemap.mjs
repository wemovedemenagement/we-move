const escapeXml = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll("'", '&apos;');

/** Dates are editorial data, never build timestamps. Missing evidence => omit. */
export function validateContentUpdates(updates, publicRoutes, today = new Date().toISOString().slice(0, 10)) {
  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) throw new Error('Registre des modifications invalide.');
  const allowed = new Set(publicRoutes);
  for (const [route, update] of Object.entries(updates)) {
    if (!allowed.has(route)) throw new Error('Date de modification sur une URL non indexable : ' + route);
    const date = update?.lastmod;
    const parsed = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date + 'T00:00:00Z') : new Date(NaN);
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date || date > today) throw new Error('Date de modification invalide ou future : ' + route);
    if (update.sourceCommit !== undefined && !/^[a-f0-9]{40}$/.test(update.sourceCommit)) throw new Error('Référence Git invalide : ' + route);
  }
}

export function renderSitemap(origin, routes, updates) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(route => {
    const date = updates[route]?.lastmod;
    return `  <url><loc>${escapeXml(origin + route)}</loc>${date ? `<lastmod>${escapeXml(date)}</lastmod>` : ''}</url>`;
  }).join('\n')}\n</urlset>\n`;
}

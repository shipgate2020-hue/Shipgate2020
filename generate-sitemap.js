import fs from 'fs';
import path from 'path';

// Define the base domain (can be overridden with an environment variable or argument)
const BASE_URL = process.env.SITE_URL || 'https://shipgate2020.pages.dev';

// Define the main dynamic sections we want to index
const routes = [
  { path: '', changefreq: 'daily', priority: '1.0', comment: 'Main Home Page & Shipping Calculator' },
  { path: 'local-shipping', changefreq: 'weekly', priority: '0.9', comment: 'Local/Internal Saudi Shipping' },
  { path: 'my-portal', changefreq: 'daily', priority: '0.9', comment: 'Tracking & Order Status Client Portal' },
  { path: 'how-it-works', changefreq: 'monthly', priority: '0.8', comment: 'ShipGate Methodology / How It Works' },
  { path: 'about', changefreq: 'monthly', priority: '0.7', comment: 'About Us / Company Profile' },
  { path: 'faq', changefreq: 'weekly', priority: '0.7', comment: 'Frequently Asked Questions' },
  { path: 'contact', changefreq: 'monthly', priority: '0.8', comment: 'Contact Us Info & Location' }
];

const today = new Date().toISOString().split('T')[0];

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(r => `  <!-- ${r.comment} -->
  <url>
    <loc>${BASE_URL}/${r.path ? r.path : ''}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;

const outputPath = path.join(process.cwd(), 'public', 'sitemap.xml');

try {
  // Ensure the target directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(outputPath, sitemapContent, 'utf8');
  console.log(`Successfully generated sitemap.xml at: ${outputPath}`);
} catch (error) {
  console.error('Error generating sitemap:', error);
  process.exit(1);
}

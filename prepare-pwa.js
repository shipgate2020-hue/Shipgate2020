import fs from 'fs';
import path from 'path';

const publicDir = path.join(process.cwd(), 'public');
const imagesDir = path.join(process.cwd(), 'src', 'assets', 'images');

// Ensure public directory exists
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

let iconSrc = null;

// Search for the generated logo files
if (fs.existsSync(imagesDir)) {
  const files = fs.readdirSync(imagesDir);
  const iconFile = files.find(f => f.startsWith('icon_512') && (f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.jpeg')));
  if (iconFile) {
    iconSrc = path.join(imagesDir, iconFile);
  }
}

const dest512 = path.join(publicDir, 'icon-512.png');
const dest192 = path.join(publicDir, 'icon-192.png');

if (iconSrc) {
  try {
    fs.copyFileSync(iconSrc, dest512);
    fs.copyFileSync(iconSrc, dest192);
    console.log(`[PWA] Copied generated logo ${iconSrc} to public/icon-512.png & icon-192.png`);
  } catch (err) {
    console.error('[PWA] Error copying logo file:', err);
  }
} else {
  // If no generated logo exists, let's copy the icon.svg to icon-192.png and icon-512.png just in case,
  // or let them know we will use SVG fallback.
  console.log('[PWA] No custom PNG icon found in src/assets/images, the app will fall back to icon.svg in the manifest.');
  // Let's copy icon.svg to dest files if we can, or just let them fall back to SVG.
}

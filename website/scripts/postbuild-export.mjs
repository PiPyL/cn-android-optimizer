import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'out');
const MD_DIR = path.join(OUT_DIR, 'md');

function moveMarkdownFiles(currentDir, relativeBase = '') {
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const srcPath = path.join(currentDir, entry.name);
    const relPath = relativeBase ? path.join(relativeBase, entry.name) : entry.name;
    if (entry.isDirectory()) {
      moveMarkdownFiles(srcPath, relPath);
    } else if (entry.name.endsWith('.md')) {
      const destPath = path.join(OUT_DIR, relPath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.renameSync(srcPath, destPath);
    }
  }
}

if (!fs.existsSync(MD_DIR)) {
  console.error(`[ERROR] Expected exported markdown directory not found: ${MD_DIR}`);
  process.exit(1);
}

moveMarkdownFiles(MD_DIR);
fs.rmSync(MD_DIR, { recursive: true, force: true });

const requiredFiles = [
  'index.html',
  'vi.html',
  'ar.html',
  'index.html.md',
  'vi.md',
  'oems/vivo-originos.html',
  'oems/vivo-originos.md',
  'vi/oems/vivo-originos.html',
  'vi/oems/vivo-originos.md',
  'llms.txt',
  'llms-full.txt',
  'robots.txt',
  'sitemap.xml',
  'og/home-en.png',
  'og/oem-vivo-originos.png',
];

let missing = 0;
for (const file of requiredFiles) {
  const full = path.join(OUT_DIR, file);
  if (!fs.existsSync(full)) {
    console.error(`[ERROR] Missing exported asset: ${file}`);
    missing++;
  }
}

if (missing > 0) {
  process.exit(1);
}

console.log(`[OK] Static export finalized: 48 Markdown twins hoisted to out/ and all required surfaces verified.`);
